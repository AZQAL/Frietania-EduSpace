alter table public.tryouts
  add column if not exists class text;

-- Opsional: isi data lama otomatis berdasarkan judul
update public.tryouts
set class = '6'
where class is null and (title ilike '%SD%' or title ilike '%6%');

update public.tryouts
set class = '9'
where class is null and (title ilike '%SMP%' or title ilike '%9%');

create index if not exists idx_tryouts_class on public.tryouts (class);

-- GRANT (jaga-jaga)
grant select, insert, update, delete on table public.tryouts to authenticated, anon, service_role;