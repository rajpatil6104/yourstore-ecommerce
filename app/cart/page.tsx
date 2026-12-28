"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore, cartTotals } from "@/lib/store";
import { Shell, inputCls } from "@/components/ui";
import { inr } from "@/lib/types";
export default function CartPage() {
  const { state, setState } = useStore();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const t = cartTotals(state, applied);
  const setQty = (id: string, qty: number) => setState((s) => ({ ...s, cart: qty <= 0 ? s.cart.filter((c) => c.productId !== id) : s.cart.map((c) => c.productId === id ? { ...c, qty: Math.min(10, qty) } : c) }));
  return <Shell>
    <h1 className="mt-6 text-3xl font-extrabold">Shopping Cart</h1>
    {state.cart.length === 0
      ? <div className="mt-6 rounded-2xl bg-white p-12 text-center shadow-sm"><p className="text-lg font-bold">Your cart is empty</p>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-accent px-6 py-3 font-bold text-ink">Continue Shopping</Link></div>
      : <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {state.cart.map((item) => { const p = state.products.find((x) => x.id === item.productId); if (!p) return null; return (
            <div key={item.productId} className="flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
              <img src={p.image} alt={p.name} loading="lazy" decoding="async" className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-36 sm:w-40" />
              <div className="min-w-0 flex-1">
                <Link href={`/product/${p.slug}`} className="font-bold sm:text-lg">{p.name}</Link>
                <p className="text-sm font-medium text-success">In Stock • FREE delivery Tomorrow</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-2"><button aria-label="Decrease quantity" onClick={() => setQty(p.id, item.qty - 1)} className="h-9 w-9 rounded-lg bg-soft font-bold">−</button>
                    <b>{item.qty}</b><button aria-label="Increase quantity" onClick={() => setQty(p.id, item.qty + 1)} className="h-9 w-9 rounded-lg bg-soft font-bold">+</button></span>
                  <button onClick={() => setQty(p.id, 0)} className="font-semibold text-primary">Delete</button>
                  <button onClick={() => setState((s) => ({ ...s, wishlist: s.wishlist.includes(p.id) ? s.wishlist : [...s.wishlist, p.id], cart: s.cart.filter((c) => c.productId !== p.id) }))} className="font-semibold text-primary">Save for later</button>
                </div>
              </div>
              <div className="shrink-0 text-right"><p className="text-xl font-extrabold">{inr(p.price * item.qty)}</p><p className="text-sm text-muted line-through">{inr(p.mrp * item.qty)}</p></div>
            </div>); })}
        </div>
        <aside className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Order Summary</h2>
          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between"><dt>Subtotal ({state.cart.reduce((a, c) => a + c.qty, 0)} {state.cart.reduce((a, c) => a + c.qty, 0) === 1 ? "item" : "items"})</dt><dd className="font-semibold">{inr(t.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd className="font-semibold text-success">{t.delivery === 0 ? "FREE" : inr(t.delivery)}</dd></div>
            {t.discount > 0 && <div className="flex justify-between text-success"><dt>Coupon ({applied.toUpperCase()})</dt><dd className="font-semibold">− {inr(t.discount)}</dd></div>}
            <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><dt>Total</dt><dd>{inr(t.total)}</dd></div>
          </dl>
          {t.delivery > 0
            ? <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-sm font-medium text-amber-900">Add {inr(state.settings.freeDeliveryAbove - (t.subtotal - t.discount))} more for FREE delivery (free above {inr(state.settings.freeDeliveryAbove)})</p>
            : <p className="mt-2 rounded-lg bg-green-50 p-2.5 text-sm font-semibold text-success">✓ You get FREE delivery on this order (free above {inr(state.settings.freeDeliveryAbove)})</p>}
          <div className="mt-4 flex gap-2"><input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code (try WELCOME10)" className={inputCls} />
            <button onClick={() => setApplied(coupon)} className="shrink-0 rounded-lg border-[1.5px] border-line px-4 font-semibold text-primary">Apply</button></div>
          {applied && t.coupon && <p className="mt-2 text-sm font-semibold text-success">✓ Coupon {applied.toUpperCase()} applied — you save {inr(t.discount)}.</p>}
          {applied && !t.coupon && <p className="mt-2 text-sm font-medium text-offer">Coupon not valid. Please check the code and try again.</p>}
          <Link href={`/checkout${applied && t.coupon ? `?coupon=${applied}` : ""}`} className="mt-5 block rounded-lg bg-accent py-3 text-center font-bold text-ink">Proceed to Checkout</Link>
          <p className="mt-3 text-center text-sm text-muted">UPI • Cards • Net Banking • COD</p>
        </aside>
      </div>}
  </Shell>;
}
