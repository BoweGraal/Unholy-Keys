-- Beat Battle maps made in the map editor (bbmap.html). Run this once in Supabase > SQL Editor, after schema.sql.
-- Everyone can read the published maps (they go into the map vote automatically); a signed-in player (a guest counts)
-- can publish, change and delete only their own.

create table if not exists push_maps(
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null default 'Custom map' check (char_length(name) <= 28),
  by_name    text not null default '' check (char_length(by_name) <= 24),
  data       jsonb not null check (octet_length(data::text) <= 40000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_maps_updated on push_maps(updated_at desc);

alter table push_maps enable row level security;
drop policy if exists "anyone reads" on push_maps;   create policy "anyone reads" on push_maps for select using (true);
drop policy if exists "own insert" on push_maps;     create policy "own insert"  on push_maps for insert with check (owner = auth.uid());
drop policy if exists "own update" on push_maps;     create policy "own update"  on push_maps for update using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "own delete" on push_maps;     create policy "own delete"  on push_maps for delete using (owner = auth.uid());

grant select on push_maps to anon, authenticated;
grant insert, update, delete on push_maps to authenticated;
