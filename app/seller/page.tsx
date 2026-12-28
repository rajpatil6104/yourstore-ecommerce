"use client";
import Link from "next/link";
import { useStore, last7DaysRevenue } from "@/lib/store";
import { DashboardShell, Stat, BarChart, tableWrap, th, td, btnAccent } from "@/components/dashboard";
import { inr } from "@/lib/types";
export default function SellerOverview() {
  const { state, supabaseOn, ordersLoading, ordersError } = useStore();
  const sales = state.orders.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0);
  const low = state.products.filter((p) => p.stock <= 15);
  return <DashboardShell kind="seller" title="Overview">
    {ordersError && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-offer">{ordersError}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label={supabaseOn ? "TOTAL SALES" : "TOTAL SALES (DEMO DATA)"} value={inr(sales)} sub={supabaseOn ? (ordersLoading ? "Loading orders…" : "From database orders") : "From demo orders in this store"} />
      <Stat label="ORDERS" value={String(state.orders.length)} sub={`${state.orders.filter((o) => o.status === "New").length} new orders`} color="#F59E0B" />
      <Stat label="PRODUCTS LIVE" value={String(state.products.filter((p) => p.status === "live").length)} sub={`${low.length} low on stock`} color="#15803D" />
      <Stat label="PENDING DISPATCH" value={String(state.orders.filter((o) => o.status === "New" || o.status === "Packed").length)} sub="Dispatch by 6 PM" color="#DC2626" />
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <BarChart title={supabaseOn ? "Sales — Last 7 Days" : "Sales — Last 7 Days (demo)"} data={supabaseOn ? last7DaysRevenue(state.orders) : [8200, 11400, 9600, 14200, 12800, 16900, 15400]} />
      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h3 className="font-bold">Action Needed</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>{state.orders.filter((o) => o.status === "New").length} new orders to accept</li>
          <li>{low.length} products low on stock{low.length ? `: ${low.slice(0, 3).map((p) => p.name.replace("Demo ", "")).join(", ")}` : ""}</li>
          <li>{state.products.filter((p) => p.status === "draft").length} draft products</li>
        </ul>
        <Link href="/seller/orders" className={`mt-5 block text-center ${btnAccent}`}>View Orders</Link>
      </div>
    </div>
    <div className={`${tableWrap} mt-6`}><table className="w-full">
      <thead><tr><th className={th}>Recent Order</th><th className={th}>Customer</th><th className={th}>Amount</th><th className={th}>Payment</th><th className={th}>Status</th></tr></thead>
      <tbody>{state.orders.length === 0 && <tr><td className={td} colSpan={5}>{supabaseOn ? "No orders in the database yet." : "No orders yet."}</td></tr>}{state.orders.slice(0, 5).map((o) => <tr key={o.id}><td className={`${td} font-bold`}>#{o.id}</td><td className={td}>{o.customer}</td><td className={td}>{inr(o.total)}</td><td className={td}>{o.payment}</td><td className={td}>{o.status}</td></tr>)}</tbody>
    </table></div>
  </DashboardShell>;
}
