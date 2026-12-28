"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { Shell } from "@/components/ui";
import { inr } from "@/lib/types";
function Inner() {
  const id = useSearchParams().get("id");
  const { state, supabaseOn, localOrders } = useStore();
  // Never fall back to some other order in Supabase mode.
  const order = state.orders.find((o) => o.id === id)
    || localOrders.find((o) => o.id === id)
    || (supabaseOn ? undefined : state.orders[0]);
  const [sync, setSync] = useState<{ ok: boolean; message: string } | null>(null);
  useEffect(() => {
    try {
      const raw = id && sessionStorage.getItem(`yourstore-order-sync-${id}`);
      if (raw) setSync(JSON.parse(raw));
    } catch { /* ignore */ }
  }, [id]);
  return <Shell><div className="mx-auto mt-12 max-w-xl text-center">
    <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-success text-7xl font-bold text-white">✓</div>
    <h1 className="mt-8 text-3xl font-extrabold md:text-4xl">Order Placed Successfully!</h1>
    {order && <p className="mt-3 text-muted">Thank you for shopping with {state.settings.storeName}.<br />
      Order <b className="text-ink">#{order.id}</b> • {inr(order.total)} • {order.payment}<br />Arriving Tomorrow • {order.city} {order.pin}</p>}
    {sync && <p className={`mx-auto mt-5 max-w-md rounded-lg p-3 text-sm font-medium ${sync.ok ? "bg-green-50 text-green-900" : "bg-amber-50 text-amber-900"}`}>{sync.message}</p>}
    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
      <Link href="/account" className="rounded-lg bg-accent px-6 py-3 font-bold text-ink">Track Your Order</Link>
      <Link href="/" className="rounded-lg bg-primary px-6 py-3 font-bold text-white">Continue Shopping</Link>
    </div></div></Shell>;
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
