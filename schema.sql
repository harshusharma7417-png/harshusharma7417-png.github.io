-- My Learning Journey: run once in Supabase > SQL Editor.

-- 1. Who may manage entries. Nobody can read or change this table through the website.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- 2. Daily learning entries
create table public.entries (
  id          uuid primary key default gen_random_uuid(),
  entry_date  date not null,
  category    text not null check (category in ('SQL','Excel','Python','Power BI')),
  topic       text not null check (char_length(btrim(topic)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  questions   text not null default '' check (char_length(questions) <= 4000),
  status      text not null default 'In progress' check (status in ('Planned','In progress','Completed')),
  created_at  timestamptz not null default now()
);
create index entries_date on public.entries (entry_date desc, created_at desc);

-- 3. Access rules: everyone reads, only you write
alter table public.entries enable row level security;
revoke all on public.entries from anon, authenticated;
grant select on public.entries to anon, authenticated;
grant insert, update, delete on public.entries to authenticated;

create policy "anyone can read" on public.entries for select using (true);
create policy "admin can add"   on public.entries for insert to authenticated with check (public.is_admin());
create policy "admin can edit"  on public.entries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin can delete" on public.entries for delete to authenticated using (public.is_admin());

-- 4. AFTER creating your user (Authentication > Users > Add user), run this with your email:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
