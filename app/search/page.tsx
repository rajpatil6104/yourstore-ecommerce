"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { Listing } from "@/components/listing";
function SearchInner() {
  const q = (useSearchParams().get("q") || "").trim().toLowerCase();
  const { state } = useStore();
  const live = state.products.filter((p) => p.status === "live");
  const products = !q ? live : q === "deal" ? live.filter((p) => p.deal)
    : live.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ||
        state.categories.find((c) => c.id === p.categoryId)?.name.toLowerCase().includes(q));
  return <Listing title={!q ? "All Products" : q === "deal" ? "Today's Deals" : `Results for "${q}"`} subtitle="Demo catalogue" products={products} />;
}
export default function SearchPage() { return <Suspense><SearchInner /></Suspense>; }
