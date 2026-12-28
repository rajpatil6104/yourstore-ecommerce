"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Shell, ProductCard } from "@/components/ui";
export default function Home() {
  const { state } = useStore();
  const cats = state.categories.filter((c) => c.visible && c.showOnHome && !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
  const live = state.products.filter((p) => p.status === "live");
  const deals = live.filter((p) => p.deal).slice(0, 4);
  const best = live.filter((p) => p.bestseller).slice(0, 8);
  const banner = state.banners.find((b) => b.live);
  return <Shell>
    <section className="mt-4 grid overflow-hidden rounded-3xl bg-header text-white md:mt-6 md:grid-cols-2">
      <div className="p-6 md:p-14">
        <h1 className="text-3xl font-extrabold md:text-5xl">{banner?.title || "Big Savings Days"}</h1>
        <p className="mt-3 text-blue-200 md:text-lg">{banner?.subtitle}<br />Free delivery above ₹{state.settings.freeDeliveryAbove} • Easy returns • Cash on Delivery</p>
        <Link href="/search?q=deal" className="mt-6 inline-block rounded-lg bg-accent px-6 py-3 font-bold text-ink">Shop Today&apos;s Deals</Link>
      </div>
      <img src={banner?.image || "/images/hero.jpg"} alt="Sale banner" className="h-52 w-full object-cover md:h-full" />
    </section>
    <h2 className="mt-10 text-2xl font-extrabold">Shop by Category</h2>
    <p className="text-sm text-muted">Categories are managed from Admin — add new ones anytime</p>
    <div className="mt-4 grid grid-cols-4 gap-3 md:gap-4 lg:grid-cols-8">
      {cats.map((c) => <Link key={c.id} href={`/category/${c.slug}`} className="rounded-2xl border border-line bg-white p-3 text-center shadow-sm hover:shadow">
        <img loading="lazy" decoding="async" src={c.image} alt={c.name} className="mx-auto h-14 w-14 rounded-full object-cover md:h-16 md:w-16 lg:h-20 lg:w-20" />
        <p className="mt-2 text-xs font-bold md:text-sm">{c.name}</p></Link>)}
    </div>
    <div className="mt-10 flex items-end justify-between"><h2 className="text-2xl font-extrabold">Today&apos;s Deals</h2><Link href="/search?q=deal" className="font-semibold text-primary">See all →</Link></div>
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{deals.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    <h2 className="mt-10 text-2xl font-extrabold">Bestsellers</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{best.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    <section className="mt-10 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-5 text-center font-bold shadow-sm md:grid-cols-4">
      <p>🚚 Free &amp; Fast Delivery</p><p>↩ Easy 7-Day Returns</p><p>🔒 Secure UPI Payments</p><p>💵 Cash on Delivery</p>
    </section>
  </Shell>;
}
