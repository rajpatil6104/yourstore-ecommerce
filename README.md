# YourStore — Single-Seller E-Commerce (Phase 2: Supabase wiring)

Professional Amazon/Flipkart-style store for a real business, built from the Figma
**Theme A — Trust Commerce** design. Brand name "YourStore" is a placeholder —
final name/logo are not decided yet. All products, prices and reviews are **demo**
(labelled as such) until the real catalogue is added.

## Stack
- **Next.js 15 (App Router) + TypeScript + Tailwind CSS**
- **Supabase connected (Phase 2)**: project `YourStore`
  (ref `atzeztjcjdoabpqcfzml`, https://atzeztjcjdoabpqcfzml.supabase.co,
  ap-south-1 Mumbai). `supabase/schema.sql` has been run successfully.
  When env vars are set, the catalogue (categories, products, banners,
  coupons, settings) loads from Supabase via `lib/supabase-data.ts`; if the
  DB catalogue is still empty or unreachable, the site honestly falls back
  to the demo seed and the admin/seller header badge says
  "Demo fallback" (it says "Supabase catalogue" once real rows load).
  Cart/wishlist/login stay on-device (localStorage) for now. COD checkout
  also inserts the order + items into Supabase (guest, `customer_id` null)
  and reports the result on the order-success page. Admin/seller catalogue
  edits are attempted against Supabase but RLS rejects them until admin
  login is connected — the UI then says the change is local-only.
  The site still runs fully **without** Supabase keys in demo/local mode.
- Payments: **Cash on Delivery works now**. UPI/card/net-banking are shown at
  checkout with a clear "gateway to be connected in Phase 2" state — no fake
  online payment is ever simulated.

## What was built
**Customer**: Home (hero, shop-by-category, Today's Deals, Bestsellers, trust
strip, footer), `/category/[slug]` listing (price/rating/offers filters + sort),
`/search`, `/product/[slug]` (gallery, MRP/discount, PIN-code delivery check,
quantity, Add to Cart, Buy Now, reviews), `/cart` (quantity, remove, save for
later, coupon — try `WELCOME10`), `/checkout` (address validation,
UPI/card/net-banking/COD, place order), `/order-success`, `/login` (demo auth),
`/account` (orders, wishlist, addresses, coupons, settings). Mobile bottom nav.

**Admin** (`/admin`): overview stats + chart, **Categories — create / edit /
hide / reorder categories and sub-categories** (created categories appear
immediately in the customer menu, homepage and listing pages), products CRUD,
orders with status updates, customers, banners/offers, coupons, settings
(store name, delivery charge, free-delivery threshold, COD/UPI toggles).

**Seller** (`/seller`): overview, products, add product (category select from
admin categories), orders, inventory with low-stock alerts and restock.
Seller and admin share the same data store.

India features: ₹ pricing, COD, PIN-code check, free delivery above ₹499
(configurable), easy-returns copy. Fully responsive: desktop / tablet / mobile.

## Run locally
Requires Node.js 18+ (https://nodejs.org).

### Windows (PowerShell)
```powershell
cd yourstore-ecommerce
npm install
npm run dev
```
Then open http://localhost:3000

Production build:
```powershell
npm run build
npm run start
```

### macOS / Linux
```bash
cd yourstore-ecommerce
npm install
npm run dev   # http://localhost:3000
```

Demo data is saved in your browser (localStorage). To reset it:
Account → Settings → "Reset demo data on this device".

## Supabase setup
Project already created: **YourStore** — ref `atzeztjcjdoabpqcfzml`,
URL https://atzeztjcjdoabpqcfzml.supabase.co (ap-south-1 Mumbai).
`supabase/schema.sql` has already been run ("Success. No rows returned").

### Remaining one-time step for Raj: seed the demo catalogue
The catalogue tables are still empty, so the site currently shows the demo
fallback. To load the demo catalogue into Supabase:
1. Supabase Dashboard → **SQL Editor** → New query.
2. Paste the whole of `supabase/seed.sql` and click **Run**.
   (12 categories incl. sub-categories, 12 demo products + images,
   2 banners, 2 coupons. Safe to run more than once — inserts are
   idempotent and will not overwrite dashboard edits.)
3. Refresh the website — the admin header badge should switch to
   "● Supabase catalogue".

### Env vars (your PC)
Create `.env.local` in the project root (gitignored, never commit it):
```
NEXT_PUBLIC_SUPABASE_URL=https://atzeztjcjdoabpqcfzml.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_your-publishable-key-from-supabase-settings-api-keys
```
Copy the publishable key from Supabase Dashboard → Settings → API Keys. It is public by design (RLS protects the data), but keep it out of git history anyway.
Restart `npm run dev` after creating the file.

### Next: admin login for catalogue writes
Catalogue writes are admin-only under RLS, and login is still demo, so
admin/seller edits currently stay local-only (the UI says so). To unlock:
1. Supabase Dashboard → Authentication → Users → create your admin user.
2. SQL Editor: `update public.profiles set role = 'admin' where email = 'you@example.com';`
   (create the profile row first if the trigger has not — see schema notes)
3. Wire Supabase Auth into `/login` (next development step), then admin
   edits will save to Supabase for real.

> Never put the Supabase **service-role** key in frontend env vars.

## Demo / placeholder — replace before launch
- Brand name "YourStore", logo, support email/phone
- 12 demo products, prices, ratings, reviews, customers, sales charts
- Product photos are stock demo images in `public/images/`
- Demo login (localStorage) — real auth comes with Supabase
- Order IDs, delivery promise ("Tomorrow") and PIN check are demo logic

## Phase 2 status / remaining
Done: Supabase project + schema, catalogue reads with demo fallback,
COD order inserts, admin-write attempts with honest local-only reporting,
demo seed.sql (Raj to run once in SQL Editor).
Remaining:
1. Razorpay integration (UPI/cards/net-banking) + payment verification webhook
2. Supabase Auth (customer/admin roles) + Storage image uploads
3. Real catalogue, brand name, logo, policies (returns/privacy/terms), GST invoicing
4. Deployment (Vercel) + custom domain + analytics/Search Console
5. Order emails/WhatsApp notifications, shipment tracking integration

## Project structure
```
app/            Routes (customer, admin, seller)
components/     Header/footer/product card, dashboard shell, managers
lib/            Types, demo seed, data layer (store), Supabase client
public/images/  Demo product photos
supabase/       schema.sql + seed.sql (demo catalogue, idempotent)
screenshots/    Verification screenshots (1440 / 834 / 390)
```
