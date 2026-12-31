-- Who may do what with recipes. Runs on new installs and on a database converted from Supabase,
-- where the first four policies already exist under their old names.
drop policy if exists "Users can view their own recipes" on public.recipes;
drop policy if exists "Users can insert their own recipes" on public.recipes;
drop policy if exists "Users can update their own recipes" on public.recipes;
drop policy if exists "Users can delete their own recipes" on public.recipes;
create policy "own recipes" on public.recipes for all to app_user
  using (user_id = (select app_auth.uid()) and public.is_active())
  with check (user_id = (select app_auth.uid()) and public.is_active());

alter table public.recipes alter column user_id set default app_auth.uid();
create index if not exists recipes_user_idx on public.recipes (user_id, created_at desc);
revoke all on public.recipes from app_anon, app_user;
grant select, insert, update, delete on public.recipes to app_user;

alter function public.update_updated_at_column() set search_path = '';
revoke all on function public.update_updated_at_column() from public, app_anon, app_user;
