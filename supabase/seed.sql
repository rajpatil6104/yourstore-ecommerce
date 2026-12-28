-- YourStore e-commerce — DEMO catalogue seed (Phase 2)
-- Run AFTER supabase/schema.sql, in Supabase Dashboard -> SQL Editor.
-- Safe to run more than once: every insert is idempotent
-- (on conflict do nothing / where not exists), so re-running will not
-- duplicate rows or overwrite edits you made in the dashboard.
-- All products/prices are DEMO data (labelled "Demo ...") until the real
-- catalogue replaces them. Image paths point at the website's own
-- public/images/ files, so they keep working on the deployed site.

-- 1) Top-level categories
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Mobiles', 'mobiles', null, '/images/smartphone.jpg', true, true, 1)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Electronics', 'electronics', null, '/images/headphones.jpg', true, true, 2)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Fashion', 'fashion', null, '/images/tshirt.jpg', true, true, 3)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Home & Kitchen', 'home-kitchen', null, '/images/mixer.jpg', true, true, 4)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Grocery', 'grocery', null, '/images/hero.jpg', true, true, 5)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Beauty', 'beauty', null, '/images/skincare.jpg', true, true, 6)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Sports', 'sports', null, '/images/shoes.jpg', true, true, 7)
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
values ('Appliances', 'appliances', null, '/images/mixer.jpg', true, true, 8)
on conflict (slug) do nothing;

-- 2) Sub-categories (parent resolved by slug)
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
select 'Audio', 'audio', p.id, '/images/headphones.jpg', true, false, 1
from public.categories p where p.slug = 'electronics'
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
select 'Wearables', 'wearables', p.id, '/images/smartwatch.jpg', true, false, 2
from public.categories p where p.slug = 'electronics'
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
select 'Smartphones', 'smartphones', p.id, '/images/smartphone.jpg', true, false, 1
from public.categories p where p.slug = 'mobiles'
on conflict (slug) do nothing;
insert into public.categories (name, slug, parent_id, image_url, visible, show_on_home, sort_order)
select 'Accessories', 'accessories', p.id, '/images/backpack.jpg', true, false, 2
from public.categories p where p.slug = 'mobiles'
on conflict (slug) do nothing;

-- 3) Demo products (category resolved by slug)
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Wireless Headphones', 'demo-wireless-headphones', c.id, 1999, 2999, 84, 'YS-HDP-001', '40-hour battery life with fast charging. Bluetooth 5.3, clear call quality, comfortable over-ear design. 1-year warranty (demo details).', 4.5, 2348, 'live', true, true
from public.categories c where c.slug = 'audio'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Smartphone 128 GB', 'demo-smartphone-128-gb', c.id, 14999, 19999, 42, 'YS-MOB-002', '128 GB storage, bright display, all-day battery and a capable camera (demo details).', 4.4, 5120, 'live', true, true
from public.categories c where c.slug = 'smartphones'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Running Shoes', 'demo-running-shoes', c.id, 1499, 2499, 0, 'YS-SHO-003', 'Lightweight breathable running shoes with cushioned sole (demo details).', 4.3, 987, 'live', true, false
from public.categories c where c.slug = 'sports'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Smart Watch', 'demo-smart-watch', c.id, 2499, 4999, 12, 'YS-WCH-004', 'AMOLED display, SpO2 and heart-rate tracking, Bluetooth calling (demo details).', 4.6, 3310, 'live', true, true
from public.categories c where c.slug = 'wearables'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Cotton T-Shirt', 'demo-cotton-t-shirt', c.id, 499, 999, 210, 'YS-TSH-005', 'Soft breathable cotton, regular fit, machine washable (demo details).', 4.2, 654, 'live', false, true
from public.categories c where c.slug = 'fashion'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Mixer Grinder', 'demo-mixer-grinder', c.id, 2899, 4299, 37, 'YS-MIX-006', 'Powerful motor, stainless jars for chutney, masala and smoothies (demo details).', 4.5, 1420, 'live', false, true
from public.categories c where c.slug = 'home-kitchen'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Backpack', 'demo-backpack', c.id, 899, 1799, 65, 'YS-BAG-007', 'Water-resistant backpack with padded laptop sleeve (demo details).', 4.4, 432, 'live', false, true
from public.categories c where c.slug = 'accessories'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Skincare Kit', 'demo-skincare-kit', c.id, 699, 1199, 98, 'YS-SKN-008', 'Cleanser, moisturiser and serum combo for daily care (demo details).', 4.3, 765, 'live', false, true
from public.categories c where c.slug = 'beauty'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Bluetooth Speaker', 'demo-bluetooth-speaker', c.id, 1299, 2199, 54, 'YS-SPK-009', 'Portable speaker with deep bass (demo details).', 4.1, 320, 'live', true, false
from public.categories c where c.slug = 'audio'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Fitness Band', 'demo-fitness-band', c.id, 999, 1999, 8, 'YS-BND-010', 'Step, sleep and heart-rate tracking (demo details).', 4, 210, 'live', false, false
from public.categories c where c.slug = 'wearables'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Casual Sneakers', 'demo-casual-sneakers', c.id, 1199, 1999, 44, 'YS-SNK-011', 'Everyday casual sneakers (demo details).', 4.2, 540, 'live', false, false
from public.categories c where c.slug = 'sports'
on conflict (slug) do nothing;
insert into public.products (name, slug, category_id, price, mrp, stock, sku, description, rating, ratings_count, status, is_deal, is_bestseller)
select 'Demo Daily Grocery Combo', 'demo-daily-grocery-combo', c.id, 799, 1099, 150, 'YS-GRO-012', 'Monthly essentials combo pack (demo details).', 4.4, 890, 'live', true, false
from public.categories c where c.slug = 'grocery'
on conflict (slug) do nothing;

-- 4) Product images (one per demo product)
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/headphones.jpg', 0 from public.products pr
where pr.slug = 'demo-wireless-headphones'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/headphones.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/smartphone.jpg', 0 from public.products pr
where pr.slug = 'demo-smartphone-128-gb'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/smartphone.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/shoes.jpg', 0 from public.products pr
where pr.slug = 'demo-running-shoes'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/shoes.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/smartwatch.jpg', 0 from public.products pr
where pr.slug = 'demo-smart-watch'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/smartwatch.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/tshirt.jpg', 0 from public.products pr
where pr.slug = 'demo-cotton-t-shirt'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/tshirt.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/mixer.jpg', 0 from public.products pr
where pr.slug = 'demo-mixer-grinder'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/mixer.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/backpack.jpg', 0 from public.products pr
where pr.slug = 'demo-backpack'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/backpack.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/skincare.jpg', 0 from public.products pr
where pr.slug = 'demo-skincare-kit'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/skincare.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/headphones.jpg', 0 from public.products pr
where pr.slug = 'demo-bluetooth-speaker'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/headphones.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/smartwatch.jpg', 0 from public.products pr
where pr.slug = 'demo-fitness-band'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/smartwatch.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/shoes.jpg', 0 from public.products pr
where pr.slug = 'demo-casual-sneakers'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/shoes.jpg');
insert into public.product_images (product_id, image_url, sort_order)
select pr.id, '/images/hero.jpg', 0 from public.products pr
where pr.slug = 'demo-daily-grocery-combo'
  and not exists (select 1 from public.product_images pi where pi.product_id = pr.id and pi.image_url = '/images/hero.jpg');

-- 5) Banners
insert into public.banners (title, subtitle, image_url, live, sort_order)
select 'Big Savings Days', 'Up to 60% off on electronics, fashion, home & more', '/images/hero.jpg', true, 1
where not exists (select 1 from public.banners where title = 'Big Savings Days');
insert into public.banners (title, subtitle, image_url, live, sort_order)
select 'Electronics Fest', 'Headphones, wearables and more', '/images/headphones.jpg', true, 2
where not exists (select 1 from public.banners where title = 'Electronics Fest');

-- 6) Coupons
insert into public.coupons (code, percent, active)
values ('WELCOME10', 10, true)
on conflict (code) do nothing;
insert into public.coupons (code, percent, active)
values ('SAVE5', 5, true)
on conflict (code) do nothing;

-- 7) Settings (single row; existing row is left untouched)
insert into public.settings (id, store_name, free_delivery_above, delivery_charge, cod_enabled, upi_enabled)
values (1, 'YourStore', 499, 49, true, true)
on conflict (id) do nothing;

-- Verify (optional): counts should be categories=12, products=12,
-- product_images=12, banners=2, coupons=2.
-- select (select count(*) from public.categories) as categories,
--        (select count(*) from public.products) as products,
--        (select count(*) from public.product_images) as product_images,
--        (select count(*) from public.banners) as banners,
--        (select count(*) from public.coupons) as coupons;
