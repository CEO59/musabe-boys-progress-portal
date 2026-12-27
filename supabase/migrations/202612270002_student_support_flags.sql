create table if not exists public.student_support_flags (
  student_id uuid primary key references public.students(id) on delete cascade,
  updated_by uuid not null references public.portal_profiles(id),
  updated_at timestamptz not null default now()
);

alter table public.student_support_flags enable row level security;
drop policy if exists "staff manage student support flags" on public.student_support_flags;
create policy "staff manage student support flags" on public.student_support_flags
  for all to authenticated
  using (public.portal_can_edit_student(student_id))
  with check (public.portal_can_edit_student(student_id));

drop trigger if exists audit_student_support_flags on public.student_support_flags;
create trigger audit_student_support_flags after insert or update or delete
  on public.student_support_flags for each row execute function public.portal_audit_row();

do $$ begin
  alter publication supabase_realtime add table public.student_support_flags;
exception when duplicate_object then null;
end $$;
