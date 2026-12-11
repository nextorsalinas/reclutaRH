# ReclutaRH — Canal Externo de Reclutamiento (`feat/reclutamiento-externo`)

> **Rama:** `feat/reclutamiento-externo` (derivada de `main`)  
> **Objetivo:** Transformar el motor actual en un **portal público de atracción de talento** para la empresa, donde los candidatos descubren su afinidad con las vacantes abiertas y se postulan directamente, mientras RH los evalúa ordenados por % de match.

---

## Visión del producto

Darle a los candidatos externos una experiencia transparente y sin fricción (sin registro obligatorio para explorar):
1. El candidato cuenta en texto libre lo que sabe hacer, el puesto que busca y su ciudad.
2. El sistema detecta sus habilidades (`supabase/functions/_shared/skills.ts`), las compara contra las **vacantes activas de la empresa** y muestra el **puente de habilidades** (`src/Bridge.tsx`).
3. El candidato ve en qué vacantes tiene mayor afinidad y hace clic en **"Postularme"** enviando sus datos y CV.
4. El equipo de **Reclutamiento / RH** consulta un panel privado con los candidatos ordenados automáticamente por porcentaje de match.

---

## Cómo se adapta la arquitectura actual

### 1. Vacantes activas de la empresa (Supabase)
- La Edge Function `supabase/functions/market-scan/index.ts` ya funciona de forma **pública sin login** (gracias a `supabase/migrations/20261211020000_public_scans.sql`), por lo que el flujo público de exploración ya está resuelto.
- Sustituir el snapshot de OCC en `market_vacancies` (`supabase/migrations/20261211010000_market_vacancies.sql`) por las **vacantes abiertas de la empresa** (agregando campos como `is_active`, `department`, `description`, `created_by`).

### 2. Postulaciones de candidatos (`applications`)
- Agregar una tabla `public.applications` vinculada a `scan_id` y `vacancy_id`:
  - Datos de contacto: nombre completo, correo, teléfono, enlace a LinkedIn/portafolio y archivo de CV (Supabase Storage).
  - Métricas calculadas: `match_score` (% de habilidades cubiertas), habilidades detectadas y habilidades faltantes.
  - Estado del proceso: `nuevo`, `en_revision`, `entrevista`, `descartado`, `contratado`.
- Agregar el botón **"Postularme"** en la UI de resultados y un formulario modal rápido.

### 3. Panel privado para Reclutamiento / RH
- Activar **Supabase Auth** únicamente para el equipo de RH/Reclutadores (los candidatos siguen entrando de forma pública sin cuenta).
- Vista privada de administración para:
  - Publicar, editar, pausar o cerrar vacantes de la empresa.
  - Ver postulantes por vacante **ordenados de mayor a menor % de match**, con el detalle de su historia y brechas.
  - Cambiar el estatus del candidato y agregar notas internas.

### 4. Diccionario y enriquecimiento de habilidades
- Ajustar `supabase/functions/_shared/skills.ts` y `supabase/functions/_shared/rank.ts` al vocabulario de las vacantes reales de la empresa (y opcionalmente complementar con un LLM si llegan perfiles muy heterogéneos).

---

## Roadmap sugerido de implementación

- [ ] **Fase 1 — Vacantes propias:** extender `market_vacancies` (o crear `company_vacancies`) con estado `is_active` y cargar vacantes reales de la empresa.
- [ ] **Fase 2 — Flujo de postulación:** migración para `applications` + bucket de CVs en Supabase Storage + botón y modal **"Postularme"** en el frontend.
- [ ] **Fase 3 — Panel RH:** login con Supabase Auth para reclutadores, CRUD de vacantes y listado de candidatos ordenado por % de match.
- [ ] **Fase 4 — Ajustes de matching:** ampliar `skills.ts` con términos clave del sector de la empresa y notificaciones por correo al postularse.

---

## Stack y desarrollo local

- **Frontend:** Vite, React 19, TypeScript (`src/`).
- **Backend:** Supabase Postgres (RLS + Storage + Edge Functions en Deno).
- **Pruebas:** Vitest y Testing Library (`npm test`).

```bash
npm install
cp .env.example .env.local   # URL y publishable key de Supabase
npm run dev
npm test
```
