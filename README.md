# ReclutaRH — Desarrollo Interno y Movilidad (`feat/desarrollo-interno`)

> **Rama:** `feat/desarrollo-interno` (derivada de `main`)  
> **Objetivo:** Transformar el motor de mapeo de habilidades y brechas en una plataforma interna de **plan de carrera, capacitación y movilidad interna** para colaboradores, líderes y Recursos Humanos.

---

## Visión del producto

Permitir que cada colaborador describa lo que hace en su puesto actual (o sus proyectos recientes) y descubra:
1. **Qué vacantes internas o siguientes puestos** en la empresa hacen match con sus habilidades actuales.
2. **Qué habilidades exactas le faltan** (el puente visual de brechas en `src/Bridge.tsx`) para alcanzar un rol objetivo o una promoción.
3. **Qué cursos, certificaciones o mentorías internas** debe completar para cerrar esas brechas y postularse a movilidad interna.

---

## Cómo se adapta la arquitectura actual

### 1. Catálogo de puestos y rutas de crecimiento (Supabase)
- Sustituir el snapshot de muestra de OCC en `market_vacancies` (`supabase/migrations/20261211010000_market_vacancies.sql`) por **puestos internos / perfiles de cargo** de la empresa (área, nivel/banda, modalidad, ubicación, competencias requeridas).
- Agregar soporte para **rutas de carrera** (por ejemplo: *Analista Jr. → Analista Sr. → Coordinador*).

### 2. Autenticación y roles (Supabase Auth + RLS)
- Aprovechar que `public.scans` (`supabase/migrations/20261211000000_scans_and_vacancies.sql`) ya incluye `user_id` y políticas RLS para usuarios autenticados (en `main` se relajó con `20261211020000_public_scans.sql` para uso público).
- Activar **Supabase Auth** con roles:
  - **Colaborador:** consulta su diagnóstico, historial de scans, brechas y postulaciones internas.
  - **Líder / Manager:** visualiza brechas de habilidades de su equipo (sin exponer datos sensibles fuera de su área).
  - **RH / Desarrollo Organizacional:** gestiona puestos internos, catálogo de capacitación y seguimiento de movilidad.

### 3. Capacitación y cierre de brechas
- Vincular las habilidades faltantes detectadas por `supabase/functions/_shared/skills.ts` con un catálogo de **cursos, certificaciones o mentorías internas**.
- En lugar de solo mostrar el tablón rosa (habilidad faltante) en `src/Bridge.tsx`, ofrecer acción directa: *"Ver curso recomendado"* o *"Agregar a mi plan de desarrollo"*.

### 4. Postulación a movilidad interna
- Agregar tabla `internal_applications` vinculada a `user_id`, `scan_id` y `vacancy_id` (con % de afinidad calculado y estado: *Postulado, En revisión, Entrevista, Cerrado*).
- Botón **"Postularme a vacante interna"** en las tarjetas de vacantes.

### 5. Diccionario de competencias de la empresa
- Enriquecer `supabase/functions/_shared/skills.ts` con el vocabulario técnico, herramientas internas y competencias corporativas propias de la organización.

---

## Roadmap sugerido de implementación

- [ ] **Fase 1 — Datos y Auth:** activar login con Supabase Auth, restaurar `user_id` obligatorio en `scans` y cargar puestos internos reales en `market_vacancies` (o nueva tabla `internal_roles`).
- [ ] **Fase 2 — Diccionario corporativo:** adaptar `skills.ts` y `rank.ts` a las áreas y competencias de la empresa.
- [ ] **Fase 3 — Plan de capacitación:** tabla `learning_resources` (habilidad ↔ curso/mentoría) y enlaces accionables desde `Bridge.tsx`.
- [ ] **Fase 4 — Movilidad interna y panel RH:** tabla `internal_applications`, botón de postulación interna y vista de seguimiento para RH/Líderes.

---

## Stack y desarrollo local

- **Frontend:** Vite, React 19, TypeScript (`src/`).
- **Backend:** Supabase Postgres (RLS + Auth) y Edge Functions (`supabase/functions/market-scan/`).
- **Pruebas:** Vitest y Testing Library (`npm test`).

```bash
npm install
cp .env.example .env.local   # URL y publishable key de Supabase
npm run dev
npm test
```
