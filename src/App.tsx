import { useMemo, useState, type FormEvent } from 'react';
import { extractSkills } from '../supabase/functions/_shared/skills.ts';
import { Bridge } from './Bridge';
import { computeRoleMatchPct, type InternalApplication } from './learning';
import type { Vacancy } from './scanState';
import { isSupabaseConfigured, supabase } from './supabase';
import { useMarketScan } from './useMarketScan';

const EXAMPLE =
  'Coordino entregas diarias, llevo el control de inventario en almacén, atiendo pedidos de clientes internos y negocio tiempos con proveedores.';

const STORAGE_PLAN = 'reclutarh_learning_plan';
const STORAGE_APPS = 'reclutarh_internal_apps';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [story, setStory] = useState(EXAMPLE);
  const [query, setQuery] = useState('coordinador de operaciones');
  const [location, setLocation] = useState('Ciudad de México');
  const [plannedSkills, setPlannedSkills] = useState<string[]>(() => readStored(STORAGE_PLAN, []));
  const [applications, setApplications] = useState<InternalApplication[]>(() => readStored(STORAGE_APPS, []));
  const { state, run } = useMarketScan(supabase);
  const employeeSkills = useMemo(() => extractSkills(story), [story]);
  const scanning = state.status === 'scanning';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!scanning) run(query.trim(), location.trim(), story.trim());
  };

  const togglePlanSkill = (skill: string) => {
    setPlannedSkills((prev) => {
      const next = prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill];
      try {
        localStorage.setItem(STORAGE_PLAN, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors.
      }
      return next;
    });
  };

  const applyToRole = async (vacancy: Vacancy) => {
    const matchPct = computeRoleMatchPct(employeeSkills, vacancy.skills);
    const entry: InternalApplication = {
      vacancyId: vacancy.id,
      roleTitle: vacancy.title,
      department: vacancy.company ?? 'Interno',
      matchPct,
      status: 'Postulado',
      appliedAt: new Date().toISOString(),
    };

    setApplications((prev) => {
      if (prev.some((a) => a.vacancyId === vacancy.id)) return prev;
      const next = [entry, ...prev];
      try {
        localStorage.setItem(STORAGE_APPS, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors.
      }
      return next;
    });

    if (supabase) {
      await supabase.from('internal_applications').insert({
        scan_id: vacancy.scan_id !== 'local-scan' ? vacancy.scan_id : null,
        vacancy_id: vacancy.id,
        role_title: vacancy.title,
        match_pct: matchPct,
        status: 'Postulado',
      });
    }
  };

  return (
    <main>
      <header className="masthead">
        <h1>
          ReclutaRH <em>Desarrollo Interno</em>
        </h1>
        <p>
          Describe lo que haces hoy en tu puesto y descubre vacantes internas, brechas de capacitación y tu ruta de
          crecimiento.
        </p>
      </header>

      <form className="brief" onSubmit={submit}>
        <label className="field field-story">
          <span>Lo que haces hoy en tu puesto</span>
          <textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            maxLength={2000}
            rows={3}
            required
          />
        </label>
        <label className="field">
          <span>Puesto o ruta que buscas</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} minLength={2} maxLength={80} required />
        </label>
        <label className="field">
          <span>Sede o modalidad</span>
          <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={80} />
        </label>
        <button type="submit" disabled={scanning}>
          {scanning ? 'Analizando…' : 'Explorar movilidad'}
        </button>
      </form>

      {state.status === 'error' && (
        <p className="alert" role="alert">
          {state.error}{' '}
          <button type="button" className="link" onClick={() => run(query.trim(), location.trim(), story.trim())}>
            Reintentar
          </button>
        </p>
      )}

      <Bridge
        studentSkills={employeeSkills}
        vacancies={state.vacancies}
        status={state.status}
        plannedSkills={plannedSkills}
        onTogglePlan={togglePlanSkill}
        appliedIds={applications.map((a) => a.vacancyId)}
        onApply={applyToRole}
      />

      <footer className="credits">
        ReclutaRH · Desarrollo Interno y Movilidad ·{' '}
        {isSupabaseConfigured ? 'Conectado a Supabase' : 'Modo catálogo local (sin .env.local)'}
        {plannedSkills.length > 0 && ` · ${plannedSkills.length} curso(s) en tu plan`}
        {applications.length > 0 && ` · ${applications.length} postulación(es) interna(s)`}
      </footer>
    </main>
  );
}
