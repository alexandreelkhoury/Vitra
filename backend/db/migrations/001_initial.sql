-- ============================================================
-- Health Tracker — Initial Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Supabase already provides auth.users — we extend it with profiles

-- ---------------------------------------------------------------
-- PROFILES (auto-created on signup via trigger)
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  height         numeric      not null default 175,
  weight         numeric      not null default 75,
  age            int          not null default 30,
  gender         text         not null default 'male'
                   check (gender in ('male', 'female')),
  activity_level text         not null default 'moderate'
                   check (activity_level in ('sedentary','light','moderate','active','very_active')),
  created_at     timestamptz  not null default now(),
  updated_at     timestamptz  not null default now()
);

-- ---------------------------------------------------------------
-- MEALS
-- ---------------------------------------------------------------
create table if not exists public.meals (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  name       text        not null,
  calories   int         not null check (calories >= 0),
  protein    numeric     not null default 0 check (protein >= 0),
  carbs      numeric     not null default 0 check (carbs >= 0),
  fat        numeric     not null default 0 check (fat >= 0),
  logged_at  timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists meals_user_logged on public.meals (user_id, logged_at desc);

-- ---------------------------------------------------------------
-- SUPPLEMENT LOGS
-- ---------------------------------------------------------------
create table if not exists public.supplement_logs (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  name       text        not null,
  dosage     numeric     not null check (dosage > 0),
  unit       text        not null default 'mg',
  logged_at  timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists supps_user_logged on public.supplement_logs (user_id, logged_at desc);

-- ---------------------------------------------------------------
-- CIGARETTE LOGS
-- ---------------------------------------------------------------
create table if not exists public.cigarette_logs (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  logged_at  timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists cigs_user_logged on public.cigarette_logs (user_id, logged_at desc);

-- ---------------------------------------------------------------
-- WEIGHT ENTRIES
-- ---------------------------------------------------------------
create table if not exists public.weight_entries (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  weight     numeric     not null check (weight > 0),
  logged_at  timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists weight_user_logged on public.weight_entries (user_id, logged_at desc);

-- ---------------------------------------------------------------
-- STEPS ENTRIES (one per user per day — upsert)
-- ---------------------------------------------------------------
create table if not exists public.steps_entries (
  id         uuid    primary key default gen_random_uuid(),
  user_id    uuid    not null references auth.users(id) on delete cascade,
  steps      int     not null check (steps >= 0),
  date       date    not null,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);
create index if not exists steps_user_date on public.steps_entries (user_id, date desc);

-- ---------------------------------------------------------------
-- TRIGGERS
-- ---------------------------------------------------------------

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at on profiles
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.meals          enable row level security;
alter table public.supplement_logs enable row level security;
alter table public.cigarette_logs enable row level security;
alter table public.weight_entries  enable row level security;
alter table public.steps_entries   enable row level security;

-- Profiles
create policy "profiles: own row" on public.profiles
  using (auth.uid() = id);

-- Meals
create policy "meals: own rows" on public.meals
  using (auth.uid() = user_id);

-- Supplement logs
create policy "supps: own rows" on public.supplement_logs
  using (auth.uid() = user_id);

-- Cigarette logs
create policy "cigs: own rows" on public.cigarette_logs
  using (auth.uid() = user_id);

-- Weight entries
create policy "weight: own rows" on public.weight_entries
  using (auth.uid() = user_id);

-- Steps entries
create policy "steps: own rows" on public.steps_entries
  using (auth.uid() = user_id);
