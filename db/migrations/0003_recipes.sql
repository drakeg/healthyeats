-- Each person's recipe book: the original recipe, the healthier version, and nutrition for both.
create table public.recipes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references app_auth.users (id) on delete cascade,
  title text not null,
  original_ingredients text[] not null,
  original_instructions text[] not null,
  modified_ingredients text[] not null,
  modified_instructions text[] not null,
  nutrition_data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.recipes enable row level security;

create or replace function public.update_updated_at_column() returns trigger language plpgsql as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;
create trigger update_recipes_updated_at before update on public.recipes
  for each row execute function public.update_updated_at_column();
