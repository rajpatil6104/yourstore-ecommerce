"use client";
import { useStore } from "@/lib/store";
import { DashboardShell, Stat, tableWrap, th, td } from "@/components/dashboard";
import { inr } from "@/lib/types";
export default function Page() {
  const { state, setState } = useStore();
  const low = state.products.filter((p) => p.stock > 0 && p.stock <= 15);
  const out = state.products.filter((p) => p.stock === 0);
  const value = state.products.reduce((a, p) => a + p.price * p.stock, 0);
  const adjust = (id: string, delta: number) => setState((s) => ({ ...s, products: s.products.map((p) => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p) }));
  return <DashboardShell kind="seller" title="Inventory">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="TOTAL SKUs" value={String(state.products.length)} sub="Across all categories" />
      <Stat label="LOW STOCK" value={String(low.length)} sub="15 units or below" color="#DC2626" />
      <Stat label="OUT OF STOCK" value={String(out.length)} sub="Restock urgently" color="#DC2626" />
      <Stat label="STOCK VALUE" value={inr(value)} sub="At selling price" color="#15803D" />
    </div>
    {(low.length > 0 || out.length > 0) && <p className="mt-5 rounded-xl bg-amber-50 p-4 font-medium text-amber-800">⚠ Low-stock alert: {[...out, ...low].map((p) => `${p.name} (${p.stock})`).join(", ")}</p>}
    <div className={`${tableWrap} mt-6`}><table className="w-full">
      <thead><tr><th className={th}>Product</th><th className={th}>SKU</th><th className={th}>Stock</th><th className={th}>Status</th><th className={th}>Adjust</th></tr></thead>
      <tbody>{state.products.map((p) => <tr key={p.id}>
        <td className={td}><span className="flex items-center gap-3"><img loading="lazy" decoding="async" src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><b>{p.name}</b></span></td>
        <td className={td}>{p.sku}</td>
        <td className={`${td} font-bold ${p.stock === 0 ? "text-offer" : p.stock <= 15 ? "text-accent" : ""}`}>{p.stock}</td>
        <td className={td}>{p.stock === 0 ? "Out of Stock" : p.stock <= 15 ? "Low Stock" : "Healthy"}</td>
        <td className={td}><div className="flex gap-2">
          <button onClick={() => adjust(p.id, -1)} className="rounded-lg bg-soft px-3 py-1.5 font-bold">−1</button>
          <button onClick={() => adjust(p.id, 10)} className="rounded-lg bg-soft px-3 py-1.5 font-bold text-primary">+10 Restock</button>
        </div></td></tr>)}</tbody>
    </table></div>
  </DashboardShell>;
}
