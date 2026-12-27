# Musabe Boys’ Secondary School Progress Portal

**Live demo:** https://ceo59.github.io/musabe-boys-progress-portal/  
**GitHub project:** https://github.com/CEO59/musabe-boys-progress-portal

This is the school’s fictional online demo. It contains 500 generated students, 20 example subjects, sample marks, attendance, assignments and family notes across Forms I–IV and sections A–H. Every person and score in the public demo is fictional. Do not enter real student information here.

## Demo sign-ins

| Role | Name | Username | Password |
| --- | --- | --- | --- |
| Administrator | Amina Mtemi | `admin` | `Admin2026!` |
| Teacher | Rehema Nyerere | `teacher1` | `Musabe2026!` |
| Teacher | Peter Mushi | `teacher2` | `Teach456!` |
| Teacher | Neema Magesa | `teacher3` | `Teach789!` |
| Parent | Mariam Joseph · Amani Joseph | `family01` | `Family101!` |
| Parent | Emmanuel Baraka · Baraka Emmanuel | `family02` | `Family102!` |
| Parent | Grace Michael · Elia Michael | `family04` | `Family104!` |

The other fictional parent usernames are `family03` through `family32`, then `family033` through `family500`. For student number **n**, the password is `Family` + (**100 + n**) + `!` (for example, student 33 uses `Family133!`). The student directory shows all generated student and family names; staff can export it as CSV.

These credentials are public because this is a synthetic demo. The production configuration does not show or accept these logins.

## What the demo includes

- Individual parent views for linked student scores, subject averages, assignments, attendance, teacher messages, conduct notes and teacher-approved progress summaries. Rankings are available only to teachers and admins.
- Teacher score entry and score corrections with a required reason. The portal calculates each mark as a percentage, averages assessments by subject, applies admin-set subject weights, and gives tied students the same rank.
- A printable class mark-sheet CSV with student IDs, import of manually prepared or ChatGPT-formatted CSV, and a review screen for every row. Photo extraction is available in the production code after the school configures Supabase and approves OpenAI API processing.
- Admin tools for school settings, students, family links, subjects and weights, announcements, and secure account invitations and access control when connected to the school backend.
- Teacher-only performance trend drafts. The public demo generates clearly labeled examples from simple rules over fictional records; it does not call an AI model or send data anywhere.
- Fast responsive pages, search, class filters, exports, printing, calendar and live updates. The demo syncs between tabs in one browser only.

The 20 subjects are examples for reviewing the interface. Admins can adjust them and their weights to the school’s approved curriculum.

## Production setup

The default public site is intentionally in demo mode. Production uses the school’s Supabase project, secure invitations and database row-level security. Apply the schema and follow [the Supabase setup guide](supabase/README.md) before switching `config.js` to `mode: 'supabase'`.

The school’s Supabase URL and public publishable key are configured in `config.js`. The Supabase service-role key and OpenAI API key must stay in Supabase server-side secrets. Integrated photo extraction and performance drafts require school approval and OpenAI API billing; API billing is separate from a ChatGPT subscription. No school project URL, key, or API secret was provided here, so the live link remains the fictional demo until the school supplies and configures its service.

The static Pages front end remains on GitHub’s free Pages plan. Real school data belongs only in the school-managed backend, with the school’s chosen backups, retention policy, and account recovery configured first.

## Logo and inspiration

The Musabe Schools logo in the site comes from the official [Musabe Boys Secondary School page](https://www.musabeschools.ac.tz/schools/boys-secondary). Portal feature patterns were informed by [SFUSD ParentVUE](https://www.sfusd.edu/services/family-supports-services/family-school-communications/family-portal-parentvue/parentvue-features), [St George’s parent portal](https://www.stgeorge.school.it/parents/portal), and [Oxford Student Self Service](https://www.ox.ac.uk/students/academic/guidance/student-self-service). The UI and all demonstration content are original to this project.
