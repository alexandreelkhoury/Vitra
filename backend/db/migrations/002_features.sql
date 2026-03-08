-- ============================================================
-- Health Tracker — Migration 002: Templates, Goals, Water
-- ============================================================

-- ---------------------------------------------------------------
-- MEAL TEMPLATES (saved meals for quick re-add)
-- ---------------------------------------------------------------
create table if not exists public.meal_templates (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  name       text        not null,
  calories   int         not null check (calories >= 0),
  protein    numeric     not null default 0,
  carbs      numeric     not null default 0,
  fat        numeric     not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists templates_user on public.meal_templates (user_id, created_at desc);

alter table public.meal_templates enable row level security;
create policy "templates: own rows" on public.meal_templates using (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- DAILY GOALS (one row per user, upsert)
-- ---------------------------------------------------------------
create table if not exists public.daily_goals (
  user_id    uuid    primary key references auth.users(id) on delete cascade,
  calories   int     not null default 2000,
  protein    numeric not null default 150,
  carbs      numeric not null default 200,
  fat        numeric not null default 70,
  steps      int     not null default 10000,
  water      int     not null default 8,
  updated_at timestamptz not null default now()
);

alter table public.daily_goals enable row level security;
create policy "goals: own row" on public.daily_goals using (auth.uid() = user_id);

drop trigger if exists goals_set_updated_at on public.daily_goals;
create trigger goals_set_updated_at
  before update on public.daily_goals
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------
-- WATER LOGS (per glass, like cigarette_logs)
-- ---------------------------------------------------------------
create table if not exists public.water_logs (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  logged_at  timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists water_user_logged on public.water_logs (user_id, logged_at desc);

alter table public.water_logs enable row level security;
create policy "water: own rows" on public.water_logs using (auth.uid() = user_id);
