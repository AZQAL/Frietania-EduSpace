-- ============================================
-- 003_question_types.sql
-- Revisi Fase 3: tipe soal majemuk, passage, difficulty_label,
-- correct_answer & selected_answer -> jsonb, tabel docx_imports
-- ============================================

begin;

-- 1. Kolom baru di questions
alter table public.questions
  add column if not exists question_type text not null default 'single_choice'
    check (question_type in ('single_choice','multiple_choice','true_false','matching','essay')),
  add column if not exists passage text,
  add column if not exists passage_group text,
  add column if not exists difficulty_label text;

-- 2. Migrasi questions.correct_answer text -> jsonb
alter table public.questions
  add column if not exists correct_answer_json jsonb;

update public.questions
set correct_answer_json =
  case
    when correct_answer is null then null
    when correct_answer ~ '^\s*[\[\{]' then correct_answer::jsonb
    else jsonb_build_array(correct_answer)
  end
where correct_answer_json is null;

alter table public.questions drop column if exists correct_answer;
alter table public.questions rename column correct_answer_json to correct_answer;

update public.questions set correct_answer = '[]'::jsonb where correct_answer is null;
alter table public.questions alter column correct_answer set default '[]'::jsonb;
alter table public.questions alter column correct_answer set not null;

-- 3. Migrasi attempt_answers.selected_answer text -> jsonb
alter table public.attempt_answers
  add column if not exists selected_answer_json jsonb;

update public.attempt_answers
set selected_answer_json =
  case
    when selected_answer is null then null
    when selected_answer ~ '^\s*[\[\{]' then selected_answer::jsonb
    else jsonb_build_array(selected_answer)
  end
where selected_answer_json is null;

alter table public.attempt_answers drop column if exists selected_answer;
alter table public.attempt_answers rename column selected_answer_json to selected_answer;

-- 4. Index
create index if not exists idx_questions_subject_type
  on public.questions (subject_id, question_type);
create index if not exists idx_questions_subject_difficulty
  on public.questions (subject_id, difficulty);
create index if not exists idx_questions_passage_group
  on public.questions (passage_group);

-- 5. Tabel opsional riwayat impor DOCX
create table if not exists public.docx_imports (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.teachers(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  tryout_id uuid references public.tryouts(id) on delete set null,
  file_name text not null,
  file_kunci_name text,
  total_parsed int not null default 0,
  total_inserted int not null default 0,
  errors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_docx_imports_teacher_created
  on public.docx_imports (teacher_id, created_at desc);

-- 6. Komentar
comment on column public.questions.question_type is
  'single_choice | multiple_choice | true_false | matching | essay';
comment on column public.questions.correct_answer is
  'JSON: ["B"] single, ["A","C"] multi, {"A":"Benar","B":"Salah"} true_false/matching';
comment on column public.questions.passage is 'Teks bacaan/stimulus bersama';
comment on column public.questions.difficulty_label is 'Label asli guru: MUDAH/SEDANG/SULIT/HOTS';

-- 7. RLS & GRANT untuk docx_imports
alter table public.docx_imports enable row level security;

drop policy if exists "guru_read_own_docx_imports" on public.docx_imports;
create policy "guru_read_own_docx_imports"
  on public.docx_imports for select
  to authenticated
  using (teacher_id = auth.uid());

drop policy if exists "guru_insert_own_docx_imports" on public.docx_imports;
create policy "guru_insert_own_docx_imports"
  on public.docx_imports for insert
  to authenticated
  with check (teacher_id = auth.uid());

grant select, insert, update, delete on table public.docx_imports to authenticated, service_role;
grant select, insert, update, delete on table public.questions to authenticated, anon, service_role;
grant select, insert, update, delete on table public.attempt_answers to authenticated, service_role;

commit;