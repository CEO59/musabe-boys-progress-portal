-- Musabe portal production schema. Apply to a school-managed Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.portal_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text not null,
  display_name text not null,
  role text not null check (role in ('admin', 'teacher', 'parent')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists portal_profiles_username_lower_uq on public.portal_profiles (lower(username));

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(), student_code text not null unique,
  name text not null, form smallint not null check (form between 1 and 4),
  class_name text not null, house text not null default '', active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.guardian_links (
  student_id uuid not null references public.students(id) on delete cascade,
  parent_id uuid not null references public.portal_profiles(id) on delete cascade,
  relationship text not null default 'Parent or guardian', primary key (student_id, parent_id)
);
create table if not exists public.teacher_classes (
  teacher_id uuid not null references public.portal_profiles(id) on delete cascade,
  class_name text not null, primary key (teacher_id, class_name)
);
create table if not exists public.subjects (
  name text primary key, active boolean not null default true,
  weight numeric(6,3) not null default 1 check (weight > 0), created_at timestamptz not null default now()
);
create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  subject text not null references public.subjects(name), assessment text not null,
  category text not null default 'Test', term text not null, academic_year text not null,
  score numeric(8,2) not null check (score >= 0), max_score numeric(8,2) not null check (max_score > 0 and score <= max_score),
  recorded_on date not null default current_date, feedback text not null default '',
  edit_reason text not null default '', created_by uuid not null references public.portal_profiles(id),
  updated_by uuid references public.portal_profiles(id), updated_at timestamptz not null default now()
);
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  recorded_on date not null, status text not null check (status in ('Present', 'Absent', 'Late', 'Excused')),
  note text not null default '', teacher_id uuid not null references public.portal_profiles(id), unique (student_id, recorded_on)
);
create table if not exists public.discipline_notes (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  recorded_on date not null default current_date, category text not null,
  level text not null check (level in ('Follow-up', 'Reminder', 'Positive')),
  note text not null, action text not null default '', teacher_id uuid not null references public.portal_profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.discipline_acknowledgements (
  note_id uuid not null references public.discipline_notes(id) on delete cascade,
  parent_id uuid not null references public.portal_profiles(id) on delete cascade,
  acknowledged_at timestamptz not null default now(), primary key (note_id, parent_id)
);
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(), subject text not null references public.subjects(name),
  class_name text not null, title text not null, due_date date not null, description text not null default '',
  teacher_id uuid not null references public.portal_profiles(id), created_at timestamptz not null default now()
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(), title text not null, body text not null,
  audience text not null default 'All families', published_on date not null default current_date,
  author_id uuid not null references public.portal_profiles(id)
);
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(), title text not null, event_date date not null,
  event_type text not null, audience text not null default 'All Forms', details text not null default '',
  author_id uuid not null references public.portal_profiles(id)
);
create table if not exists public.portal_messages (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  subject text not null, body text not null, author_id uuid not null references public.portal_profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.message_reads (
  message_id uuid not null references public.portal_messages(id) on delete cascade,
  user_id uuid not null references public.portal_profiles(id) on delete cascade,
  read_at timestamptz not null default now(), primary key (message_id, user_id)
);
create table if not exists public.absence_requests (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  absence_date date not null, reason text not null, reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.ai_summaries (
  id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students(id) on delete cascade,
  title text not null, body text not null, evidence jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  created_by uuid not null references public.portal_profiles(id), approved_by uuid references public.portal_profiles(id),
  created_at timestamptz not null default now(), approved_at timestamptz
);
create table if not exists public.portal_settings (
  key text primary key, value jsonb not null, updated_by uuid references public.portal_profiles(id), updated_at timestamptz not null default now()
);
create table if not exists public.portal_audit_log (
  id bigint generated always as identity primary key, actor_id uuid, action text not null, table_name text not null,
  record_id text not null, before_data jsonb, after_data jsonb, occurred_at timestamptz not null default now()
);

create or replace function public.portal_role()
returns text language sql stable security definer set search_path = public, auth set row_security = off
as $$ select role from public.portal_profiles where id = auth.uid() and active $$;
create or replace function public.portal_is_admin()
returns boolean language sql stable security definer set search_path = public, auth set row_security = off
as $$ select coalesce(public.portal_role() = 'admin', false) $$;
create or replace function public.portal_can_view_student(student_key uuid)
returns boolean language sql stable security definer set search_path = public, auth set row_security = off
as $$ select public.portal_is_admin()
  or exists (select 1 from public.guardian_links g where g.student_id = student_key and g.parent_id = auth.uid())
  or exists (select 1 from public.students s join public.teacher_classes t on t.class_name = s.class_name
    where s.id = student_key and t.teacher_id = auth.uid() and public.portal_role() = 'teacher') $$;
create or replace function public.portal_can_edit_student(student_key uuid)
returns boolean language sql stable security definer set search_path = public, auth set row_security = off
as $$ select public.portal_is_admin()
  or exists (select 1 from public.students s join public.teacher_classes t on t.class_name = s.class_name
    where s.id = student_key and t.teacher_id = auth.uid() and public.portal_role() = 'teacher') $$;

create or replace function public.portal_audit_row()
returns trigger language plpgsql security definer set search_path = public, auth
as $$
declare old_json jsonb; new_json jsonb; rec_id text;
begin
  if tg_op <> 'INSERT' then old_json := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_json := to_jsonb(new); end if;
  rec_id := coalesce(new_json->>'id', old_json->>'id', new_json->>'student_id', old_json->>'student_id', 'unknown');
  insert into public.portal_audit_log(actor_id, action, table_name, record_id, before_data, after_data)
    values (auth.uid(), tg_op, tg_table_name, rec_id, old_json, new_json);
  if tg_op = 'DELETE' then return old; else return new; end if;
end $$;
create or replace function public.portal_new_auth_profile()
returns trigger language plpgsql security definer set search_path = public, auth
as $$
begin
  insert into public.portal_profiles(id, username, email, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)), 'parent')
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
drop trigger if exists portal_auth_profile_created on auth.users;
create trigger portal_auth_profile_created after insert on auth.users for each row execute function public.portal_new_auth_profile();
create trigger audit_scores after insert or update or delete on public.scores for each row execute function public.portal_audit_row();
create trigger audit_attendance after insert or update or delete on public.attendance for each row execute function public.portal_audit_row();
create trigger audit_discipline after insert or update or delete on public.discipline_notes for each row execute function public.portal_audit_row();
create trigger audit_students after insert or update or delete on public.students for each row execute function public.portal_audit_row();

-- Explicit RLS policies are the production security boundary. Browser-side filters are only presentation.
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['portal_profiles','students','guardian_links','teacher_classes','subjects','scores','attendance','discipline_notes','discipline_acknowledgements','assignments','announcements','calendar_events','portal_messages','message_reads','absence_requests','ai_summaries','portal_settings','portal_audit_log'] LOOP
    EXECUTE format('alter table public.%I enable row level security', t);
  END LOOP;
END $$;

create policy "profile access" on public.portal_profiles for select to authenticated using
  (id = auth.uid() or public.portal_is_admin() or (public.portal_role() = 'teacher' and exists (
    select 1 from public.guardian_links g where g.parent_id = portal_profiles.id and public.portal_can_view_student(g.student_id))));
create policy "admin updates profiles" on public.portal_profiles for update to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "student access" on public.students for select to authenticated using (public.portal_can_view_student(id));
create policy "admin manages students" on public.students for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "linked guardian access" on public.guardian_links for select to authenticated using (parent_id = auth.uid() or public.portal_is_admin() or public.portal_can_view_student(student_id));
create policy "admin manages guardian links" on public.guardian_links for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "class assignment access" on public.teacher_classes for select to authenticated using (teacher_id = auth.uid() or public.portal_is_admin());
create policy "admin manages class assignments" on public.teacher_classes for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "subjects readable" on public.subjects for select to authenticated using (public.portal_role() is not null);
create policy "admin manages subjects" on public.subjects for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "score access" on public.scores for select to authenticated using (public.portal_can_view_student(student_id));
create policy "teacher records scores" on public.scores for insert to authenticated with check (public.portal_can_edit_student(student_id) and created_by = auth.uid());
create policy "teacher updates scores" on public.scores for update to authenticated using (public.portal_can_edit_student(student_id)) with check (public.portal_can_edit_student(student_id));
create policy "admin deletes scores" on public.scores for delete to authenticated using (public.portal_is_admin());
create policy "attendance access" on public.attendance for select to authenticated using (public.portal_can_view_student(student_id));
create policy "teacher records attendance" on public.attendance for insert to authenticated with check (public.portal_can_edit_student(student_id) and teacher_id = auth.uid());
create policy "staff updates attendance" on public.attendance for update to authenticated using (public.portal_can_edit_student(student_id)) with check (public.portal_can_edit_student(student_id));
create policy "admin deletes attendance" on public.attendance for delete to authenticated using (public.portal_is_admin());
create policy "discipline access" on public.discipline_notes for select to authenticated using (public.portal_can_view_student(student_id));
create policy "teacher records discipline" on public.discipline_notes for insert to authenticated with check (public.portal_can_edit_student(student_id) and teacher_id = auth.uid());
create policy "staff updates discipline" on public.discipline_notes for update to authenticated using (public.portal_can_edit_student(student_id)) with check (public.portal_can_edit_student(student_id));
create policy "admin deletes discipline" on public.discipline_notes for delete to authenticated using (public.portal_is_admin());
create policy "parent reads acknowledgements" on public.discipline_acknowledgements for select to authenticated using (parent_id = auth.uid() or public.portal_is_admin());
create policy "parent acknowledges linked note" on public.discipline_acknowledgements for insert to authenticated with check (parent_id = auth.uid() and exists (
  select 1 from public.discipline_notes n where n.id = note_id and public.portal_can_view_student(n.student_id) and public.portal_role() = 'parent'));
create policy "assignment access" on public.assignments for select to authenticated using (public.portal_is_admin() or exists (
  select 1 from public.students s where s.class_name = assignments.class_name and public.portal_can_view_student(s.id)));
create policy "teacher posts assignments" on public.assignments for insert to authenticated with check (public.portal_is_admin() or (public.portal_role() = 'teacher' and teacher_id = auth.uid() and exists (
  select 1 from public.teacher_classes t where t.teacher_id = auth.uid() and t.class_name = assignments.class_name)));
create policy "staff updates assignments" on public.assignments for update to authenticated using (public.portal_is_admin() or teacher_id = auth.uid()) with check (public.portal_is_admin() or teacher_id = auth.uid());
create policy "staff deletes assignments" on public.assignments for delete to authenticated using (public.portal_is_admin() or teacher_id = auth.uid());
create policy "announcements readable" on public.announcements for select to authenticated using (true);
create policy "admin manages announcements" on public.announcements for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "calendar readable" on public.calendar_events for select to authenticated using (true);
create policy "admin manages calendar" on public.calendar_events for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "message access" on public.portal_messages for select to authenticated using (public.portal_can_view_student(student_id));
create policy "linked participants send messages" on public.portal_messages for insert to authenticated with check (public.portal_can_view_student(student_id) and author_id = auth.uid());
create policy "admin manages messages" on public.portal_messages for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "message read access" on public.message_reads for select to authenticated using (user_id = auth.uid() or public.portal_is_admin());
create policy "user marks own message read" on public.message_reads for insert to authenticated with check (user_id = auth.uid() and exists (
  select 1 from public.portal_messages m where m.id = message_id and public.portal_can_view_student(m.student_id)));
create policy "absence request access" on public.absence_requests for select to authenticated using (public.portal_can_view_student(student_id));
create policy "parent submits absence" on public.absence_requests for insert to authenticated with check (public.portal_role() = 'parent' and exists (
  select 1 from public.guardian_links g where g.student_id = absence_requests.student_id and g.parent_id = auth.uid()));
create policy "staff reviews absence" on public.absence_requests for update to authenticated using (public.portal_can_edit_student(student_id)) with check (public.portal_can_edit_student(student_id));
create policy "summary staff or approved family access" on public.ai_summaries for select to authenticated using
  (public.portal_can_edit_student(student_id) or (status = 'approved' and public.portal_can_view_student(student_id)));
create policy "teacher creates draft summary" on public.ai_summaries for insert to authenticated with check (public.portal_can_edit_student(student_id) and created_by = auth.uid() and status = 'draft');
create policy "teacher reviews summary" on public.ai_summaries for update to authenticated using (public.portal_can_edit_student(student_id)) with check (public.portal_can_edit_student(student_id));
create policy "admin deletes summaries" on public.ai_summaries for delete to authenticated using (public.portal_is_admin());
create policy "settings readable" on public.portal_settings for select to authenticated using (true);
create policy "admin changes settings" on public.portal_settings for all to authenticated using (public.portal_is_admin()) with check (public.portal_is_admin());
create policy "admin reads audit" on public.portal_audit_log for select to authenticated using (public.portal_is_admin());

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.portal_role() to authenticated;
grant execute on function public.portal_is_admin() to authenticated;
grant execute on function public.portal_can_view_student(uuid) to authenticated;
grant execute on function public.portal_can_edit_student(uuid) to authenticated;

-- Realtime is enabled only for records whose row policies already scope readers.
do $$ begin
  alter publication supabase_realtime add table public.portal_profiles;
  alter publication supabase_realtime add table public.students;
  alter publication supabase_realtime add table public.subjects;
  alter publication supabase_realtime add table public.portal_settings;
  alter publication supabase_realtime add table public.scores;
  alter publication supabase_realtime add table public.attendance;
  alter publication supabase_realtime add table public.discipline_notes;
  alter publication supabase_realtime add table public.assignments;
  alter publication supabase_realtime add table public.announcements;
  alter publication supabase_realtime add table public.portal_messages;
  alter publication supabase_realtime add table public.absence_requests;
  alter publication supabase_realtime add table public.ai_summaries;
exception when duplicate_object then null;
end $$;
