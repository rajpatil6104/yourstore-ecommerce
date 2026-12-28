"use client";
import Link from "next/link";
import { useStore, last7DaysRevenue } from "@/lib/store";
import { DashboardShell, Stat, BarChart, btnAccent, btnPrimary, btnGhost } from "@/components/dashboard";
import { inr } from "@/lib/types";
export default function AdminOverview() {
  const { state, dataSource, dataSourceDetail, supabaseOn, ordersLoading, ordersError } = useStore();
  const revenue = state.orders.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0);
  return <DashboardShell kind="admin" title="Admin Overview">
    <p className={`mb-4 rounded-xl p-4 text-sm font-medium ${dataSource === "supabase" ? "bg-green-50 text-green-900" : "bg-amber-50 text-amber-900"}`}>
      <b>Data source: {dataSource === "supabase" ? "Supabase" : dataSource === "demo-fallback" ? "Demo fallback" : "Demo/local"}.</b> {dataSourceDetail}
      {dataSource !== "supabase" && " Catalogue edits stay on this device until the database seed is run and admin login is connected."}
    </p>
    {ordersError && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-offer">{ordersError}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label={supabaseOn ? "TOTAL REVENUE" : "TOTAL REVENUE (DEMO DATA)"} value={inr(revenue)} sub={supabaseOn ? (ordersLoading ? "Loading orders…" : "From database orders") : "From demo orders in this store"} />
      <Stat label="TOTAL ORDERS" value={String(state.orders.length)} sub={`${state.orders.filter((o) => o.status === "New").length} new orders`} color="#F59E0B" />
      <Stat label="PRODUCTS LIVE" value={String(state.products.filter((p) => p.status === "live").length)} sub={`${state.products.filter((p) => p.stock <= 15).length} low on stock`} color="#15803D" />
      <Stat label="CATEGORIES" value={String(state.categories.filter((c) => !c.parentId).length)} sub="Create your own anytime" color="#DC2626" />
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <BarChart title={supabaseOn ? "Revenue — Last 7 Days" : "Revenue — Last 7 Days (demo)"} data={supabaseOn ? last7DaysRevenue(state.orders) : [12400, 18200, 15100, 22600, 19800, 27400, 24100]} />
      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-bold">Quick Actions</h3>
        <div className="space-y-3">
          <Link href="/admin/categories" className={`block text-center ${btnAccent}`}>➕ Create Category</Link>
          <Link href="/admin/products" className={`block text-center ${btnPrimary}`}>➕ Add Product</Link>
          <Link href="/admin/banners" className={`block text-center ${btnGhost}`}>🏷 Create Offer / Banner</Link>
          <Link href="/admin/coupons" className={`block text-center ${btnGhost}`}>🎟 Create Coupon</Link>
        </div>
      </div>
    </div>
  </DashboardShell>;
}
