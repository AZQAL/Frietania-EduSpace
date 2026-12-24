-- 001_init.sql
-- Frietania EduSpace — skema awal

create extension if not exists "pgcrypto";

-- =========================
-- teachers
-- =========================
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

-- =========================
-- students
-- =========================
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  class text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists students_name_class_unique
  on public.students (lower(name), class);

-- =========================
-- subjects
-- =========================
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- =========================
-- questions
-- =========================
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  question_text text not null,
  options jsonb not null,
  correct_answer text not null,
  explanation text,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  created_by uuid references public.teachers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists questions_subject_id_idx
  on public.questions(subject_id);

-- =========================
-- tryouts
-- =========================
create table if not exists public.tryouts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  type text not null check (type in ('latihan', 'ulangan', 'ujian')),
  duration_minutes integer not null default 0,
  is_published boolean not null default false,
  created_by uuid references public.teachers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tryouts_subject_id_idx
  on public.tryouts(subject_id);

-- =========================
-- tryout_questions
-- =========================
create table if not exists public.tryout_questions (
  tryout_id uuid not null references public.tryouts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  order_no integer not null default 1,
  primary key (tryout_id, question_id)
);

create index if not exists tryout_questions_tryout_order_idx
  on public.tryout_questions(tryout_id, order_no);

-- =========================
-- attempts
-- =========================
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  tryout_id uuid not null references public.tryouts(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed')),
  score numeric(5,2),
  correct_count integer not null default 0,
  total_count integer not null default 0,
  unique (student_id, tryout_id)
);

create index if not exists attempts_student_id_idx
  on public.attempts(student_id);
create index if not exists attempts_tryout_id_idx
  on public.attempts(tryout_id);
create index if not exists attempts_subject_id_idx
  on public.attempts(subject_id);
create index if not exists attempts_student_status_idx
  on public.attempts(student_id, status);
create index if not exists attempts_tryout_status_idx
  on public.attempts(tryout_id, status);

-- =========================
-- attempt_answers
-- =========================
create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_answer text,
  is_correct boolean,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create index if not exists attempt_answers_attempt_id_idx
  on public.attempt_answers(attempt_id);

-- =========================
-- RLS
-- =========================
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.teachers
    where email = (select auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.is_teacher() from public, anon;
grant execute on function public.is_teacher() to authenticated;

alter table public.teachers enable row level security;
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.questions enable row level security;
alter table public.tryouts enable row level security;
alter table public.tryout_questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

create policy teachers_read_own_profile
  on public.teachers for select to authenticated
  using (email = (select auth.jwt() ->> 'email'));

create policy students_teacher_full_access
  on public.students for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

create policy subjects_read_active
  on public.subjects for select to anon, authenticated
  using (is_active);
create policy subjects_teacher_full_access
  on public.subjects for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

create policy tryouts_read_published
  on public.tryouts for select to anon, authenticated
  using (is_published);
create policy tryouts_teacher_full_access
  on public.tryouts for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

create policy tryout_questions_read_published
  on public.tryout_questions for select to anon, authenticated
  using (
    exists (
      select 1
      from public.tryouts
      where tryouts.id = tryout_questions.tryout_id
        and tryouts.is_published
    )
  );
create policy tryout_questions_teacher_full_access
  on public.tryout_questions for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

create policy questions_read_published_tryouts
  on public.questions for select to anon, authenticated
  using (
    exists (
      select 1
      from public.tryout_questions
      join public.tryouts on tryouts.id = tryout_questions.tryout_id
      where tryout_questions.question_id = questions.id
        and tryouts.is_published
    )
  );
create policy questions_teacher_full_access
  on public.questions for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

create policy attempts_teacher_read_all
  on public.attempts for select to authenticated
  using (public.is_teacher());
create policy attempt_answers_teacher_read_all
  on public.attempt_answers for select to authenticated
  using (public.is_teacher());

-- Students use server-side routes with the service role; do not expose answers
-- or attempt records through the public client.
revoke select on public.questions from anon, authenticated;
grant select (id, subject_id, question_text, options, difficulty)
  on public.questions to anon, authenticated;
