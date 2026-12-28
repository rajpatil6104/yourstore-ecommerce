"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore, addToCart } from "@/lib/store";
import { Shell, ProductCard, inputCls } from "@/components/ui";
import { inr, discountPct } from "@/lib/types";
export default function ProductPage() {
  const slug = usePathname().split("/").pop();
  const { state, setState } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const p = state.products.find((x) => x.slug === slug);
  if (!p) return <Shell><div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-sm"><p className="text-lg font-bold">Product not found</p><Link href="/" className="text-primary font-semibold">← Back to Home</Link></div></Shell>;
  const cat = state.categories.find((c) => c.id === p.categoryId);
  const related = state.products.filter((x) => x.status === "live" && x.id !== p.id && x.categoryId === p.categoryId).slice(0, 4);
  const checkPin = () => setPinMsg(/^\d{6}$/.test(pin) ? `✓ Delivery available to ${pin} — FREE delivery Tomorrow, COD available.` : "Please enter a valid 6-digit PIN code.");
  return <Shell>
    <p className="mt-5 text-sm text-muted">Home › {cat?.name} › {p.name}</p>
    <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_1.1fr_300px]">
      <div>
        <img src={p.image} alt={p.name} className="aspect-[4/3] w-full rounded-2xl object-cover shadow-sm" />
        <div className="mt-3 grid grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <img key={i} src={p.image} alt="" loading="lazy" decoding="async" className={`h-20 w-full rounded-xl object-cover ${i === 0 ? "ring-2 ring-primary" : "opacity-80"}`} />)}</div>
      </div>
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">{p.name}</h1>
        <p className="mt-2 font-medium text-success">★★★★★ {p.rating} • {p.ratingsCount.toLocaleString("en-IN")} ratings • 500+ bought last month</p>
        {p.deal && <span className="mt-3 inline-block rounded-md bg-offer px-3 py-1 text-sm font-bold text-white">Today&apos;s Deal</span>}
        <p className="mt-3"><span className="text-4xl font-extrabold">{inr(p.price)}</span> <span className="text-muted line-through">M.R.P. {inr(p.mrp)}</span> <span className="font-bold text-offer">{discountPct(p)}% off</span></p>
        <p className="text-sm text-muted">Inclusive of all taxes • EMI from {inr(Math.round(p.price / 12))}/month</p>
        <h3 className="mt-6 font-extrabold">About this item</h3>
        <p className="mt-2 leading-relaxed">{p.description}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5"><li>7-day easy returns</li><li>Cash on Delivery available</li><li>Sold by {state.settings.storeName} (single seller)</li></ul>
      </div>
      <aside className="h-fit rounded-2xl border border-line bg-white p-5 shadow-sm">
        <p className="text-3xl font-extrabold">{inr(p.price)}</p>
        <p className="mt-1 text-sm font-medium text-success">FREE delivery Tomorrow<br /><span className="text-muted">Order within 6 hrs 12 mins</span></p>
        <div className="mt-4 flex gap-2"><input value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN code" maxLength={6} className={inputCls} />
          <button onClick={checkPin} className="shrink-0 rounded-lg border-[1.5px] border-line px-4 font-semibold text-primary">Check</button></div>
        {pinMsg && <p className={`mt-2 text-sm font-medium ${pinMsg.startsWith("✓") ? "text-success" : "text-offer"}`}>{pinMsg}</p>}
        <p className={`mt-4 font-bold ${p.stock > 0 ? "text-success" : "text-offer"}`}>{p.stock > 0 ? (p.stock <= 15 ? `Only ${p.stock} left in stock` : "In Stock") : "Out of Stock"}</p>
        <div className="mt-3 flex items-center gap-3"><span className="text-sm font-bold">Quantity:</span>
          <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-9 w-9 rounded-lg bg-soft font-bold">−</button>
          <span className="font-bold">{qty}</span>
          <button onClick={() => setQty(Math.min(10, qty + 1))} className="h-9 w-9 rounded-lg bg-soft font-bold">+</button></div>
        <button disabled={p.stock === 0} onClick={() => { addToCart(setState, p.id, qty); router.push("/cart"); }} className="mt-5 w-full rounded-lg bg-accent py-3 font-bold text-ink disabled:bg-gray-200 disabled:text-muted">Add to Cart</button>
        <button disabled={p.stock === 0} onClick={() => { addToCart(setState, p.id, qty); router.push("/checkout"); }} className="mt-3 w-full rounded-lg bg-primary py-3 font-bold text-white disabled:bg-gray-300">Buy Now</button>
        <p className="mt-4 text-sm text-muted">🔒 Secure transaction<br />↩ 7-day easy returns<br />Sold by: {state.settings.storeName}</p>
      </aside>
    </div>
    <h2 className="mt-12 text-2xl font-extrabold">Customer Reviews</h2>
    <div className="mt-4 space-y-4">
      {[["★★★★★ Great quality", "Demo review — value for money, delivery was fast."], ["★★★★ Comfortable for daily use", "Demo review — packaging was good, product as described."]].map(([t, b]) =>
        <div key={t} className="rounded-2xl border border-line bg-white p-5 shadow-sm"><p className="font-bold">{t}</p><p className="mt-1 text-muted">{b}</p><p className="mt-2 text-sm font-bold text-success">Verified Purchase</p></div>)}
    </div>
    {related.length > 0 && <><h2 className="mt-12 text-2xl font-extrabold">Related Products</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></>}
  </Shell>;
}
