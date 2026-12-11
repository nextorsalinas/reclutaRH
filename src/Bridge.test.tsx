import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aggregateDemand, matchProfile } from '../supabase/functions/_shared/skills.ts';
import { normalizeOccJob } from '../supabase/functions/_shared/normalize.ts';
import { Bridge } from './Bridge';
import type { Vacancy } from './scanState';
import sample from './fixtures/occ-sample.json';

const vacancies: Vacancy[] = sample.map((raw, i) => ({ ...normalizeOccJob(raw, 'scan-1'), id: `v${i}` }));
const studentSkills = ['Inventario', 'Logística', 'Atención al cliente'];
const expected = matchProfile(studentSkills, aggregateDemand(vacancies)).coveragePct;

const mockReducedMotion = (matches: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia;
};

describe('Bridge with reduced motion', () => {
  beforeEach(() => mockReducedMotion(true));

  it('shows the final coverage, internal roles, and training recommendations', () => {
    const onTogglePlan = vi.fn();
    const onApply = vi.fn();

    render(
      <Bridge
        studentSkills={studentSkills}
        vacancies={vacancies}
        status="done"
        plannedSkills={[]}
        onTogglePlan={onTogglePlan}
        appliedIds={[]}
        onApply={onApply}
      />,
    );

    expect(expected).toBeGreaterThan(0);
    expect(screen.getByTestId('coverage').textContent).toContain(`${expected}%`);
    expect(screen.getAllByText('Coordinador de Operaciones').length).toBeGreaterThan(0);
    expect(screen.getByText('Ya lo tienes')).toBeTruthy();
    expect(screen.getByText('Ruta de capacitación')).toBeTruthy();

    const planButtons = screen.getAllByText('+ Plan');
    expect(planButtons.length).toBeGreaterThan(0);
    fireEvent.click(planButtons[0]);
    expect(onTogglePlan).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Postularme a movilidad interna'));
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it('shows the searching state before internal roles arrive', () => {
    render(<Bridge studentSkills={[]} vacancies={[]} status="scanning" />);
    expect(screen.getByText('Buscando puestos internos…')).toBeTruthy();
  });
});

describe('Bridge with motion', () => {
  beforeEach(() => {
    mockReducedMotion(false);
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('drips internal roles in and reveals the ledger only after the last one lands', () => {
    render(<Bridge studentSkills={studentSkills} vacancies={vacancies} status="done" />);
    expect(screen.queryByText('Coordinador de Operaciones')).toBeNull();
    expect(screen.queryByText('Ya lo tienes')).toBeNull();

    act(() => vi.advanceTimersByTime(200));
    expect(screen.getAllByText('Coordinador de Operaciones').length).toBeGreaterThan(0);
    expect(screen.queryByText('Ya lo tienes')).toBeNull();

    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText('Ya lo tienes')).toBeTruthy();
  });
});
