"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore, cartTotals } from "@/lib/store";
import { insertOrderToSupabase } from "@/lib/supabase-data";
import type { Order } from "@/lib/types";
import { Shell, Field, inputCls } from "@/components/ui";
import { inr } from "@/lib/types";
function CheckoutInner() {
  const { state, setState, supabaseOn, authUser, addLocalOrder, refreshOrders } = useStore();
  const router = useRouter();
  const coupon = useSearchParams().get("coupon") || "";
  const t = cartTotals(state, coupon);
  const [form, setForm] = useState({ name: state.user?.name || "", mobile: "", pin: "", city: "", address: "" });
  const [payment, setPayment] = useState(state.settings.codEnabled ? "Cash on Delivery" : "UPI");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const placeOrder = async () => {
    if (state.cart.length === 0) return setError("Your cart is empty.");
    if (form.name.trim().length < 3) return setError("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(form.mobile)) return setError("Please enter a valid 10-digit mobile number.");
    if (!/^\d{6}$/.test(form.pin)) return setError("Please enter a valid 6-digit PIN code.");
    if (!form.city.trim() || form.address.trim().length < 10) return setError("Please enter city and full address.");
    if (payment !== "Cash on Delivery") return setError("Online payment gateway (Razorpay) will be connected in Phase 2 — please choose Cash on Delivery to place this order now. No payment has been taken.");
    const id = "YS" + Math.floor(10000 + Math.random() * 89999);
    const items = state.cart.map((c) => { const p = state.products.find((x) => x.id === c.productId)!; return { productId: p.id, name: p.name, price: p.price, qty: c.qty, image: p.image }; });
    const order: Order = { id, customerId: authUser?.id ?? null, ownerEmail: authUser?.email ?? null, date: new Date().toISOString().slice(0, 10), customer: form.name, mobile: form.mobile, address: form.address, city: form.city, pin: form.pin, items, subtotal: t.subtotal, delivery: t.delivery, discount: t.discount, total: t.total, payment, status: "New" };
    setState((s) => ({
      ...s, cart: [],
      products: s.products.map((p) => { const it = items.find((i) => i.productId === p.id); return it ? { ...p, stock: Math.max(0, p.stock - it.qty) } : p; }),
      // Demo mode keeps orders in local state; Supabase mode orders live in
      // the DB scoped per user (state.orders is refetched, never local).
      orders: supabaseOn ? s.orders : [order, ...s.orders],
    }));
    if (supabaseOn) addLocalOrder(order); // owner-stamped on-device copy
    // Save to Supabase with customer_id = signed-in uid (guest = null).
    // The result is shown honestly on the success page.
    setPlacing(true);
    const res = await insertOrderToSupabase(order);
    if (res.ok && authUser) await refreshOrders();
    try { sessionStorage.setItem(`yourstore-order-sync-${id}`, JSON.stringify(res)); } catch { /* ignore */ }
    (res.ok ? console.info : console.warn)("[YourStore order]", res.message);
    router.push(`/order-success?id=${id}`);
  };
  const methods = [
    ...(state.settings.upiEnabled ? [["UPI", "UPI — Google Pay / PhonePe / Paytm (gateway in Phase 2)"]] : []),
    ["Card", "Credit / Debit Card (gateway in Phase 2)"],
    ["Net Banking", "Net Banking (gateway in Phase 2)"],
    ...(state.settings.codEnabled ? [["Cash on Delivery", "Cash on Delivery (COD) — pay when your order arrives"]] : []),
  ];
  return <Shell>
    <h1 className="mt-6 text-3xl font-extrabold">Checkout</h1>
    <p className="mt-2 font-bold text-primary">1 Delivery Address &nbsp;&nbsp; 2 Payment &nbsp;&nbsp; 3 Review Order</p>
    {state.cart.length === 0 && <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm"><p className="font-bold">Your cart is empty.</p><Link href="/" className="font-semibold text-primary">Continue shopping →</Link></div>}
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_420px]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Delivery Address</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input value={form.name} onChange={set("name")} placeholder="Enter full name" className={inputCls} /></Field>
            <Field label="Mobile number"><input value={form.mobile} onChange={set("mobile")} placeholder="10-digit mobile number" maxLength={10} className={inputCls} /></Field>
            <Field label="PIN code"><input value={form.pin} onChange={set("pin")} placeholder="6-digit PIN" maxLength={6} className={inputCls} /></Field>
            <Field label="City"><input value={form.city} onChange={set("city")} placeholder="City" className={inputCls} /></Field>
            <div className="sm:col-span-2"><Field label="Full address"><input value={form.address} onChange={set("address")} placeholder="House no., street, area, landmark" className={inputCls} /></Field></div>
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold">Payment Method</h2>
          <div className="mt-4 space-y-3">
            {methods.map(([value, label]) => { const disabled = value !== "Cash on Delivery"; return (
              <label key={value} aria-disabled={disabled} className={`flex items-center gap-3 rounded-xl border-[1.5px] p-4 ${disabled ? "cursor-not-allowed border-line bg-gray-50 text-muted opacity-70" : payment === value ? "cursor-pointer border-primary bg-soft font-bold" : "cursor-pointer border-line"}`}>
                <input type="radio" name="payment" disabled={disabled} checked={payment === value} onChange={() => setPayment(value)} />{label}
                {value === "Cash on Delivery"
                  ? <span className="ml-auto shrink-0 rounded-md bg-success px-2 py-1 text-xs font-bold text-white">Available now</span>
                  : <span className="ml-auto shrink-0 rounded-md bg-gray-200 px-2 py-1 text-xs font-bold text-muted">Coming soon</span>}
              </label>); })}
          </div>
          <p className="mt-3 text-sm text-muted">Online payments (UPI/cards) will be connected via Razorpay in Phase 2. COD orders can be placed now.</p>
          {supabaseOn && !authUser && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm font-medium text-amber-900">You are ordering as guest — this order won&apos;t appear in any account&apos;s My Orders. <Link href="/login?next=/checkout" className="font-bold underline">Sign in first</Link> to track it in your account.</p>}
        </section>
      </div>
      <aside className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">Order Summary</h2>
        <div className="mt-3 space-y-2 text-sm">
          {state.cart.map((c) => { const p = state.products.find((x) => x.id === c.productId); return p ? <div key={c.productId} className="flex justify-between gap-3"><span>{p.name} × {c.qty}</span><b>{inr(p.price * c.qty)}</b></div> : null; })}
        </div>
        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between"><dt>Items</dt><dd className="font-semibold">{inr(t.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd className="font-semibold text-success">{t.delivery === 0 ? "FREE" : inr(t.delivery)}</dd></div>
          {t.discount > 0 && <div className="flex justify-between text-success"><dt>Coupon discount</dt><dd className="font-semibold">− {inr(t.discount)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><dt>Total Payable</dt><dd>{inr(t.total)}</dd></div>
        </dl>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-offer">{error}</p>}
        <button onClick={placeOrder} disabled={placing} className="mt-5 w-full rounded-lg bg-accent py-3.5 font-bold text-ink disabled:opacity-60">{placing ? "Placing order…" : `Place Order • ${inr(t.total)}`}</button>
        <p className="mt-3 text-center text-xs text-muted">By placing this order you agree to our Terms &amp; Privacy Policy.</p>
      </aside>
    </div>
  </Shell>;
}
export default function CheckoutPage() { return <Suspense><CheckoutInner /></Suspense>; }
