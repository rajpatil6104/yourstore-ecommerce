"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { Shell, ProductCard } from "@/components/ui";
import { inr } from "@/lib/types";
function Inner() {
  const { state, setState, supabaseOn, signOut, authUser, authLoading, localOrders, ordersLoading, ordersError, refreshOrders } = useStore();
  // Per-user orders: in Supabase mode state.orders is already scoped to the
  // signed-in user (fetched from the DB); merge this device's copies only
  // when they belong to the same account. Demo mode shows demo orders.
  const myLocal = supabaseOn && authUser
    ? localOrders.filter((o) => o.customerId === authUser.id)
    : [];
  const myOrders = supabaseOn
    ? [...state.orders, ...myLocal.filter((o) => !state.orders.some((x) => x.id === o.id))]
    : state.orders;
  const router = useRouter();
  const initial = useSearchParams().get("tab") === "wishlist" ? "wishlist" : "orders";
  const [tab, setTab] = useState(initial);
  const menu: [string, string][] = [["orders", "📦 My Orders"], ["wishlist", "♡ My Wishlist"], ["addresses", "📍 My Addresses"], ["coupons", "🎟 Coupons & Offers"], ["settings", "⚙ Settings"]];
  return <Shell>
    <h1 className="mt-6 text-3xl font-extrabold">My Account</h1>
    <p className="text-muted">{state.user ? `Hello, ${state.user.name} • ${state.user.email}` : supabaseOn ? "You are browsing as guest — sign in to see your orders." : "You are browsing as guest — demo orders on this device are shown below."}</p>
    <div className="mt-6 grid items-start gap-6 md:grid-cols-[300px_1fr]">
      <aside className="rounded-2xl border border-line bg-white p-3 shadow-sm">
        {menu.map(([key, label]) => <button key={key} onClick={() => setTab(key)}
          className={`block w-full rounded-lg px-4 py-3 text-left font-semibold ${tab === key ? "bg-soft text-primary" : ""}`}>{label}</button>)}
        {state.user
          ? <button onClick={async () => { if (supabaseOn) await signOut(); else setState((s) => ({ ...s, user: null })); router.push("/"); }} className="block w-full rounded-lg px-4 py-3 text-left font-semibold text-offer">↪ Logout</button>
          : <Link href="/login" className="block rounded-lg px-4 py-3 font-semibold text-primary">Sign In</Link>}
      </aside>
      <section>
        {tab === "orders" && <><h2 className="mb-4 text-xl font-extrabold">My Orders</h2>
          {supabaseOn && authLoading ? <p className="rounded-2xl bg-white p-8 shadow-sm">Checking your sign-in…</p>
          : supabaseOn && !authUser ? <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="font-bold">Sign in to see your orders</p>
              <p className="mt-2 text-muted">Orders are private to each account. Sign in with the account you ordered from.</p>
              <Link href="/login?next=/account" className="mt-4 inline-block rounded-lg bg-primary px-6 py-3 font-bold text-white">Sign In</Link>
            </div>
          : <>
            {!supabaseOn && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">Demo mode — these are sample demo orders on this device, not real orders.</p>}
            {ordersError && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-offer">{ordersError} <button onClick={() => void refreshOrders()} className="font-bold underline">Retry</button></p>}
            {supabaseOn && ordersLoading && myOrders.length === 0 ? <p className="rounded-2xl bg-white p-8 shadow-sm">Loading your orders…</p>
            : myOrders.length === 0 ? <p className="rounded-2xl bg-white p-8 shadow-sm">No orders yet.</p> :
            <div className="space-y-4">{myOrders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">Order #{o.id} • {o.date}</p>
                  <span className={`rounded-md px-3 py-1 text-xs font-bold text-white ${o.status === "Delivered" ? "bg-success" : "bg-primary"}`}>{o.status}</span></div>
                {o.items.map((i, idx) => <div key={idx} className="mt-3 flex items-center gap-4">
                  <img loading="lazy" decoding="async" src={i.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <p className="flex-1 font-medium">{i.name} × {i.qty}</p><b>{inr(i.price * i.qty)}</b></div>)}
                <p className="mt-3 text-sm text-muted">Total {inr(o.total)} • {o.payment} • {o.city} {o.pin}</p>
                <p className="mt-2 font-semibold text-primary">Track Package &nbsp;&nbsp; Buy Again &nbsp;&nbsp; View Invoice</p>
              </div>))}</div>}
          </>}</>}
        {tab === "wishlist" && <><h2 className="mb-4 text-xl font-extrabold">My Wishlist</h2>
          {state.wishlist.length === 0 ? <p className="rounded-2xl bg-white p-8 shadow-sm">Your wishlist is empty. Tap ♡ on any product to save it.</p>
            : <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">{state.products.filter((p) => state.wishlist.includes(p.id)).map((p) => <ProductCard key={p.id} p={p} />)}</div>}</>}
        {tab === "addresses" && <div className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">My Addresses</h2>
          <p className="mt-3 text-muted">Addresses you enter at checkout are saved with each order. Saved-address book is coming in a later phase.</p></div>}
        {tab === "coupons" && <div className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Coupons &amp; Offers</h2>
          {state.coupons.filter((c) => c.active).map((c) => <p key={c.id} className="mt-3 rounded-xl bg-soft p-4 font-bold">{c.code} — {c.percent}% off</p>)}</div>}
        {tab === "settings" && <div className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Settings</h2>
          <p className="mt-3 text-muted">Store: {state.settings.storeName} • Support: {state.settings.supportEmail}</p>
          <button onClick={() => { localStorage.removeItem("yourstore-v1"); localStorage.removeItem("yourstore-local-orders-v1"); location.reload(); }} className="mt-4 rounded-lg border-[1.5px] border-line px-4 py-2 font-semibold text-offer">Reset demo data on this device</button></div>}
      </section>
    </div>
  </Shell>;
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
