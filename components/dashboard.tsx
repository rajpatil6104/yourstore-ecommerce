"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { inr } from "@/lib/types";

export function DashboardShell({ kind, title, children }: { kind: "admin" | "seller"; title: string; children: React.ReactNode }) {
  const { state, dataSource, dataSourceDetail, syncMessage } = useStore();
  const sourceBadge = dataSource === "supabase"
    ? { label: "● Supabase catalogue", cls: "bg-green-100 text-green-800" }
    : dataSource === "demo-fallback"
      ? { label: "● Demo fallback (DB empty/error)", cls: "bg-amber-100 text-amber-800" }
      : { label: "● Demo/local mode", cls: "bg-gray-100 text-gray-700" };
  const path = usePathname();
  const nav = kind === "admin"
    ? [["▦ Overview", "/admin"], ["▦ Categories", "/admin/categories"], ["📦 Products", "/admin/products"], ["🧾 Orders", "/admin/orders"], ["👥 Customers", "/admin/customers"], ["🏷 Banners & Offers", "/admin/banners"], ["🎟 Coupons", "/admin/coupons"], ["⚙ Settings", "/admin/settings"]]
    : [["▦ Overview", "/seller"], ["📦 Products", "/seller/products"], ["➕ Add Product", "/seller/add-product"], ["🧾 Orders", "/seller/orders"], ["🗄 Inventory", "/seller/inventory"]];
  return (
    <div className="flex min-h-screen">
      <aside className={`sticky top-0 hidden h-screen w-64 shrink-0 flex-col p-5 text-white md:flex ${kind === "admin" ? "bg-[#0B1E42]" : "bg-header"}`}>
        <Link href="/" className="text-2xl font-extrabold">{state.settings.storeName}</Link>
        <p className="mb-6 text-xs font-bold tracking-wider text-accent">{kind === "admin" ? "ADMIN PANEL" : "SELLER DASHBOARD"}</p>
        <nav className="space-y-1.5">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={`block rounded-lg px-3 py-2.5 font-medium ${path === href ? "bg-primary font-bold" : "hover:bg-white/10"}`}>{label}</Link>
          ))}
        </nav>
        <Link href="/" className="mt-auto text-sm text-blue-200">← Back to store</Link>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-4 shadow-sm md:px-8">
          <h1 className="text-xl font-extrabold md:text-2xl">{title}</h1>
          <span className="flex items-center gap-3 text-sm font-medium">
            <span title={dataSourceDetail} className={`rounded-full px-3 py-1 text-xs font-bold ${sourceBadge.cls}`}>{sourceBadge.label}</span>
            <span className="hidden sm:inline">🔔 👤 Raj ({kind === "admin" ? "Admin" : "Seller"})</span>
          </span>
        </div>
        {syncMessage && <p className="mx-4 mt-3 rounded-lg bg-amber-50 p-3 text-sm font-medium text-amber-900 md:mx-8">{syncMessage}</p>}
        <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3 md:hidden">
          {nav.map(([label, href]) => <Link key={href} href={href} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${path === href ? "bg-primary text-white" : "bg-white"}`}>{label}</Link>)}
        </nav>
        <main className="px-4 py-4 md:px-8 md:py-6">{children}</main>
      </div>
    </div>
  );
}
export function Stat({ label, value, sub, color = "#1D4ED8" }: { label: string; value: string; sub: string; color?: string }) {
  return <div className="rounded-2xl border border-line bg-white p-5 shadow-sm" style={{ borderLeft: `8px solid ${color}` }}>
    <p className="text-xs font-bold tracking-wide text-muted">{label}</p>
    <p className="mt-1 text-3xl font-extrabold">{value}</p><p className="mt-1 text-sm font-medium text-success">{sub}</p></div>;
}
export function BarChart({ title, data }: { title: string; data: number[] }) {
  const max = Math.max(...data, 1);
  return <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
    <h3 className="mb-4 font-bold">{title}</h3>
    <div className="flex h-52 items-end gap-2 sm:gap-4">
      {data.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2">
        <span className="text-xs font-semibold text-muted">{inr(v)}</span>
        <div className={`w-full max-w-[52px] rounded-t-lg ${i === 5 ? "bg-accent" : "bg-primary"}`} style={{ height: `${Math.max(8, (v / max) * 150)}px` }} />
        <span className="text-xs text-muted">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span></div>)}
    </div></div>;
}
export const tableWrap = "overflow-x-auto rounded-2xl border border-line bg-white shadow-sm";
export const th = "bg-soft px-4 py-3 text-left text-sm font-bold whitespace-nowrap";
export const td = "px-4 py-3 text-sm whitespace-nowrap border-t border-line";
export const btnPrimary = "rounded-lg bg-primary px-5 py-2.5 font-bold text-white hover:brightness-110";
export const btnAccent = "rounded-lg bg-accent px-5 py-2.5 font-bold text-ink hover:brightness-95";
export const btnGhost = "rounded-lg border-[1.5px] border-line bg-white px-4 py-2 font-semibold text-primary";
