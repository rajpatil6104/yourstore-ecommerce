# YourStore — Single-Seller E-Commerce (Phase 4: per-user orders)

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
  Cart/wishlist stay on-device (localStorage). Login is real Supabase
  Auth (email + password, register + sign in); /admin and /seller require
  a signed-in admin/seller role when Supabase is configured (demo mode
  without env vars stays open and labelled). COD checkout
  inserts the order + items into Supabase with `customer_id` = the
  signed-in user's uid (guest checkout stays null) and reports the result
  on the order-success page.
- **Orders are per-user (Phase 4)**: My Account loads orders from Supabase
  filtered to the signed-in account (`customer_id` = uid; RLS enforces
  the same), so each account sees only its own orders — demo/seed orders
  never appear in a real account or in Admin/Seller, which load all
  database orders (status changes save to Supabase). Database orders are
  never stored in localStorage, so switching accounts in one browser
  cannot leak the previous account's orders. Orders placed on a device
  keep an owner-stamped on-device copy (shown only to that account) in
  case the database insert failed. Pre-existing on-device orders from
  before this fix have no owner stamp: they are kept on the device but
  hidden in Supabase mode (visible only in demo mode). Guest orders are
  not attached to any account — sign in before checkout to track an
  order in My Orders. Cart/wishlist are still per-device, not per-account
  (known limitation). Admin/seller catalogue
  edits save to Supabase when signed in as admin/seller; otherwise RLS
  rejects them and the UI says the change is local-only (and why).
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
UPI/card/net-banking/COD, place order), `/order-success`, `/login` (Supabase Auth; demo only without env vars),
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

### Demo catalogue seed — done
`supabase/seed.sql` was run on 2026-12-28 and verified
(categories 12, products 12, product_images 12, banners 2, coupons 2).
It is idempotent if ever needed again.

### Env vars (your PC)
Create `.env.local` in the project root (gitignored, never commit it):
```
NEXT_PUBLIC_SUPABASE_URL=https://atzeztjcjdoabpqcfzml.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_your-publishable-key-from-supabase-settings-api-keys
```
Copy the publishable key from Supabase Dashboard → Settings → API Keys. It is public by design (RLS protects the data), but keep it out of git history anyway.
Restart `npm run dev` after creating the file.

### Admin login setup (one-time, in this order)
Login code is wired; these dashboard steps create your admin account.
Catalogue writes are admin-only under RLS, so until this is done the
Admin Panel shows a sign-in screen and edits stay local-only.
1. Supabase Dashboard → **SQL Editor** → paste all of
   `supabase/auth-hardening.sql` → **Run**. (Security fix: stops any
   signed-in user promoting themselves to admin. Idempotent.)
2. Dashboard → **Authentication → Users → Add user** → your email +
   password, tick **Auto Confirm User** → create.
3. Open `supabase/make-admin.sql`, replace `YOUR-EMAIL@example.com`
   with that email (both places), paste into SQL Editor → **Run**.
   The final SELECT should show your email with role `admin`.
4. Open the website → `/login` → sign in. You land in the Admin Panel;
   category/product edits now save to Supabase ("Saved to Supabase: …").
Customers can register at `/login` too — they get role `customer`
automatically and cannot open /admin or /seller.

> Never put the Supabase **service-role** key in frontend env vars.

## Demo / placeholder — replace before launch
- Brand name "YourStore", logo, support email/phone
- 12 demo products, prices, ratings, reviews (demo customers/orders/charts appear only in demo mode without Supabase env vars)
- Product photos are stock demo images in `public/images/`
- Order IDs, delivery promise ("Tomorrow") and PIN check are demo logic

## Phase 2 status / remaining
Done: Supabase project + schema + seed (verified 12/12), catalogue reads
with demo fallback, COD order inserts, Supabase Auth login/register with
admin/seller gating, profiles RLS hardening SQL + make-admin template
(Raj to run once — see "Admin login setup" above), GitHub repo
rajpatil6104/yourstore-ecommerce.
Remaining:
1. Razorpay integration (UPI/cards/net-banking) + payment verification webhook
2. Supabase Storage image uploads (admin product photos)
3. Real catalogue, brand name, logo, policies (returns/privacy/terms), GST invoicing
4. Deployment (Vercel) + custom domain + analytics/Search Console
5. Order emails/WhatsApp notifications, shipment tracking integration

## Project structure
```
app/            Routes (customer, admin, seller)
components/     Header/footer/product card, dashboard shell, managers
lib/            Types, demo seed, data layer (store), Supabase client
public/images/  Demo product photos
supabase/       schema.sql, seed.sql, auth-hardening.sql, make-admin.sql
screenshots/    Verification screenshots (1440 / 834 / 390)
```
