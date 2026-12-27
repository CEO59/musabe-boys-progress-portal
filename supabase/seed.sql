insert into public.subjects (name, active, weight) values
  ('Civics', true, 1), ('History', true, 1), ('Geography', true, 1), ('Kiswahili', true, 1),
  ('English Language', true, 1), ('Literature in English', true, 1), ('Basic Mathematics', true, 1),
  ('Physics', true, 1), ('Chemistry', true, 1), ('Biology', true, 1), ('Commerce', true, 1),
  ('Book-keeping', true, 1), ('Business Studies', true, 1), ('ICT', true, 1), ('Chinese', true, 1),
  ('Agriculture', true, 1), ('Computer Studies', true, 1), ('French', true, 1),
  ('Physical Education', true, 1), ('Additional Mathematics', true, 1)
on conflict (name) do nothing;

insert into public.portal_settings (key, value) values
  ('school', '{"schoolName":"Musabe Boys'' Secondary School","motto":"Integrity and Strength","year":"2027","term":"Term I"}'::jsonb)
on conflict (key) do nothing;
