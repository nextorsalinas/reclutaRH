import { describe, expect, it } from 'vitest';
import { rankMarket } from '../supabase/functions/_shared/rank.ts';
import { INTERNAL_ROLES } from './fixtures/internal-roles';
import { computeRoleMatchPct, getLearningResource } from './learning';

describe('internal development helpers', () => {
  it('computes match percentage between employee skills and role skills', () => {
    expect(computeRoleMatchPct(['Excel', 'Logística'], ['Excel', 'Logística', 'ERP / SAP', 'Inglés'])).toBe(50);
    expect(computeRoleMatchPct(['Excel'], [])).toBe(0);
  });

  it('returns curated learning resources for known skills and a fallback for unknown ones', () => {
    const known = getLearningResource('Análisis de datos');
    expect(known.format).toBe('Certificación');
    expect(known.durationHours).toBeGreaterThan(0);

    const fallback = getLearningResource('Habilidad Nueva');
    expect(fallback.title).toContain('Habilidad Nueva');
  });

  it('ranks internal roles matching a target query', () => {
    const results = rankMarket('coordinador de operaciones', 'Ciudad de México', INTERNAL_ROLES, 5);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe('Coordinador de Operaciones');
  });
});
