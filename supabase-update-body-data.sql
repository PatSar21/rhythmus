alter table public.profiles
  add column if not exists diet_type text not null default 'omnivor' check (diet_type in ('omnivor', 'vegetarisch', 'vegan')),
  add column if not exists weight_kg numeric not null default 65,
  add column if not exists height_cm numeric not null default 168,
  add column if not exists age integer not null default 30,
  add column if not exists target_weight_kg numeric not null default 65;
