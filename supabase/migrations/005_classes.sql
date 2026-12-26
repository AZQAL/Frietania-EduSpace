-- ============================================
-- 005_classes.sql — Master Kelas
-- ============================================

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed dari data yang sudah ada (students.class & tryouts.class)
insert into public.classes (name)
select distinct trim(class)
from public.students
where class is not null and trim(class) <> ''
on conflict (name) do nothing;

insert into public.classes (name)
select distinct trim(class)
from public.tryouts
where class is not null and trim(class) <> ''
on conflict (name) do nothing;

-- RLS & GRANT
alter table public.classes enable row level security;

drop policy if exists "classes_read_all" on public.classes;
create policy "classes_read_all"
  on public.classes for select
  to authenticated, anon
  using (true);

drop policy if exists "classes_guru_write" on public.classes;
create policy "classes_guru_write"
  on public.classes for all
  to authenticated
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher')
  with check ((auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher');

grant select, insert, update, delete on table public.classes to authenticated, service_role;
grant select on table public.classes to anon;