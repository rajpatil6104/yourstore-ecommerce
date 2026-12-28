-- YourStore — promote your account to admin (run once)
--
-- BEFORE running:
--   1. Run supabase/auth-hardening.sql first.
--   2. Supabase Dashboard → Authentication → Users → "Add user"
--      → create your user with email + password, tick "Auto Confirm User".
--   3. Replace YOUR-EMAIL@example.com below with that exact email.
-- Then run this whole file in the SQL Editor and sign in at /login.
-- Safe to re-run. If the final SELECT shows no rows, the email does not
-- match any Authentication user — check step 2/3.

insert into public.profiles (id, email, name, role)
select id,
       email,
       coalesce(raw_user_meta_data ->> 'name', 'Admin'),
       'admin'
from auth.users
where email = 'YOUR-EMAIL@example.com'
on conflict (id) do update
  set role = 'admin',
      email = excluded.email;

-- Verify: should show one row with role = admin.
select email, name, role from public.profiles
where email = 'YOUR-EMAIL@example.com';
