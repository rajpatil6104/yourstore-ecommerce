import type { StoreState } from "./types";
// DEMO seed data — replace with the real catalogue. Prices/products are demo only.
const cat = (id: string, name: string, slug: string, image: string, sortOrder: number, parentId: string | null = null) =>
  ({ id, name, slug, image, sortOrder, parentId, visible: true, showOnHome: parentId === null });
export const seedState: StoreState = {
  categories: [
    cat("c-mobiles", "Mobiles", "mobiles", "/images/smartphone.jpg", 1),
    cat("c-electronics", "Electronics", "electronics", "/images/headphones.jpg", 2),
    cat("c-fashion", "Fashion", "fashion", "/images/tshirt.jpg", 3),
    cat("c-home", "Home & Kitchen", "home-kitchen", "/images/mixer.jpg", 4),
    cat("c-grocery", "Grocery", "grocery", "/images/hero.jpg", 5),
    cat("c-beauty", "Beauty", "beauty", "/images/skincare.jpg", 6),
    cat("c-sports", "Sports", "sports", "/images/shoes.jpg", 7),
    cat("c-appliances", "Appliances", "appliances", "/images/mixer.jpg", 8),
    cat("c-audio", "Audio", "audio", "/images/headphones.jpg", 1, "c-electronics"),
    cat("c-wearables", "Wearables", "wearables", "/images/smartwatch.jpg", 2, "c-electronics"),
    cat("c-smartphones", "Smartphones", "smartphones", "/images/smartphone.jpg", 1, "c-mobiles"),
    cat("c-accessories", "Accessories", "accessories", "/images/backpack.jpg", 2, "c-mobiles"),
  ],
  products: [
    { id: "p1", name: "Demo Wireless Headphones", slug: "demo-wireless-headphones", categoryId: "c-audio", price: 1999, mrp: 2999, stock: 84, sku: "YS-HDP-001", image: "/images/headphones.jpg", rating: 4.5, ratingsCount: 2348, description: "40-hour battery life with fast charging. Bluetooth 5.3, clear call quality, comfortable over-ear design. 1-year warranty (demo details).", status: "live", deal: true, bestseller: true },
    { id: "p2", name: "Demo Smartphone 128 GB", slug: "demo-smartphone-128-gb", categoryId: "c-smartphones", price: 14999, mrp: 19999, stock: 42, sku: "YS-MOB-002", image: "/images/smartphone.jpg", rating: 4.4, ratingsCount: 5120, description: "128 GB storage, bright display, all-day battery and a capable camera (demo details).", status: "live", deal: true, bestseller: true },
    { id: "p3", name: "Demo Running Shoes", slug: "demo-running-shoes", categoryId: "c-sports", price: 1499, mrp: 2499, stock: 0, sku: "YS-SHO-003", image: "/images/shoes.jpg", rating: 4.3, ratingsCount: 987, description: "Lightweight breathable running shoes with cushioned sole (demo details).", status: "live", deal: true, bestseller: false },
    { id: "p4", name: "Demo Smart Watch", slug: "demo-smart-watch", categoryId: "c-wearables", price: 2499, mrp: 4999, stock: 12, sku: "YS-WCH-004", image: "/images/smartwatch.jpg", rating: 4.6, ratingsCount: 3310, description: "AMOLED display, SpO2 and heart-rate tracking, Bluetooth calling (demo details).", status: "live", deal: true, bestseller: true },
    { id: "p5", name: "Demo Cotton T-Shirt", slug: "demo-cotton-t-shirt", categoryId: "c-fashion", price: 499, mrp: 999, stock: 210, sku: "YS-TSH-005", image: "/images/tshirt.jpg", rating: 4.2, ratingsCount: 654, description: "Soft breathable cotton, regular fit, machine washable (demo details).", status: "live", deal: false, bestseller: true },
    { id: "p6", name: "Demo Mixer Grinder", slug: "demo-mixer-grinder", categoryId: "c-home", price: 2899, mrp: 4299, stock: 37, sku: "YS-MIX-006", image: "/images/mixer.jpg", rating: 4.5, ratingsCount: 1420, description: "Powerful motor, stainless jars for chutney, masala and smoothies (demo details).", status: "live", deal: false, bestseller: true },
    { id: "p7", name: "Demo Backpack", slug: "demo-backpack", categoryId: "c-accessories", price: 899, mrp: 1799, stock: 65, sku: "YS-BAG-007", image: "/images/backpack.jpg", rating: 4.4, ratingsCount: 432, description: "Water-resistant backpack with padded laptop sleeve (demo details).", status: "live", deal: false, bestseller: true },
    { id: "p8", name: "Demo Skincare Kit", slug: "demo-skincare-kit", categoryId: "c-beauty", price: 699, mrp: 1199, stock: 98, sku: "YS-SKN-008", image: "/images/skincare.jpg", rating: 4.3, ratingsCount: 765, description: "Cleanser, moisturiser and serum combo for daily care (demo details).", status: "live", deal: false, bestseller: true },
    { id: "p9", name: "Demo Bluetooth Speaker", slug: "demo-bluetooth-speaker", categoryId: "c-audio", price: 1299, mrp: 2199, stock: 54, sku: "YS-SPK-009", image: "/images/headphones.jpg", rating: 4.1, ratingsCount: 320, description: "Portable speaker with deep bass (demo details).", status: "live", deal: true, bestseller: false },
    { id: "p10", name: "Demo Fitness Band", slug: "demo-fitness-band", categoryId: "c-wearables", price: 999, mrp: 1999, stock: 8, sku: "YS-BND-010", image: "/images/smartwatch.jpg", rating: 4.0, ratingsCount: 210, description: "Step, sleep and heart-rate tracking (demo details).", status: "live", deal: false, bestseller: false },
    { id: "p11", name: "Demo Casual Sneakers", slug: "demo-casual-sneakers", categoryId: "c-sports", price: 1199, mrp: 1999, stock: 44, sku: "YS-SNK-011", image: "/images/shoes.jpg", rating: 4.2, ratingsCount: 540, description: "Everyday casual sneakers (demo details).", status: "live", deal: false, bestseller: false },
    { id: "p12", name: "Demo Daily Grocery Combo", slug: "demo-daily-grocery-combo", categoryId: "c-grocery", price: 799, mrp: 1099, stock: 150, sku: "YS-GRO-012", image: "/images/hero.jpg", rating: 4.4, ratingsCount: 890, description: "Monthly essentials combo pack (demo details).", status: "live", deal: true, bestseller: false },
  ],
  cart: [], wishlist: [],
  orders: [
    { id: "YS10234", date: "2026-12-20", customer: "Demo Customer", mobile: "98XXXXXX01", address: "Demo address", city: "Pune", pin: "411001", items: [{ productId: "p1", name: "Demo Wireless Headphones", price: 1999, qty: 1, image: "/images/headphones.jpg" }], subtotal: 1999, delivery: 0, discount: 0, total: 1999, payment: "UPI", status: "Delivered" },
    { id: "YS10241", date: "2026-12-27", customer: "Demo Customer", mobile: "98XXXXXX01", address: "Demo address", city: "Pune", pin: "411001", items: [{ productId: "p4", name: "Demo Smart Watch", price: 2499, qty: 1, image: "/images/smartwatch.jpg" }], subtotal: 2499, delivery: 0, discount: 0, total: 2499, payment: "UPI", status: "Shipped" },
  ],
  banners: [
    { id: "b1", title: "Big Savings Days", subtitle: "Up to 60% off on electronics, fashion, home & more", image: "/images/hero.jpg", live: true },
    { id: "b2", title: "Electronics Fest", subtitle: "Headphones, wearables and more", image: "/images/headphones.jpg", live: true },
  ],
  coupons: [
    { id: "cp1", code: "WELCOME10", percent: 10, active: true },
    { id: "cp2", code: "SAVE5", percent: 5, active: true },
  ],
  settings: { storeName: "YourStore", supportEmail: "support@yourstore.in", supportPhone: "+91 XXXXX XXXXX", freeDeliveryAbove: 499, deliveryCharge: 49, codEnabled: true, upiEnabled: true },
  user: null,
};
/** Seed demo order ids — purged from localStorage when Supabase is configured
 * so demo orders never appear in a real account or the admin panel. */
export const SEED_ORDER_IDS = seedState.orders.map((o) => o.id);
export const demoCustomers = [
  { name: "Demo Customer A", mobile: "98XXXXXX01", orders: 12, spent: 14280, last: "27 Dec 2026" },
  { name: "Demo Customer B", mobile: "98XXXXXX02", orders: 5, spent: 6450, last: "26 Dec 2026" },
  { name: "Demo Customer C", mobile: "98XXXXXX03", orders: 2, spent: 1998, last: "24 Dec 2026" },
];
