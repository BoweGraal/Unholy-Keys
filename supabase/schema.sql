-- Unholy Keys accounts: run this once in Supabase (SQL Editor > New query > paste > Run).
-- Everyone gets an account the first time they play (anonymous sign-in); signing in with Google / Discord / Apple / email
-- later links that same account, so progress follows you from phone to PC.

-- One row per player: their name and their saved progress (the game's own save data, as JSON).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A player can only read and write their own row.
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Friends (for the next step: invites outside your room). A request is (from -> to); accepted = friends both ways.
create table if not exists public.friends (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (a, b)
);
alter table public.friends enable row level security;
drop policy if exists "friends mine" on public.friends;
create policy "friends mine" on public.friends for select using (auth.uid() = a or auth.uid() = b);
drop policy if exists "friends ask" on public.friends;
create policy "friends ask" on public.friends for insert with check (auth.uid() = a);
drop policy if exists "friends answer" on public.friends;
create policy "friends answer" on public.friends for update using (auth.uid() = b);
drop policy if exists "friends remove" on public.friends;
create policy "friends remove" on public.friends for delete using (auth.uid() = a or auth.uid() = b);

-- Friend codes: a short public code per player so people can add each other (only the code and name are visible).
alter table public.profiles add column if not exists code text unique;
create or replace function public.find_player(c text)
returns table (id uuid, name text) language sql security definer set search_path = public as $$
  select id, name from public.profiles where code = upper(c) limit 1;
$$;
grant execute on function public.find_player(text) to anon, authenticated;
