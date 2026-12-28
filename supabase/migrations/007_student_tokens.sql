alter table public.students
  add column if not exists access_token_hash text unique,
  add column if not exists token_updated_at timestamptz;

create index if not exists idx_students_token_hash
  on public.students (access_token_hash);