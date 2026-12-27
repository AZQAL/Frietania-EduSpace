alter table public.attempts
  add column if not exists violation_count int not null default 0,
  add column if not exists is_blocked boolean not null default false,
  add column if not exists blocked_at timestamptz,
  add column if not exists blocked_reason text,
  add column if not exists unblocked_by uuid references public.teachers(id),
  add column if not exists unblocked_at timestamptz;

create table if not exists public.attempt_violations (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  type text not null,
  occurred_at timestamptz not null default now()
);

create index if not exists attempt_violations_attempt_id_idx
  on public.attempt_violations(attempt_id);

alter table public.attempt_violations enable row level security;

grant select, insert, update, delete on table public.attempt_violations to authenticated, service_role;
grant select on table public.attempt_violations to anon;