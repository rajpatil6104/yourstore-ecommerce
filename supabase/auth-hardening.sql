-- YourStore — profiles RLS hardening (run once, idempotent)
-- Fixes a privilege-escalation hole in the original schema: the old
-- "own profile" policy (for all) let any signed-in user update their own
-- row — including setting role = 'admin'.
--
-- Run order (see README):
--   1. This file (auth-hardening.sql)
--   2. Dashboard → Authentication → Users → create the admin user
--      (tick "Auto Confirm User")
--   3. supabase/make-admin.sql with your email filled in
--   4. Sign in at /login — Admin Panel unlocks and catalogue edits save.

alter table public.profiles enable row level security;

-- Remove the old permissive policy (and any previous run of this file).
drop policy if exists "own profile" on public.profiles;
drop policy if exists "profiles select own or admin" on public.profiles;
drop policy if exists "profiles insert own as customer" on public.profiles;
drop policy if exists "profiles update own" on public.profiles;
drop policy if exists "profiles admin all" on public.profiles;

-- Read: your own profile; admins/sellers can read all (Customers page).
create policy "profiles select own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

-- Insert: only your own row, and only as 'customer' (admins may insert any).
-- The website creates this row automatically on first login.
create policy "profiles insert own as customer" on public.profiles
  for insert with check ((id = auth.uid() and role = 'customer') or public.is_admin());

-- Update: your own row (name/mobile/email). Role changes are additionally
-- blocked by the trigger below, even though this policy allows the row.
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Admins/sellers manage all profiles (including promoting roles).
create policy "profiles admin all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Belt and braces: nobody may change a role unless they are already an
-- admin/seller, or the change comes from the SQL Editor / service role
-- (auth.uid() is null there) — which is how make-admin.sql promotes you.
create or replace function public.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Role changes are admin-only';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();
