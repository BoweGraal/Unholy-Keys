-- Unholy Keys art studio (art-studio.html): the artist's tracker.
-- Run this once in Supabase > SQL Editor, after schema.sql. Then put your own email in the last line and run that too.
--
-- Who can do what:
--   owner  (Brian): everything, plus approve / send back and add people to the team
--   artist (Ygor):  submit art, mark "working on it"
--   anyone else:    nothing (they can sign in, but see a "not on the team" message)
-- Nobody writes to the tables directly: every change goes through the functions below, which check the role first.

create table if not exists studio_members(
  email text primary key,
  role  text not null check (role in ('owner','artist')),
  name  text not null default ''
);
create table if not exists studio_items(
  key        text primary key,
  st         text not null default 'todo' check (st in ('todo','wip','sub','chg','ok')),
  updated_at timestamptz not null default now()
);
create table if not exists studio_subs(
  id      bigint generated always as identity primary key,
  key     text not null,
  path    text not null,              -- file in the "studio" storage bucket
  by_name text not null default '',
  note    text not null default '',
  w int, h int,
  at      timestamptz not null default now()
);
create index if not exists studio_subs_key on studio_subs(key, at);
create table if not exists studio_log(
  id      bigint generated always as identity primary key,
  key     text not null,
  by_name text not null default '',
  kind    text not null,              -- sub / wip / ok / chg
  note    text not null default '',
  at      timestamptz not null default now()
);
create index if not exists studio_log_key on studio_log(key, at);

-- the signed-in person's role ('owner' / 'artist'), or null
create or replace function studio_role() returns text language sql stable security definer set search_path = public as $$
  select role from studio_members where email = lower(coalesce(auth.jwt() ->> 'email', ''))
$$;
create or replace function studio_me() returns json language sql stable security definer set search_path = public as $$
  select json_build_object('email', email, 'role', role, 'name', name) from studio_members where email = lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

alter table studio_members enable row level security;
alter table studio_items   enable row level security;
alter table studio_subs    enable row level security;
alter table studio_log     enable row level security;
drop policy if exists "team reads" on studio_members; create policy "team reads" on studio_members for select using (studio_role() is not null);
drop policy if exists "team reads" on studio_items;   create policy "team reads" on studio_items   for select using (studio_role() is not null);
drop policy if exists "team reads" on studio_subs;    create policy "team reads" on studio_subs    for select using (studio_role() is not null);
drop policy if exists "team reads" on studio_log;     create policy "team reads" on studio_log     for select using (studio_role() is not null);

-- submit a PNG that was just uploaded to the bucket
create or replace function studio_submit(p_key text, p_path text, p_note text, p_w int, p_h int) returns void
language plpgsql security definer set search_path = public as $$
declare me studio_members;
begin
  select * into me from studio_members where email = lower(coalesce(auth.jwt() ->> 'email', ''));
  if me is null then raise exception 'You''re not on the art team'; end if;
  insert into studio_subs(key, path, by_name, note, w, h) values (p_key, p_path, me.name, left(coalesce(p_note, ''), 500), p_w, p_h);
  insert into studio_log(key, by_name, kind, note) values (p_key, me.name, 'sub', left(coalesce(p_note, ''), 200));
  insert into studio_items(key, st, updated_at) values (p_key, 'sub', now())
    on conflict (key) do update set st = 'sub', updated_at = now();
end $$;

-- change a status: anyone on the team can say they're working on it; only the owner approves or sends back
create or replace function studio_mark(p_key text, p_kind text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare me studio_members;
begin
  select * into me from studio_members where email = lower(coalesce(auth.jwt() ->> 'email', ''));
  if me is null then raise exception 'You''re not on the art team'; end if;
  if p_kind not in ('wip', 'ok', 'chg', 'todo') then raise exception 'Unknown status'; end if;
  if p_kind in ('ok', 'chg', 'todo') and me.role <> 'owner' then raise exception 'Only the owner can do that'; end if;
  if p_kind = 'chg' and coalesce(trim(p_note), '') = '' then raise exception 'Say what to change'; end if;
  insert into studio_log(key, by_name, kind, note) values (p_key, me.name, p_kind, left(coalesce(p_note, ''), 300));
  insert into studio_items(key, st, updated_at) values (p_key, p_kind, now())
    on conflict (key) do update set st = p_kind, updated_at = now();
end $$;

-- the owner adds (or changes, or removes) someone on the team
create or replace function studio_set_member(p_email text, p_role text, p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if studio_role() is distinct from 'owner' then raise exception 'Only the owner can do that'; end if;
  if p_role is null or p_role = '' then delete from studio_members where email = lower(trim(p_email)) and role <> 'owner'; return; end if;
  if p_role not in ('owner', 'artist') then raise exception 'Unknown role'; end if;
  insert into studio_members(email, role, name) values (lower(trim(p_email)), p_role, coalesce(p_name, ''))
    on conflict (email) do update set role = excluded.role, name = excluded.name;
end $$;

revoke all on function studio_submit(text, text, text, int, int), studio_mark(text, text, text), studio_set_member(text, text, text) from public, anon;
grant execute on function studio_submit(text, text, text, int, int), studio_mark(text, text, text), studio_set_member(text, text, text), studio_me(), studio_role() to authenticated;
-- the tables themselves: newer Supabase projects don't grant these by default ("permission denied for table studio_items"); RLS above still decides who sees what
grant usage on schema public to authenticated;
grant select on studio_members, studio_items, studio_subs, studio_log to authenticated;

-- live updates on the page
do $$ begin
  begin alter publication supabase_realtime add table studio_items; exception when others then null; end;
  begin alter publication supabase_realtime add table studio_subs;  exception when others then null; end;
  begin alter publication supabase_realtime add table studio_log;   exception when others then null; end;
end $$;

-- the PNGs: a private bucket only the team can read and upload to
insert into storage.buckets(id, name, public) values ('studio', 'studio', false) on conflict (id) do nothing;
drop policy if exists "studio team reads"   on storage.objects; create policy "studio team reads"   on storage.objects for select using (bucket_id = 'studio' and studio_role() is not null);
drop policy if exists "studio team uploads" on storage.objects; create policy "studio team uploads" on storage.objects for insert with check (bucket_id = 'studio' and studio_role() is not null);

-- ▼ put YOUR email here (the one you'll sign in with) and run this line. Add Ygor from the page afterwards.
insert into studio_members(email, role, name) values (lower('YOUR-EMAIL@example.com'), 'owner', 'Brian') on conflict (email) do update set role = 'owner';
