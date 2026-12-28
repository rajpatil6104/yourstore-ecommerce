"use client";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { Listing } from "@/components/listing";
export default function CategoryPage() {
  const slug = usePathname().split("/").pop();
  const { state } = useStore();
  const cat = state.categories.find((c) => c.slug === slug);
  if (!cat) return <Listing title="Category not found" subtitle="This category may have been hidden or removed in Admin." products={[]} />;
  const childIds = state.categories.filter((c) => c.parentId === cat.id).map((c) => c.id);
  const ids = [cat.id, ...childIds];
  const products = state.products.filter((p) => p.status === "live" && ids.includes(p.categoryId));
  const subs = state.categories.filter((c) => c.parentId === cat.id && c.visible).map((c) => c.name).join(", ");
  return <Listing title={cat.name} subtitle={subs ? `Sub-categories: ${subs} • Demo catalogue` : "Demo catalogue"} products={products} />;
}
