"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { inr } from "@/lib/types";

export function DashboardShell({ kind, title, children }: { kind: "admin" | "seller"; title: string; children: React.ReactNode }) {
  const { state, dataSource, dataSourceDetail, syncMessage, supabaseOn, authUser, authLoading, signOut } = useStore();
  const router = useRouter();
  const sourceBadge = dataSource === "supabase"
    ? { label: "● Supabase catalogue", cls: "bg-green-100 text-green-800" }
    : dataSource === "demo-fallback"
      ? { label: "● Demo fallback (DB empty/error)", cls: "bg-amber-100 text-amber-800" }
      : { label: "● Demo/local mode", cls: "bg-gray-100 text-gray-700" };
  const path = usePathname();
  // Gate: with Supabase configured, admin/seller need a signed-in
  // admin/seller role. Demo mode (no env) stays open with the demo badge.
  if (supabaseOn && authLoading) {
    return <div className="flex min-h-screen items-center justify-center p-6">
      <p className="font-semibold text-muted">Checking your session…</p></div>;
  }
  if (supabaseOn && (!authUser || (authUser.role !== "admin" && authUser.role !== "seller"))) {
    return <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-[480px] rounded-3xl border border-line bg-white p-6 text-center shadow-sm md:p-10">
        <p className="text-4xl">🔒</p>
        <h1 className="mt-3 text-2xl font-extrabold">{kind === "admin" ? "Admin Panel" : "Seller Dashboard"}</h1>
        {authUser ? <>
          <p className="mt-2 text-muted">You are signed in as <b>{authUser.email}</b> with role
            “{authUser.role}”, which does not have {kind} access.</p>
          <p className="mt-2 text-sm text-muted">The store owner can promote this account with
            <code className="mx-1 rounded bg-soft px-1.5 py-0.5">supabase/make-admin.sql</code>.</p>
          <button onClick={async () => { await signOut(); router.push("/login"); }}
            className="mt-6 w-full rounded-lg bg-accent py-3.5 font-bold text-ink">Sign out &amp; use another account</button>
        </> : <>
          <p className="mt-2 text-muted">Sign in with an admin account to continue.</p>
          <Link href={`/login?next=/${kind}`}
            className="mt-6 block w-full rounded-lg bg-accent py-3.5 font-bold text-ink">Sign In</Link>
        </>}
        <Link href="/" className="mt-4 block font-semibold text-primary">← Back to store</Link>
      </div></div>;
  }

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
            {supabaseOn && authUser
              ? <span className="flex items-center gap-2"><span className="hidden max-w-[220px] truncate sm:inline">👤 {authUser.email} ({authUser.role})</span>
                  <button onClick={async () => { await signOut(); router.push("/login"); }}
                    className="rounded-lg border-[1.5px] border-line px-3 py-1.5 text-xs font-bold text-offer">Sign Out</button></span>
              : <span className="hidden sm:inline">👤 Demo ({kind === "admin" ? "Admin" : "Seller"})</span>}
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
