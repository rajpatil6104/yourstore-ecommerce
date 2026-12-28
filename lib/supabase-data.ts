import { getSupabase } from "./supabase";
import type { Banner, Category, Coupon, Order, Product, Settings, StoreState } from "./types";

/**
 * Phase 2 Supabase data layer.
 *
 * Reads: categories / products (+product_images) / banners / coupons / settings
 * are loaded from Supabase when env vars are configured. If Supabase is not
 * configured, errors, or the catalogue tables are still empty (seed.sql not
 * run yet), the caller keeps the demo seed so the site never breaks.
 *
 * Writes: admin/seller catalogue changes are attempted against Supabase
 * using the signed-in session. RLS accepts them only for profiles with
 * role admin/seller; anonymous/customer writes are rejected and reported
 * honestly (local-only). RLS policies are NOT weakened for this.
 *
 * Orders: COD checkout inserts into orders + order_items with
 * customer_id = the signed-in user's uid (guest checkout stays null, allowed
 * by the "create orders" policy). The order id UUID is generated client-side
 * so no SELECT-back is needed (guest rows are not readable under RLS, so a
 * returning representation would fail). Reads are scoped per user: customers
 * fetch only customer_id = their uid, admin/seller fetch all; RLS
 * ("read own orders": customer_id = auth.uid() or is_admin()) enforces the
 * same boundary in the database.
 */

export type DataSource = "supabase" | "demo-fallback" | "demo-local";

export interface CatalogueResult {
  source: DataSource;
  detail: string;
  categories?: Category[];
  products?: Product[];
  banners?: Banner[];
  coupons?: Coupon[];
  settings?: Settings;
}

const FALLBACK_IMAGE = "/images/hero.jpg";
const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const num = (v: unknown, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

export async function fetchCatalogue(): Promise<CatalogueResult> {
  const sb = getSupabase();
  if (!sb) return { source: "demo-local", detail: "Supabase env vars not set — demo/local mode." };
  try {
    const [cats, prods, imgs, banners, coupons, settings] = await Promise.all([
      sb.from("categories").select("*").order("sort_order", { ascending: true }),
      sb.from("products").select("*").order("created_at", { ascending: true }),
      sb.from("product_images").select("*").order("sort_order", { ascending: true }),
      sb.from("banners").select("*").order("sort_order", { ascending: true }),
      sb.from("coupons").select("*"),
      sb.from("settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    const firstError = [cats, prods, imgs, banners, coupons, settings].find((r) => r.error)?.error;
    if (firstError) throw new Error(firstError.message);

    const mappedSettings: Settings | undefined = settings.data ? {
      storeName: settings.data.store_name || "YourStore",
      supportEmail: settings.data.support_email || "support@yourstore.in",
      supportPhone: settings.data.support_phone || "+91 XXXXX XXXXX",
      freeDeliveryAbove: num(settings.data.free_delivery_above, 499),
      deliveryCharge: num(settings.data.delivery_charge, 49),
      codEnabled: settings.data.cod_enabled !== false,
      upiEnabled: settings.data.upi_enabled !== false,
    } : undefined;

    if (!cats.data?.length || !prods.data?.length) {
      return {
        source: "demo-fallback",
        detail: "Connected to Supabase, but the catalogue tables are empty — run supabase/seed.sql in the SQL Editor. Showing demo catalogue meanwhile.",
        settings: mappedSettings,
      };
    }

    const imageByProduct = new Map<string, string>();
    for (const im of imgs.data ?? []) if (!imageByProduct.has(im.product_id)) imageByProduct.set(im.product_id, im.image_url);

    return {
      source: "supabase",
      detail: `Catalogue loaded from Supabase (${cats.data.length} categories, ${prods.data.length} products).`,
      categories: cats.data.map((c): Category => ({
        id: c.id, name: c.name, slug: c.slug, parentId: c.parent_id ?? null,
        image: c.image_url || FALLBACK_IMAGE, visible: c.visible !== false,
        showOnHome: c.show_on_home !== false, sortOrder: num(c.sort_order),
      })),
      products: prods.data.map((p): Product => ({
        id: p.id, name: p.name, slug: p.slug, categoryId: p.category_id ?? "",
        price: num(p.price), mrp: num(p.mrp), stock: num(p.stock), sku: p.sku || "",
        image: imageByProduct.get(p.id) || FALLBACK_IMAGE,
        rating: num(p.rating), ratingsCount: num(p.ratings_count),
        description: p.description || "", status: p.status === "draft" ? "draft" : "live",
        deal: Boolean(p.is_deal), bestseller: Boolean(p.is_bestseller),
      })),
      banners: (banners.data ?? []).map((b): Banner => ({
        id: b.id, title: b.title, subtitle: b.subtitle || "", image: b.image_url || FALLBACK_IMAGE, live: Boolean(b.live),
      })),
      coupons: (coupons.data ?? []).map((c): Coupon => ({
        id: c.id, code: c.code, percent: num(c.percent), active: c.active !== false,
      })),
      settings: mappedSettings,
    };
  } catch (e) {
    return {
      source: "demo-fallback",
      detail: `Supabase read failed (${e instanceof Error ? e.message : "unknown error"}) — showing demo catalogue.`,
    };
  }
}

/** Insert a placed COD order into Supabase. Never throws. */
export async function insertOrderToSupabase(order: Order): Promise<{ ok: boolean; message: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: "Supabase not configured — order saved on this device only." };
  try {
    const orderUuid = crypto.randomUUID();
    const { error } = await sb.from("orders").insert({
      id: orderUuid,
      order_number: order.id,
      customer_id: order.customerId ?? null,
      customer_name: order.customer, mobile: order.mobile,
      address: order.address, city: order.city, pin: order.pin,
      subtotal: order.subtotal, delivery: order.delivery, discount: order.discount, total: order.total,
      payment_method: order.payment, payment_status: "cod", status: order.status,
    });
    if (error) return { ok: false, message: `Order saved on this device, but Supabase insert failed: ${error.message}` };
    const { error: itemsError } = await sb.from("order_items").insert(order.items.map((i) => ({
      order_id: orderUuid,
      product_id: isUuid(i.productId) ? i.productId : null,
      name: i.name, price: i.price, qty: i.qty, image_url: i.image,
    })));
    if (itemsError) return { ok: false, message: `Order saved in Supabase, but its items failed to save: ${itemsError.message}` };
    return { ok: true, message: "Order saved to Supabase database." };
  } catch (e) {
    return { ok: false, message: `Order saved on this device, but Supabase insert failed: ${e instanceof Error ? e.message : "network error"}` };
  }
}

async function categoryUuid(sb: NonNullable<ReturnType<typeof getSupabase>>, cat: Category | undefined): Promise<string | null> {
  if (!cat) return null;
  if (isUuid(cat.id)) return cat.id;
  const { data } = await sb.from("categories").select("id").eq("slug", cat.slug).maybeSingle();
  return data?.id ?? null;
}

const changed = <T,>(a: T | undefined, b: T) => JSON.stringify(a) !== JSON.stringify(b);

/**
 * Attempt to push admin/seller catalogue changes (diff between previous and
 * next state) to Supabase. Returns null when nothing catalogue-related
 * changed or Supabase is not configured. Never throws; RLS rejections are
 * reported so the UI can say the change is local-only until admin login.
 */
export async function syncCatalogueDiff(prev: StoreState, next: StoreState, auth?: { email: string; role: string } | null): Promise<{ ok: boolean; message: string } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const ops: PromiseLike<{ error: { message: string } | null }>[] = [];
  const labels: string[] = [];

  // Categories (keyed by slug; parents first so sub-category FKs resolve)
  const prevCats = new Map(prev.categories.map((c) => [c.slug, c]));
  const nextCats = new Map(next.categories.map((c) => [c.slug, c]));
  const catWrites = next.categories.filter((c) => changed(prevCats.get(c.slug), c))
    .sort((a, b) => Number(Boolean(a.parentId)) - Number(Boolean(b.parentId)));
  for (const c of catWrites) {
    labels.push(`category "${c.name}"`);
    ops.push((async () => {
      const parent = c.parentId ? next.categories.find((x) => x.id === c.parentId) : undefined;
      return sb.from("categories").upsert({
        ...(isUuid(c.id) ? { id: c.id } : {}),
        name: c.name, slug: c.slug, parent_id: await categoryUuid(sb, parent),
        image_url: c.image, visible: c.visible, show_on_home: c.showOnHome, sort_order: c.sortOrder,
      }, { onConflict: "slug" });
    })());
  }
  for (const c of prev.categories) if (!nextCats.has(c.slug)) {
    labels.push(`delete category "${c.name}"`);
    ops.push(sb.from("categories").delete().eq("slug", c.slug));
  }

  // Products (keyed by slug)
  const prevProds = new Map(prev.products.map((p) => [p.slug, p]));
  const nextProds = new Map(next.products.map((p) => [p.slug, p]));
  for (const p of next.products.filter((p) => changed(prevProds.get(p.slug), p))) {
    labels.push(`product "${p.name}"`);
    ops.push((async () => {
      const cat = next.categories.find((x) => x.id === p.categoryId);
      const res = await sb.from("products").upsert({
        ...(isUuid(p.id) ? { id: p.id } : {}),
        name: p.name, slug: p.slug, category_id: await categoryUuid(sb, cat),
        price: p.price, mrp: p.mrp, stock: p.stock, sku: p.sku || null,
        description: p.description, rating: p.rating, ratings_count: p.ratingsCount,
        status: p.status, is_deal: p.deal, is_bestseller: p.bestseller,
        updated_at: new Date().toISOString(),
      }, { onConflict: "slug" });
      return res;
    })());
  }
  for (const p of prev.products) if (!nextProds.has(p.slug)) {
    labels.push(`delete product "${p.name}"`);
    ops.push(sb.from("products").delete().eq("slug", p.slug));
  }

  // Banners (no unique key in schema: update by id when it is a DB row, else insert)
  const prevBanners = new Map(prev.banners.map((b) => [b.id, b]));
  const nextBanners = new Map(next.banners.map((b) => [b.id, b]));
  next.banners.filter((b) => changed(prevBanners.get(b.id), b)).forEach((b, i) => {
    labels.push(`banner "${b.title}"`);
    const row = { title: b.title, subtitle: b.subtitle, image_url: b.image, live: b.live, sort_order: i + 1 };
    ops.push(isUuid(b.id) ? sb.from("banners").update(row).eq("id", b.id) : sb.from("banners").insert(row));
  });
  for (const b of prev.banners) if (!nextBanners.has(b.id)) {
    labels.push(`delete banner "${b.title}"`);
    ops.push(isUuid(b.id) ? sb.from("banners").delete().eq("id", b.id) : sb.from("banners").delete().eq("title", b.title));
  }

  // Coupons (keyed by code)
  const prevCoupons = new Map(prev.coupons.map((c) => [c.code, c]));
  const nextCoupons = new Map(next.coupons.map((c) => [c.code, c]));
  for (const c of next.coupons.filter((c) => changed(prevCoupons.get(c.code), c))) {
    labels.push(`coupon "${c.code}"`);
    ops.push(sb.from("coupons").upsert({ code: c.code, percent: c.percent, active: c.active }, { onConflict: "code" }));
  }
  for (const c of prev.coupons) if (!nextCoupons.has(c.code)) {
    labels.push(`delete coupon "${c.code}"`);
    ops.push(sb.from("coupons").delete().eq("code", c.code));
  }

  // Settings (single row id=1)
  if (changed(prev.settings, next.settings)) {
    labels.push("store settings");
    ops.push(sb.from("settings").update({
      store_name: next.settings.storeName, support_email: next.settings.supportEmail,
      support_phone: next.settings.supportPhone, free_delivery_above: next.settings.freeDeliveryAbove,
      delivery_charge: next.settings.deliveryCharge, cod_enabled: next.settings.codEnabled,
      upi_enabled: next.settings.upiEnabled,
    }).eq("id", 1));
  }

  if (!ops.length) return null;
  try {
    const results = await Promise.all(ops);
    const failed = results.map((r, i) => ({ r, label: labels[i] })).filter(({ r }) => r.error);
    if (!failed.length) return { ok: true, message: `Saved to Supabase: ${labels.join(", ")}.` };
    const first = failed[0];
    const why = !auth
      ? "You are not signed in — sign in with an admin account at /login, then make the change again."
      : auth.role === "admin" || auth.role === "seller"
        ? `You are signed in as ${auth.email} (${auth.role}), so this is unexpected — check the profiles role / RLS policies in Supabase.`
        : `You are signed in as ${auth.email} with role "${auth.role}" — catalogue writes need an admin/seller role. Ask the store owner to promote this account (supabase/make-admin.sql).`;
    return {
      ok: false,
      message: `Change saved on this device only — Supabase rejected ${first.label} (${first.r.error!.message}). ${why}`,
    };
  } catch (e) {
    return { ok: false, message: `Change saved on this device only — Supabase write failed (${e instanceof Error ? e.message : "network error"}).` };
  }
}

const ORDER_STATUSES: Order["status"][] = ["New", "Packed", "Shipped", "Delivered", "Cancelled"];

/**
 * Fetch orders from Supabase, scoped to the signed-in user.
 * scope "own" filters customer_id = uid (customers see only their orders);
 * scope "all" is for admin/seller. RLS enforces the same boundary, the
 * explicit filter is belt-and-braces. Never throws.
 */
export async function fetchOrders(scope: "own" | "all", uid: string): Promise<{ orders: Order[]; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { orders: [], error: "Supabase is not configured." };
  try {
    let q = sb.from("orders").select("*").order("created_at", { ascending: false });
    if (scope === "own") q = q.eq("customer_id", uid);
    const { data: rows, error } = await q;
    if (error) return { orders: [], error: error.message };
    if (!rows?.length) return { orders: [] };
    const { data: items, error: itemsError } = await sb.from("order_items")
      .select("*").in("order_id", rows.map((r) => r.id));
    if (itemsError) return { orders: [], error: itemsError.message };
    const itemsByOrder = new Map<string, Order["items"]>();
    for (const i of items ?? []) {
      const list = itemsByOrder.get(i.order_id) ?? [];
      list.push({ productId: i.product_id ?? "", name: i.name, price: num(i.price), qty: num(i.qty, 1), image: i.image_url || FALLBACK_IMAGE });
      itemsByOrder.set(i.order_id, list);
    }
    return {
      orders: rows.map((r): Order => ({
        id: r.order_number, dbId: r.id, customerId: r.customer_id ?? null,
        date: String(r.created_at ?? "").slice(0, 10),
        customer: r.customer_name, mobile: r.mobile, address: r.address, city: r.city, pin: r.pin,
        items: itemsByOrder.get(r.id) ?? [],
        subtotal: num(r.subtotal), delivery: num(r.delivery), discount: num(r.discount), total: num(r.total),
        payment: r.payment_method,
        status: ORDER_STATUSES.includes(r.status) ? r.status : "New",
      })),
    };
  } catch (e) {
    return { orders: [], error: e instanceof Error ? e.message : "network error" };
  }
}

/** Admin/seller order-status update. RLS allows only admin/seller. Never throws. */
export async function updateOrderStatus(order: Order, status: Order["status"]): Promise<{ ok: boolean; message: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: "Supabase is not configured — status changed on this device only." };
  try {
    const q = sb.from("orders").update({ status });
    const { error } = order.dbId ? await q.eq("id", order.dbId) : await q.eq("order_number", order.id);
    if (error) return { ok: false, message: `Supabase rejected the status change for order ${order.id}: ${error.message}` };
    return { ok: true, message: `Saved to Supabase: order ${order.id} is now "${status}".` };
  } catch (e) {
    return { ok: false, message: `Status change failed (${e instanceof Error ? e.message : "network error"}).` };
  }
}
