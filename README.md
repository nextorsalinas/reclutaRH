# ReclutaRH

Plataforma de mapeo de habilidades, análisis de brechas y emparejamiento de talento (basada en **Talento Invisible**).

Traduce la experiencia real descrita en lenguaje natural a habilidades estructuradas, las compara contra vacantes o puestos objetivo y construye un **puente visual de habilidades** (*qué ya cubres* vs. *qué te falta desarrollar*).

---

## Arquitectura de ramas del proyecto

El repositorio se organiza en **`main`** (base compartida intacta) y **dos líneas de producto independientes**:

| Rama | Enfoque | Público objetivo |
| :--- | :--- | :--- |
| **`main`** | Motor base compartido: detección de habilidades en español, ranking de vacantes (`market-scan`) y visualización de puente de brechas (`Bridge.tsx`). | Base técnica común |
| **[`feat/desarrollo-interno`](../../tree/feat/desarrollo-interno)** | **Desarrollo Interno y Movilidad:** planes de carrera, vacantes internas, rutas de capacitación y seguimiento con autenticación. | Colaboradores, Líderes y RH |
| **[`feat/reclutamiento-externo`](../../tree/feat/reclutamiento-externo)** | **Canal Externo de Reclutamiento:** portal público de vacantes de la empresa, postulación directa y panel de RH ordenado por % de match. | Candidatos externos y Reclutadores |

---

## Motor base actual (en `main`)

1. **Captura de experiencia:** la persona describe en texto libre lo que hace hoy, el puesto que busca y su ubicación.
2. **Detección de habilidades:** el diccionario en español (`supabase/functions/_shared/skills.ts`) normaliza y extrae competencias sin costo de APIs externas.
3. **Emparejamiento (`market-scan`):** la Edge Function `supabase/functions/market-scan/index.ts` registra la búsqueda en `scans`, consulta `market_vacancies` y rankea los mejores resultados con `supabase/functions/_shared/rank.ts`.
4. **Puente de brechas (`src/Bridge.tsx`):** muestra visualmente las habilidades cubiertas (dorado) y las habilidades faltantes (rosa) ponderadas por la demanda de los puestos.

### Consideración técnica clave
- El diccionario actual en `supabase/functions/_shared/skills.ts` es estático y rápido; al adaptarlo a la empresa conviene enriquecerlo con competencias técnicas y blandas propias del negocio (o complementarlo con un LLM para perfiles muy variados).

---

## Stack

- **Supabase:** Postgres con RLS, Auth (listo para activarse) y Edge Functions (Deno).
- **Frontend:** Vite, React 19 y TypeScript.
- **Pruebas:** Vitest y Testing Library.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completa la URL y la publishable key de Supabase
npm run dev
npm test
```

## Estructura backend

- Migraciones: `supabase/migrations/` (`scans`, `vacancies`, `market_vacancies`)
- Edge Function: `supabase/functions/market-scan/`
- Lógica compartida (frontend y Deno): `supabase/functions/_shared/`
