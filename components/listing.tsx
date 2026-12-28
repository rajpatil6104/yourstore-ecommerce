"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Shell, ProductCard } from "@/components/ui";
import type { Product } from "@/lib/types";

export function Listing({ title, subtitle, products }: { title: string; subtitle: string; products: Product[] }) {
  const { state } = useStore();
  const [sort, setSort] = useState("popularity");
  const [maxPrice, setMaxPrice] = useState(20000);
  const [minRating, setMinRating] = useState(0);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const filtered = useMemo(() => {
    let list = products.filter((p) => p.price <= maxPrice && p.rating >= minRating && (!onlyDeals || p.deal) && (!inStock || p.stock > 0));
    if (sort === "price-low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "popularity") list = [...list].sort((a, b) => b.ratingsCount - a.ratingsCount);
    return list;
  }, [products, sort, maxPrice, minRating, onlyDeals, inStock]);
  const filterBox = (
    <aside className="h-fit rounded-2xl border border-line bg-white p-5 shadow-sm">
      <h3 className="font-extrabold">Filters</h3>
      <div className="mt-4 space-y-5 text-sm">
        <div><p className="mb-2 font-bold">Max price: ₹{maxPrice.toLocaleString("en-IN")}</p>
          <input type="range" min={500} max={20000} step={500} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full accent-[#1D4ED8]" /></div>
        <div><p className="mb-2 font-bold">Customer rating</p>
          {[0, 4, 4.3, 4.5].map((r) => <label key={r} className="block py-1"><input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} className="mr-2" />{r === 0 ? "All ratings" : `★★★★ ${r} & above`}</label>)}</div>
        <div><p className="mb-2 font-bold">Offers &amp; availability</p>
          <label className="block py-1"><input type="checkbox" checked={onlyDeals} onChange={(e) => setOnlyDeals(e.target.checked)} className="mr-2" />Today&apos;s Deals</label>
          <label className="block py-1"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="mr-2" />In stock only</label>
          <p className="py-1 text-muted">Free delivery above ₹{state.settings.freeDeliveryAbove} • COD available</p></div>
        <button className="w-full rounded-lg border-[1.5px] border-line py-2.5 font-semibold text-primary"
          onClick={() => { setMaxPrice(20000); setMinRating(0); setOnlyDeals(false); setInStock(false); }}>Clear All Filters</button>
      </div>
    </aside>
  );
  return <Shell>
    <p className="mt-5 text-sm text-muted">Home › {title}</p>
    <h1 className="mt-1 text-3xl font-extrabold">{title}</h1>
    <p className="text-sm text-muted">{filtered.length} {filtered.length === 1 ? "result" : "results"} • {subtitle}</p>
    <div className="mt-4 flex gap-3 md:hidden">
      <button onClick={() => setShowFilters(!showFilters)} className="flex-1 rounded-lg bg-white py-2.5 font-semibold text-primary shadow-sm">⛃ Filters</button>
      <select value={sort} onChange={(e) => setSort(e.target.value)} className="flex-1 rounded-lg bg-white px-3 py-2.5 font-semibold shadow-sm">
        <option value="popularity">Sort: Popularity</option><option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option><option value="rating">Rating</option></select>
    </div>
    {showFilters && <div className="mt-3 md:hidden">{filterBox}</div>}
    <div className="mt-5 grid gap-6 md:grid-cols-[280px_1fr]">
      <div className="hidden md:block">{filterBox}</div>
      <div>
        <div className="mb-4 hidden items-center justify-end gap-2 md:flex"><span className="text-sm font-bold">Sort by:</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
            <option value="popularity">Popularity</option><option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option><option value="rating">Rating</option></select></div>
        {filtered.length === 0
          ? <div className="rounded-2xl bg-white p-10 text-center shadow-sm"><p className="text-lg font-bold">No products found</p><p className="text-muted">Try clearing filters, or add products from Admin / Seller.</p></div>
          : <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">{filtered.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </div>
    </div>
  </Shell>;
}
