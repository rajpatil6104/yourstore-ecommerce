"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore, cartCount, addToCart } from "@/lib/store";
import { inr, discountPct, type Product } from "@/lib/types";

export function toast(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("yourstore-toast", { detail: message }));
}
export function Toast() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onToast = (e: Event) => { setMsg((e as CustomEvent<string>).detail); clearTimeout(timer); timer = setTimeout(() => setMsg(""), 2600); };
    window.addEventListener("yourstore-toast", onToast);
    return () => { window.removeEventListener("yourstore-toast", onToast); clearTimeout(timer); };
  }, []);
  if (!msg) return null;
  return <div role="status" aria-live="polite" className="fixed bottom-20 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-lg md:bottom-8">{msg}</div>;
}
export function Header() {
  const { state } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const cats = state.categories.filter((c) => c.visible && !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <header className="sticky top-0 z-40 shadow">
      <div className="bg-header text-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 md:gap-6 md:px-10">
          <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="shrink-0 rounded-lg px-2 py-2 text-2xl leading-none md:hidden">{menuOpen ? "✕" : "☰"}</button>
          <Link href="/" aria-label="YourStore home" className="shrink-0 text-xl font-extrabold md:text-2xl">{state.settings.storeName}<span className="text-accent text-sm">.in</span></Link>
          <form className="flex flex-1 overflow-hidden rounded-lg bg-white" onSubmit={(e) => { e.preventDefault(); router.push(`/search?q=${encodeURIComponent(q)}`); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="min-w-0 flex-1 px-3 py-2.5 text-sm text-ink" />
            <button aria-label="Search" className="bg-accent px-4 font-bold text-ink">⌕</button>
          </form>
          <Link href={state.user ? "/account" : "/login"} className="hidden shrink-0 text-sm md:block">
            <span className="block text-xs text-blue-200">{state.user ? `Hello, ${state.user.name}` : "Hello, Sign in"}</span>
            <span className="font-semibold">Account &amp; Orders</span>
          </Link>
          <Link href="/account?tab=wishlist" className="hidden shrink-0 font-medium md:block">♡ Wishlist</Link>
          <Link href="/cart" className="shrink-0 font-bold">🛒 <span className="hidden sm:inline">Cart</span> ({cartCount(state)})</Link>
        </div>
      </div>
      <nav className="bg-white">
        <div className="no-scrollbar mx-auto flex max-w-[1440px] gap-2 overflow-x-auto px-4 py-2 md:px-10">
          <Link href="/search?q=" className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white">All Categories</Link>
          {cats.map((c) => <Link key={c.id} href={`/category/${c.slug}`} className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium hover:bg-soft">{c.name}</Link>)}
          <Link href="/search?q=deal" className="shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold text-offer">Today&apos;s Deals</Link>
        </div>
      </nav>
      {menuOpen && (
        <div className="border-t border-line bg-white md:hidden">
          <nav aria-label="Mobile menu" className="mx-auto max-w-[1440px] px-4 py-3">
            <p className="pb-1 text-xs font-bold uppercase tracking-wide text-muted">Categories</p>
            <div className="grid grid-cols-2 gap-1">
              <Link href="/search?q=" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold hover:bg-soft">All Categories</Link>
              {cats.map((c) => <Link key={c.id} href={`/category/${c.slug}`} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-soft">{c.name}</Link>)}
              <Link href="/search?q=deal" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-offer hover:bg-soft">Today&apos;s Deals</Link>
            </div>
            <p className="pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-muted">Your Store</p>
            <div className="grid grid-cols-2 gap-1">
              <Link href={state.user ? "/account" : "/login"} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-soft">Account &amp; Orders</Link>
              <Link href="/account?tab=wishlist" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-soft">♡ Wishlist</Link>
              <Link href="/cart" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-soft">🛒 Cart ({cartCount(state)})</Link>
              <Link href="/seller" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-soft">Seller Dashboard</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
export function Footer() {
  const { state } = useStore();
  const { supportEmail, supportPhone } = state.settings;
  const phoneDigits = supportPhone.replace(/[^\d+]/g, "");
  const hasRealPhone = phoneDigits.replace(/\D/g, "").length >= 10;
  const cols: [string, [string, string][]][] = [
    ["Shop", [["Home", "/"], ["All Categories", "/search?q="], ["Today's Deals", "/search?q=deal"]]],
    ["Your Account", [["My Account", "/account"], ["My Orders", "/account"], ["Wishlist", "/account?tab=wishlist"], ["Cart", "/cart"]]],
    ["Sell With Us", [["Seller Dashboard", "/seller"], ["Admin Panel", "/admin"]]],
  ];
  return (
    <footer className="mt-12 bg-header pb-24 text-white md:pb-8">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4 md:px-10">
        {cols.map(([h, items]) => (
          <div key={h}><h4 className="mb-3 font-bold">{h}</h4>
            {items.map(([label, href]) => <p key={label} className="py-1 text-sm"><Link href={href} className="text-blue-200 hover:text-white">{label}</Link></p>)}
          </div>
        ))}
        <div><h4 className="mb-3 font-bold">Contact</h4>
          <p className="py-1 text-sm"><a href={`mailto:${supportEmail}`} className="break-all text-blue-200 hover:text-white">{supportEmail}</a></p>
          {hasRealPhone && <p className="py-1 text-sm"><a href={`tel:${phoneDigits}`} className="text-blue-200 hover:text-white">{supportPhone}</a></p>}
        </div>
      </div>
      <p className="px-4 text-center text-sm text-blue-200">© {new Date().getFullYear()} {state.settings.storeName} • Cash on Delivery available • Demo catalogue</p>
    </footer>
  );
}
export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t border-line bg-white py-2 text-center text-xs font-semibold md:hidden">
      <Link href="/">⌂<br />Home</Link><Link href="/search?q=">▦<br />Categories</Link>
      <Link href="/cart">🛒<br />Cart</Link><Link href="/account">👤<br />Account</Link>
    </nav>
  );
}
export function ProductCard({ p }: { p: Product }) {
  const { state, setState } = useStore();
  const wished = state.wishlist.includes(p.id);
  const inCart = state.cart.some((c) => c.productId === p.id);
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-white p-3 shadow-sm">
      <div className="relative">
        <Link href={`/product/${p.slug}`}><img src={p.image} alt={p.name} loading="lazy" decoding="async" className="h-36 w-full rounded-xl object-cover sm:h-44" /></Link>
        <span className="absolute left-0 top-0 rounded-md bg-offer px-2 py-1 text-xs font-bold text-white">{discountPct(p)}% off</span>
        <button aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wished} onClick={() => { setState((s) => ({ ...s, wishlist: wished ? s.wishlist.filter((x) => x !== p.id) : [...s.wishlist, p.id] })); toast(wished ? "Removed from wishlist" : "♥ Added to wishlist"); }}
          className={`absolute right-1 top-0 text-2xl ${wished ? "text-offer" : "text-muted"}`}>{wished ? "♥" : "♡"}</button>
      </div>
      <Link href={`/product/${p.slug}`} className="mt-3 line-clamp-2 min-h-[44px] font-bold leading-snug">{p.name}</Link>
      <p className="text-sm font-medium text-success">★★★★★ {p.rating} <span className="text-muted">({p.ratingsCount.toLocaleString("en-IN")})</span></p>
      <p className="mt-1"><span className="text-xl font-extrabold">{inr(p.price)}</span> <span className="text-sm text-muted line-through">{inr(p.mrp)}</span></p>
      {p.stock === 0
        ? <button disabled className="mt-2 rounded-lg bg-gray-200 py-2.5 font-bold text-muted">Out of Stock</button>
        : inCart
          ? <Link href="/cart" className="mt-2 rounded-lg bg-success py-2.5 text-center font-bold text-white">✓ Added — Go to Cart</Link>
          : <button onClick={() => { addToCart(setState, p.id); toast("✓ Added to cart"); }} className="mt-2 rounded-lg bg-accent py-2.5 font-bold text-ink hover:brightness-95">Add to Cart</button>}
    </div>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  return <><Header /><main className="mx-auto max-w-[1440px] px-4 md:px-10">{children}</main><Footer /><BottomNav /><Toast /></>;
}
export const inputCls = "w-full rounded-lg border-[1.5px] border-line bg-white px-3 py-3 text-[15px]";
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-bold">{label}</span>{children}</label>;
}
