"use client";
import { useStore } from "@/lib/store";
import { DashboardShell, Stat, tableWrap, th, td } from "@/components/dashboard";
import { demoCustomers } from "@/lib/seed";
import { inr } from "@/lib/types";
export default function Page() {
  const { state, supabaseOn, ordersLoading, ordersError } = useStore();
  // Supabase mode: customers aggregated from real database orders only —
  // demo customers appear solely in demo mode.
  const byMobile = new Map<string, { name: string; mobile: string; orders: number; spent: number; last: string }>();
  for (const o of state.orders) {
    const row = byMobile.get(o.mobile) ?? { name: o.customer, mobile: o.mobile, orders: 0, spent: 0, last: o.date };
    row.orders += 1; row.spent += o.total; if (o.date > row.last) row.last = o.date;
    byMobile.set(o.mobile, row);
  }
  const rows = supabaseOn ? [...byMobile.values()]
    : [...state.orders.map((o) => ({ name: o.customer, mobile: o.mobile, orders: 1, spent: o.total, last: o.date })), ...demoCustomers];
  return <DashboardShell kind="admin" title="Customers">
    {ordersError && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-offer">{ordersError}</p>}
    {supabaseOn && ordersLoading && rows.length === 0 && <p className="mb-4 rounded-2xl bg-white p-8 text-center shadow-sm">Loading customers from database orders…</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label={supabaseOn ? "CUSTOMERS" : "CUSTOMERS (DEMO + ORDERS)"} value={String(rows.length)} sub={supabaseOn ? "From database orders" : "Demo data until launch"} />
      <Stat label="TOTAL ORDERS" value={String(state.orders.length)} sub="In this store" color="#F59E0B" />
      <Stat label="AVG. ORDER VALUE" value={inr(state.orders.length ? Math.round(state.orders.reduce((a, o) => a + o.total, 0) / state.orders.length) : 0)} sub="Across all orders" color="#15803D" />
      <Stat label="SUPPORT TICKETS" value="0" sub="Connect helpdesk in Phase 2" color="#DC2626" />
    </div>
    <div className={`${tableWrap} mt-6`}><table className="w-full">
      <thead><tr><th className={th}>Customer</th><th className={th}>Mobile</th><th className={th}>Orders</th><th className={th}>Total Spent</th><th className={th}>Last Order</th></tr></thead>
      <tbody>{rows.length === 0 && !ordersLoading && <tr><td className={td} colSpan={5}>No customers yet — they appear here after the first order.</td></tr>}{rows.map((c, i) => <tr key={i}><td className={`${td} font-bold`}>{c.name}</td><td className={td}>{c.mobile}</td><td className={td}>{c.orders}</td><td className={td}>{inr(c.spent)}</td><td className={td}>{c.last}</td></tr>)}</tbody>
    </table></div>
  </DashboardShell>;
}
