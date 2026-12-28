"use client";
import { useStore } from "@/lib/store";
import { DashboardShell, Stat, tableWrap, th, td } from "@/components/dashboard";
import { demoCustomers } from "@/lib/seed";
import { inr } from "@/lib/types";
export default function Page() {
  const { state } = useStore();
  const real = state.orders.map((o) => ({ name: o.customer, mobile: o.mobile, orders: 1, spent: o.total, last: o.date }));
  const rows = [...real, ...demoCustomers];
  return <DashboardShell kind="admin" title="Customers">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="CUSTOMERS (DEMO + ORDERS)" value={String(rows.length)} sub="Demo data until launch" />
      <Stat label="TOTAL ORDERS" value={String(state.orders.length)} sub="In this store" color="#F59E0B" />
      <Stat label="AVG. ORDER VALUE" value={inr(state.orders.length ? Math.round(state.orders.reduce((a, o) => a + o.total, 0) / state.orders.length) : 0)} sub="Across all orders" color="#15803D" />
      <Stat label="SUPPORT TICKETS" value="0" sub="Connect helpdesk in Phase 2" color="#DC2626" />
    </div>
    <div className={`${tableWrap} mt-6`}><table className="w-full">
      <thead><tr><th className={th}>Customer</th><th className={th}>Mobile</th><th className={th}>Orders</th><th className={th}>Total Spent</th><th className={th}>Last Order</th></tr></thead>
      <tbody>{rows.map((c, i) => <tr key={i}><td className={`${td} font-bold`}>{c.name}</td><td className={td}>{c.mobile}</td><td className={td}>{c.orders}</td><td className={td}>{inr(c.spent)}</td><td className={td}>{c.last}</td></tr>)}</tbody>
    </table></div>
  </DashboardShell>;
}
