export interface Category { id: string; name: string; slug: string; parentId: string | null; image: string; visible: boolean; showOnHome: boolean; sortOrder: number; }
export interface Product { id: string; name: string; slug: string; categoryId: string; price: number; mrp: number; stock: number; sku: string; image: string; rating: number; ratingsCount: number; description: string; status: "live" | "draft"; deal: boolean; bestseller: boolean; }
export interface CartItem { productId: string; qty: number; }
export interface OrderItem { productId: string; name: string; price: number; qty: number; image: string; }
export interface Order { id: string; dbId?: string; customerId?: string | null; ownerEmail?: string | null; date: string; customer: string; mobile: string; address: string; city: string; pin: string; items: OrderItem[]; subtotal: number; delivery: number; discount: number; total: number; payment: string; status: "New" | "Packed" | "Shipped" | "Delivered" | "Cancelled"; }
export interface Banner { id: string; title: string; subtitle: string; image: string; live: boolean; }
export interface Coupon { id: string; code: string; percent: number; active: boolean; }
export interface Settings { storeName: string; supportEmail: string; supportPhone: string; freeDeliveryAbove: number; deliveryCharge: number; codEnabled: boolean; upiEnabled: boolean; }
export interface User { name: string; email: string; }
export interface StoreState {
  categories: Category[]; products: Product[]; cart: CartItem[]; wishlist: string[];
  orders: Order[]; banners: Banner[]; coupons: Coupon[]; settings: Settings; user: User | null;
}
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const discountPct = (p: Product) => Math.max(0, Math.round((1 - p.price / p.mrp) * 100));
