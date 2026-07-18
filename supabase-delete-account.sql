-- Ermoeglicht Nutzerinnen die vollstaendige Selbstloeschung ihres Kontos (inkl. auth.users)
-- ueber einen RPC-Call vom Client, ohne den Service-Role-Key im Frontend offenzulegen.
-- Im Supabase Dashboard unter SQL Editor einfuegen und ausfuehren.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.period_logs where user_id = auth.uid();
  delete from public.training_logs where user_id = auth.uid();
  delete from public.custom_recipes where user_id = auth.uid();
  delete from public.custom_shopping_items where user_id = auth.uid();
  delete from public.energy_checkins where user_id = auth.uid();
  delete from public.profiles where id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

grant execute on function public.delete_own_account() to authenticated;
