create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text default '',
  life_stage text not null default 'aufbau' check (life_stage in ('aufbau','familie','perimenopause','menopause')),
  last_period_start date not null default current_date,
  cycle_length int not null default 28,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles: select own" on public.profiles
  for select using (auth.uid() = id);

create policy "Profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Profiles: update own" on public.profiles
  for update using (auth.uid() = id);

create table if not exists public.energy_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  level text not null check (level in ('niedrig','ok','gut')),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.energy_checkins enable row level security;

create policy "Checkins: select own" on public.energy_checkins
  for select using (auth.uid() = user_id);

create policy "Checkins: insert own" on public.energy_checkins
  for insert with check (auth.uid() = user_id);

create policy "Checkins: update own" on public.energy_checkins
  for update using (auth.uid() = user_id);
