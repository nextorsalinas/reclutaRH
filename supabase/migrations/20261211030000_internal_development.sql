-- Internal development & mobility tables: learning resources mapped to skills
-- and internal mobility applications submitted by employees.

create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  skill text not null,
  title text not null,
  format text not null check (format in ('Curso', 'Mentoría', 'Certificación', 'Taller')),
  duration_hours integer not null default 4 check (duration_hours > 0),
  provider text not null default 'Academia Interna',
  url text,
  created_at timestamptz not null default now()
);

create index if not exists learning_resources_skill_idx on public.learning_resources (skill);

alter table public.learning_resources enable row level security;

create policy "Anyone can read learning resources" on public.learning_resources
  for select using (true);

create table if not exists public.internal_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  scan_id uuid references public.scans (id) on delete set null,
  vacancy_id text not null,
  role_title text not null,
  match_pct integer not null default 0 check (match_pct between 0 and 100),
  status text not null default 'Postulado' check (status in ('Postulado', 'En revisión', 'Entrevista', 'Cerrado')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists internal_applications_user_idx on public.internal_applications (user_id, created_at desc);

alter table public.internal_applications enable row level security;

create policy "Users read their own internal applications" on public.internal_applications
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Users create their own internal applications" on public.internal_applications
  for insert to authenticated with check (user_id = (select auth.uid()));
