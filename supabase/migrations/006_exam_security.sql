alter table public.attempts
  add column if not exists violation_count int not null default 0,
  add column if not exists is_blocked boolean not null default false,
  add column if not exists blocked_at timestamptz,
  add column if not exists blocked_reason text,
  add column if not exists unblocked_by uuid references public.teachers(id),
  add column if not exists unblocked_at timestamptz;