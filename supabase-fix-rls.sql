-- Schliesst die RLS-Luecke bei period_logs, training_logs, custom_recipes, custom_shopping_items.
-- Im Supabase Dashboard unter SQL Editor einfuegen und ausfuehren.

alter table public.period_logs enable row level security;

create policy "Period logs: select own" on public.period_logs
  for select using (auth.uid() = user_id);

create policy "Period logs: insert own" on public.period_logs
  for insert with check (auth.uid() = user_id);

create policy "Period logs: update own" on public.period_logs
  for update using (auth.uid() = user_id);

create policy "Period logs: delete own" on public.period_logs
  for delete using (auth.uid() = user_id);

alter table public.training_logs enable row level security;

create policy "Training logs: select own" on public.training_logs
  for select using (auth.uid() = user_id);

create policy "Training logs: insert own" on public.training_logs
  for insert with check (auth.uid() = user_id);

create policy "Training logs: update own" on public.training_logs
  for update using (auth.uid() = user_id);

alter table public.custom_recipes enable row level security;

create policy "Custom recipes: select own" on public.custom_recipes
  for select using (auth.uid() = user_id);

create policy "Custom recipes: insert own" on public.custom_recipes
  for insert with check (auth.uid() = user_id);

create policy "Custom recipes: delete own" on public.custom_recipes
  for delete using (auth.uid() = user_id);

alter table public.custom_shopping_items enable row level security;

create policy "Custom shopping items: select own" on public.custom_shopping_items
  for select using (auth.uid() = user_id);

create policy "Custom shopping items: insert own" on public.custom_shopping_items
  for insert with check (auth.uid() = user_id);

create policy "Custom shopping items: delete own" on public.custom_shopping_items
  for delete using (auth.uid() = user_id);
