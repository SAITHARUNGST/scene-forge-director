-- Direkt – Initial Supabase Schema
-- ─────────────────────────────────────────────────────────────────────────────
-- HOW TO APPLY:
--   1. Go to https://supabase.com/dashboard/project/qwcuxznhgigdpvsuqldd
--   2. Open SQL Editor (left sidebar)
--   3. Paste this entire file and click Run
-- ─────────────────────────────────────────────────────────────────────────────
--
-- SECURITY NOTE:
--   The policies below allow the anon role full access so the app works without
--   user authentication. When you add auth later, swap the policies to use
--   auth.uid() = user_id instead.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── PROJECTS ─────────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id          text        primary key,
  name        text        not null,
  description text,
  script      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  user_id     uuid        references auth.users(id) on delete cascade
);

alter table public.projects enable row level security;

drop policy if exists "anon full access – projects" on public.projects;
create policy "anon full access – projects"
  on public.projects for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── SCENES ────────────────────────────────────────────────────────────────────
create table if not exists public.scenes (
  id                 text    primary key,
  project_id         text    not null references public.projects(id) on delete cascade,
  heading            text    not null,
  location           text,
  time_of_day        text,
  description        text,
  setup_time         text,
  estimated_duration text,
  scheduled_time     text,
  priority           integer,
  sort_order         integer not null default 0
);

alter table public.scenes enable row level security;

drop policy if exists "anon full access – scenes" on public.scenes;
create policy "anon full access – scenes"
  on public.scenes for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── SHOTS ─────────────────────────────────────────────────────────────────────
create table if not exists public.shots (
  id              text    primary key,
  scene_id        text    not null references public.scenes(id) on delete cascade,
  name            text    not null,
  type            text,
  angle           text,
  movement        text,
  duration        text,
  description     text,
  camera_details  text,
  lighting        text,
  actor_positions text,
  technical_notes text,
  prep_time       text,
  shot_budget     text,
  template_image  text,
  sort_order      integer not null default 0
);

alter table public.shots enable row level security;

drop policy if exists "anon full access – shots" on public.shots;
create policy "anon full access – shots"
  on public.shots for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── CAST MEMBERS ──────────────────────────────────────────────────────────────
create table if not exists public.cast_members (
  id        text primary key,
  scene_id  text not null references public.scenes(id) on delete cascade,
  name      text,
  character text,
  notes     text
);

alter table public.cast_members enable row level security;

drop policy if exists "anon full access – cast_members" on public.cast_members;
create policy "anon full access – cast_members"
  on public.cast_members for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── BUDGET CATEGORIES ─────────────────────────────────────────────────────────
create table if not exists public.budget_categories (
  id             text    primary key,
  project_id     text    not null references public.projects(id) on delete cascade,
  name           text    not null,
  planned_amount numeric not null default 0,
  description    text
);

alter table public.budget_categories enable row level security;

drop policy if exists "anon full access – budget_categories" on public.budget_categories;
create policy "anon full access – budget_categories"
  on public.budget_categories for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── BUDGET EXPENSES ───────────────────────────────────────────────────────────
create table if not exists public.budget_expenses (
  id             text    primary key,
  project_id     text    not null references public.projects(id) on delete cascade,
  category_id    text    not null references public.budget_categories(id) on delete cascade,
  amount         numeric not null default 0,
  description    text    not null,
  date           date    not null,
  vendor         text,
  payment_method text,
  approved       boolean not null default false,
  receipt        text,
  scene_id       text,
  shot_id        text
);

alter table public.budget_expenses enable row level security;

drop policy if exists "anon full access – budget_expenses" on public.budget_expenses;
create policy "anon full access – budget_expenses"
  on public.budget_expenses for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── CALL SHEETS ───────────────────────────────────────────────────────────────
create table if not exists public.call_sheets (
  id                 text        primary key,
  project_id         text        not null references public.projects(id) on delete cascade,
  date               date        not null,
  day_number         integer     not null default 1,
  general_call_time  text        not null,
  shooting_call_time text        not null,
  estimated_wrap     text        not null,
  location           text,
  weather_forecast   text,
  nearest_hospital   text,
  production_contact text,
  notes              text,
  equipment_notes    text,
  transport_notes    text,
  safety_notes       text,
  status             text        not null default 'draft',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz
);

alter table public.call_sheets enable row level security;

drop policy if exists "anon full access – call_sheets" on public.call_sheets;
create policy "anon full access – call_sheets"
  on public.call_sheets for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── SHOT COMPOSITIONS ─────────────────────────────────────────────────────────
create table if not exists public.shot_compositions (
  id         text        primary key,
  shot_id    text        not null references public.shots(id) on delete cascade,
  scene_id   text        not null references public.scenes(id) on delete cascade,
  name       text,
  data       jsonb       not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.shot_compositions enable row level security;

drop policy if exists "anon full access – shot_compositions" on public.shot_compositions;
create policy "anon full access – shot_compositions"
  on public.shot_compositions for all
  to   anon, authenticated
  using (true)
  with check (true);

-- ── INDEXES ───────────────────────────────────────────────────────────────────
create index if not exists scenes_project_id_idx        on public.scenes(project_id);
create index if not exists shots_scene_id_idx            on public.shots(scene_id);
create index if not exists cast_members_scene_id_idx     on public.cast_members(scene_id);
create index if not exists budget_categories_project_idx on public.budget_categories(project_id);
create index if not exists budget_expenses_project_idx   on public.budget_expenses(project_id);
create index if not exists budget_expenses_category_idx  on public.budget_expenses(category_id);
create index if not exists call_sheets_project_id_idx    on public.call_sheets(project_id);
create index if not exists compositions_shot_id_idx      on public.shot_compositions(shot_id);
