import { useState, type CSSProperties } from 'react';
import { buildDeck } from './deck';
import { computeRoleMatchPct, getLearningResource } from './learning';
import { useCountUp, useDrip, useReducedMotion } from './motion';
import type { Vacancy } from './scanState';

type Props = {
  studentSkills: string[];
  vacancies: Vacancy[];
  status: 'idle' | 'scanning' | 'done' | 'error';
  plannedSkills?: string[];
  onTogglePlan?: (skill: string) => void;
  appliedIds?: string[];
  onApply?: (vacancy: Vacancy) => void;
};

// One vacancy lands on the tower every DRIP_MS; the bridge grows with each.
const DRIP_MS = 170;

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });

function salary(v: Vacancy) {
  if (v.salary_min && v.salary_max && v.salary_min !== v.salary_max) {
    return `${money.format(v.salary_min)} – ${money.format(v.salary_max)}`;
  }
  if (v.salary_min ?? v.salary_max) return money.format((v.salary_min ?? v.salary_max)!);
  return 'Banda salarial interna';
}

const order = (i: number) => ({ '--i': i }) as CSSProperties;

export function Bridge({
  studentSkills,
  vacancies,
  status,
  plannedSkills = [],
  onTogglePlan,
  appliedIds = [],
  onApply,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const shown = useDrip(vacancies.length, DRIP_MS, reduce);
  const deck = buildDeck(studentSkills, vacancies, shown);
  const pct = useCountUp(deck.livePct, 420, reduce);

  const hasMarket = vacancies.length > 0;
  const landed = hasMarket && shown >= vacancies.length;
  const latest = shown > 0 ? vacancies[shown - 1] : null;
  const focused = (selectedId ? vacancies.slice(0, shown).find((v) => v.id === selectedId) : null) ?? latest;
  const plannedSet = new Set(plannedSkills);
  const appliedSet = new Set(appliedIds);

  return (
    <section className={landed ? 'scene is-landed' : 'scene'} aria-label="Puente entre tu experiencia y puestos internos">
      <div className="you">
        <svg className="silhouette" viewBox="0 0 120 200" aria-hidden="true">
          <circle cx="60" cy="38" r="26" />
          <path d="M14 200c0-52 18-104 46-104s46 52 46 104z" />
        </svg>
        <h2 className="column-title">Tus competencias</h2>
        {studentSkills.length === 0 ? (
          <p className="hint">Describe tus funciones actuales y aquí aparecerán tus competencias.</p>
        ) : (
          <ul className="chips" aria-label="Competencias detectadas en tu perfil">
            {studentSkills.map((skill, i) => {
              const state = !hasMarket
                ? ''
                : deck.confirmed.has(skill)
                  ? ' chip-confirmed'
                  : landed
                    ? ' chip-unasked'
                    : '';
              return (
                <li key={skill} className={`chip${state}`} style={order(i)}>
                  {skill}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="span">
        {hasMarket ? (
          <>
            <p className="verdict" data-testid="coverage">
              Ya cubres <strong>{pct}%</strong> de lo que piden los puestos internos.
            </p>
            <p className="progress" aria-hidden="true">
              {landed
                ? `${vacancies.length} puestos internos analizados`
                : `Analizando puesto ${shown} de ${vacancies.length}`}
            </p>

            <div className="bridge">
              <div className="walker" style={{ transform: `translateX(${pct}%)` }} aria-hidden="true">
                <span className="walker-tag">Tú</span>
              </div>
              <div className="deck" role="img" aria-label={`Puente completo al ${deck.final.coveragePct} por ciento`}>
                {deck.slots.slice(0, 12).map((slot) => (
                  <div
                    key={slot.skill}
                    className={slot.owned ? 'slot slot-owned' : 'slot slot-gap'}
                    style={{ flexGrow: slot.count }}
                    title={`${slot.skill}: ${slot.count} de ${slot.total} puestos`}
                  >
                    <span className="fill" style={{ transform: `scaleX(${slot.fill})` }} />
                  </div>
                ))}
              </div>
              <div className="pylons" aria-hidden="true" />
            </div>

            {landed && (
              <div className="ledger">
                <div>
                  <h3 className="ledger-title owned">Ya lo tienes</h3>
                  <ul>
                    {deck.final.matched.slice(0, 6).map((d, i) => (
                      <li key={d.skill} style={order(i)}>
                        <span>{d.skill}</span>
                        <span className="count">{d.count} de {d.total}</span>
                      </li>
                    ))}
                    {deck.final.matched.length === 0 && <li className="muted">Todavía nada coincide.</li>}
                  </ul>
                </div>
                <div>
                  <h3 className="ledger-title gap">Ruta de capacitación</h3>
                  <ul>
                    {deck.final.missing.slice(0, 6).map((d, i) => {
                      const resource = getLearningResource(d.skill);
                      const inPlan = plannedSet.has(d.skill);
                      return (
                        <li key={d.skill} className="gap-item" style={order(i + 2)}>
                          <div className="gap-row">
                            <span>{d.skill}</span>
                            <span className="count">{d.count} de {d.total}</span>
                          </div>
                          <div className="learning-tip">
                            <span>
                              {resource.format}: {resource.title} ({resource.durationHours}h)
                            </span>
                            {onTogglePlan && (
                              <button
                                type="button"
                                className={inPlan ? 'plan-btn is-planned' : 'plan-btn'}
                                onClick={() => onTogglePlan(d.skill)}
                              >
                                {inPlan ? 'En mi plan ✓' : '+ Plan'}
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                    {deck.final.missing.length === 0 && <li className="muted">Listo para dar el siguiente paso.</li>}
                  </ul>
                </div>
              </div>
            )}
            <p className="sr-only" aria-live="polite">
              {landed ? `Ya cubres ${deck.final.coveragePct}% de lo que piden los puestos internos.` : ''}
            </p>
          </>
        ) : (
          <div className={status === 'scanning' ? 'deck-empty is-scanning' : 'deck-empty'} aria-hidden="true">
            {status === 'scanning' && <span className="pulse">Buscando puestos internos…</span>}
          </div>
        )}
      </div>

      <div className="market">
        <h2 className="column-title">
          Puestos internos <span className="count">{shown || ''}</span>
        </h2>
        <ol className="tower" aria-label="Puestos internos disponibles">
          {vacancies.slice(0, shown).map((v) => {
            const matchPct = computeRoleMatchPct(studentSkills, v.skills);
            return (
              <li
                key={v.id}
                className={focused?.id === v.id ? 'brick is-selected' : 'brick'}
                title={`${v.title} · ${v.company ?? 'Área interna'} · ${salary(v)}`}
              >
                <button type="button" className="brick-btn" onClick={() => setSelectedId(v.id)}>
                  <span className="brick-title">{v.title}</span>
                  <span className="match-badge">{matchPct}%</span>
                </button>
              </li>
            );
          })}
        </ol>
        {!hasMarket && status !== 'scanning' && (
          <p className="hint">Las oportunidades de movilidad interna aparecerán aquí.</p>
        )}
        {focused && (
          <div key={focused.id} className="reading">
            <strong>{focused.title}</strong>
            <span>
              {focused.company ?? 'Área interna'} · {salary(focused)} · Match {computeRoleMatchPct(studentSkills, focused.skills)}%
            </span>
            {onApply && (
              <button
                type="button"
                className={appliedSet.has(focused.id) ? 'apply-btn is-applied' : 'apply-btn'}
                disabled={appliedSet.has(focused.id)}
                onClick={() => onApply(focused)}
              >
                {appliedSet.has(focused.id) ? 'Postulado a movilidad ✓' : 'Postularme a movilidad interna'}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
