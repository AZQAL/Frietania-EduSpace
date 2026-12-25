-- 002_rls.sql
-- Frietania EduSpace — RLS

-- Aktifkan RLS di semua tabel
alter table public.teachers enable row level security;
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.questions enable row level security;
alter table public.tryouts enable row level security;
alter table public.tryout_questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

-- =========================
-- Helper: cek role teacher dari JWT
-- =========================
create or replace function public.is_teacher()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'teacher'
    or (auth.jwt() -> 'user_metadata' ->> 'role') = 'teacher',
    false
  );
$$;

-- =========================
-- teachers: hanya teacher (dan service role) yang bisa akses
-- =========================
drop policy if exists "teachers_select_teacher" on public.teachers;
create policy "teachers_select_teacher"
  on public.teachers for select
  to authenticated
  using (public.is_teacher());

drop policy if exists "teachers_insert_teacher" on public.teachers;
create policy "teachers_insert_teacher"
  on public.teachers for insert
  to authenticated
  with check (public.is_teacher());

drop policy if exists "teachers_update_teacher" on public.teachers;
create policy "teachers_update_teacher"
  on public.teachers for update
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

drop policy if exists "teachers_delete_teacher" on public.teachers;
create policy "teachers_delete_teacher"
  on public.teachers for delete
  to authenticated
  using (public.is_teacher());

-- =========================
-- students: teacher full access; anon tidak baca langsung (lewat server action)
-- =========================
drop policy if exists "students_all_teacher" on public.students;
create policy "students_all_teacher"
  on public.students for all
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- =========================
-- subjects: anon hanya read is_active = true; teacher full
-- =========================
drop policy if exists "subjects_select_active_anon" on public.subjects;
create policy "subjects_select_active_anon"
  on public.subjects for select
  to anon
  using (is_active = true);

drop policy if exists "subjects_all_teacher" on public.subjects;
create policy "subjects_all_teacher"
  on public.subjects for all
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- =========================
-- tryouts: anon hanya read is_published = true; teacher full
-- =========================
drop policy if exists "tryouts_select_published_anon" on public.tryouts;
create policy "tryouts_select_published_anon"
  on public.tryouts for select
  to anon
  using (is_published = true);

drop policy if exists "tryouts_all_teacher" on public.tryouts;
create policy "tryouts_all_teacher"
  on public.tryouts for all
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- =========================
-- questions: anon hanya read via tryout published; teacher full
-- =========================
drop policy if exists "questions_select_via_published_tryout_anon" on public.questions;
create policy "questions_select_via_published_tryout_anon"
  on public.questions for select
  to anon
  using (
    exists (
      select 1
      from public.tryout_questions tq
      join public.tryouts t on t.id = tq.tryout_id
      where tq.question_id = questions.id
        and t.is_published = true
    )
  );

drop policy if exists "questions_all_teacher" on public.questions;
create policy "questions_all_teacher"
  on public.questions for all
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- =========================
-- tryout_questions: anon hanya read via tryout published; teacher full
-- =========================
drop policy if exists "tryout_questions_select_via_published_tryout_anon" on public.tryout_questions;
create policy "tryout_questions_select_via_published_tryout_anon"
  on public.tryout_questions for select
  to anon
  using (
    exists (
      select 1
      from public.tryouts t
      where t.id = tryout_questions.tryout_id
        and t.is_published = true
    )
  );

drop policy if exists "tryout_questions_all_teacher" on public.tryout_questions;
create policy "tryout_questions_all_teacher"
  on public.tryout_questions for all
  to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- =========================
-- attempts: hanya via server action (service role). Tidak ada policy anon/authenticated.
-- =========================
-- Sengaja tidak ada policy untuk anon/authenticated.
-- Service role bypass RLS.

-- =========================
-- attempt_answers: hanya via server action (service role). Tidak ada policy anon/authenticated.
-- =========================
-- Sengaja tidak ada policy untuk anon/authenticated.
-- Service role bypass RLS.