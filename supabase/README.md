# School Supabase setup

The public GitHub Pages site stays in fictional demo mode until the school supplies its own Supabase project. The school database must be active and backed up before any real student records are imported.

## Prepare the school project

1. Create or select the school-managed Supabase project. Run `migrations/202612270001_portal.sql`, then `migrations/202612270002_student_support_flags.sql`, then run `seed.sql` in the SQL editor.
2. Create the first administrator in Supabase Authentication. The profile trigger gives new accounts the parent role by default. In the SQL editor, promote only the approved first admin and set their username and display name:

   ```sql
   update public.portal_profiles
   set username = 'schooladmin', display_name = 'School Portal Administrator', role = 'admin', active = true
   where email = 'approved-admin-school-email@example.org';
   ```

   The administrator should use a unique password and enable the school's chosen account recovery method. Do not publish the initial account details in the public repository.
3. In Supabase Auth URL Configuration, set the school's portal URL and allow that portal URL as a redirect. Add the local development URL too if you test invitation or reset links locally. Disable public sign-up. New teacher, parent, and admin accounts are created through the portal's administrator invitation form; the recipient sets their password on the portal page opened by the invitation email. Users can request a password-reset email from the sign-in page.
4. Deploy the four Edge Functions from this directory. Supabase's `config.toml` leaves JWT verification enabled for account creation, image parsing, and AI summaries; only `username-login` is public because it accepts credentials and then delegates password validation to Supabase Auth.
5. Set project secrets in the Supabase dashboard or with the Supabase CLI. `OPENAI_API_KEY` and `OPENAI_MODEL` are needed only if the school approves integrated AI and enables API billing. Set `ALLOWED_ORIGIN` to the deployed school portal origin. Never add the service-role or OpenAI key to `config.js`, GitHub Pages, or browser code.
6. In `config.js`, set `mode` to `supabase`, then set the project URL and public publishable key. The publishable key is public by design; RLS policies are the access boundary. Keep the project service-role key server-side.
7. Assign teachers to exact class names such as `Form II A`; add student records and invite parents. A parent may be linked to more than one child. Import real marks only after the school confirms account access, RLS, backup and retention arrangements.

## Security and data flow

- Row-level security scopes parent records to linked children and teacher records to assigned classes. Admin access is checked in the database and again inside privileged Edge Functions.
- Student support flags are stored separately from student records. Only admins and teachers assigned to the student's class can view or change them; family accounts cannot read them.
- Score edits and student/attendance/discipline changes are recorded in `portal_audit_log`. Parent acknowledgements and message read receipts use separate tables so families cannot edit the underlying school record.
- Image imports are sent as an in-memory request to `parse-mark-sheet`; the function does not store the image. It returns candidate IDs, scores, confidence and validation flags. Teachers must review each row before saving it through the scorebook.
- The manual ChatGPT route accepts CSV. Use student IDs or pseudonyms where possible and follow the school's approved data-handling rules before sending any student information to an external service.
- AI performance summaries are requested for one permitted student at a time. The function reads records through the caller's RLS scope and stores a private draft. Parents can read only summaries whose status is `approved`.
- Configure Supabase Auth email delivery, database backups, retention/deletion rules, project monitoring, and rate limits to school policy before real use.

## Current limits

No school Supabase URL/key or OpenAI API secret was available in this workspace, so the deployed Pages site remains a fictional demo. The production code and schema are ready for a school project, but the production service must be provisioned and configured before real records can be used. OpenAI API billing is separate from ChatGPT billing.
