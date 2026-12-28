-- YourStore e-commerce — Supabase schema (Phase 1)
-- Run this in Supabase Dashboard → SQL Editor after creating a project.
-- Admin access: run supabase/auth-hardening.sql, create the user in
-- Dashboard → Authentication → Users (auto-confirm), then run
-- supabase/make-admin.sql with that email.
-- RLS: public can read live catalogue; only admins can write catalogue/settings;
-- customers can read/create only their own orders.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text, email text, mobile text,
  role text not null default 'customer' check (role in ('customer','seller','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete cascade,
  image_url text,
  visible boolean not null default true,
  show_on_home boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(12,2) not null check (price >= 0),
  mrp numeric(12,2) not null check (mrp >= 0),
  stock int not null default 0 check (stock >= 0),
  sku text unique,
  description text,
  rating numeric(2,1) not null default 0,
  ratings_count int not null default 0,
  status text not null default 'draft' check (status in ('live','draft')),
  is_deal boolean not null default false,
  is_bestseller boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null, mobile text not null,
  address text not null, city text not null, pin text not null,
  subtotal numeric(12,2) not null, delivery numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0, total numeric(12,2) not null,
  payment_method text not null check (payment_method in ('UPI','Card','Net Banking','Cash on Delivery')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','cod')),
  razorpay_order_id text, razorpay_payment_id text,
  status text not null default 'New' check (status in ('New','Packed','Shipped','Delivered','Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null, price numeric(12,2) not null, qty int not null check (qty > 0),
  image_url text
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null, subtitle text, image_url text,
  live boolean not null default false, sort_order int not null default 0
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, percent int not null check (percent between 1 and 90),
  active boolean not null default true
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'YourStore',
  support_email text, support_phone text,
  free_delivery_above numeric(12,2) not null default 499,
  delivery_charge numeric(12,2) not null default 49,
  cod_enabled boolean not null default true,
  upi_enabled boolean not null default true
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- Helper: is the current user an admin/seller?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','seller'));
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.banners enable row level security;
alter table public.coupons enable row level security;
alter table public.settings enable row level security;

-- Public read: live catalogue
create policy "public read visible categories" on public.categories for select using (visible or public.is_admin());
create policy "public read live products" on public.products for select using (status = 'live' or public.is_admin());
create policy "public read product images" on public.product_images for select using (true);
create policy "public read live banners" on public.banners for select using (live or public.is_admin());
create policy "public read active coupons" on public.coupons for select using (active or public.is_admin());
create policy "public read settings" on public.settings for select using (true);

-- Admin write: catalogue + settings
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write product images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write banners" on public.banners for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Profiles (hardened — see supabase/auth-hardening.sql): users read/edit
-- their own row but can NEVER change their own role; admins manage all.
create policy "profiles select own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles insert own as customer" on public.profiles
  for insert with check ((id = auth.uid() and role = 'customer') or public.is_admin());
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles admin all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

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

-- Orders: customers create + read their own; admins manage all.
-- Guest COD checkout inserts with customer_id null are allowed in Phase 1;
-- tighten this once Supabase Auth is wired for checkout.
create policy "create orders" on public.orders for insert with check (customer_id is null or customer_id = auth.uid() or public.is_admin());
create policy "read own orders" on public.orders for select using (customer_id = auth.uid() or public.is_admin());
create policy "admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "create order items" on public.order_items for insert with check (true);
create policy "read order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin()))
);
