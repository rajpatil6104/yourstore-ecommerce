"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { DashboardShell, Stat, btnPrimary } from "@/components/dashboard";
import { Field, inputCls } from "@/components/ui";
import { inr } from "@/lib/types";
export default function Page() {
  const { state, setState, dataSourceDetail, supabaseOn } = useStore();
  const [form, setForm] = useState(state.settings);
  const [msg, setMsg] = useState("");
  const codTotal = state.orders.filter((o) => o.payment === "Cash on Delivery").reduce((a, o) => a + o.total, 0);
  const upiTotal = state.orders.filter((o) => o.payment === "UPI").reduce((a, o) => a + o.total, 0);
  return <DashboardShell kind="admin" title="Settings & Payments">
    {msg && <p className="mb-4 rounded-xl bg-green-50 p-4 font-medium text-success">{msg}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">Store Settings</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Store name"><input value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className={inputCls} /></Field></div>
          <Field label="Support email"><input value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} className={inputCls} /></Field>
          <Field label="Support / WhatsApp number"><input value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} className={inputCls} /></Field>
          <Field label="Free delivery above (₹)"><input type="number" value={form.freeDeliveryAbove} onChange={(e) => setForm({ ...form, freeDeliveryAbove: +e.target.value })} className={inputCls} /></Field>
          <Field label="Delivery charge below that (₹)"><input type="number" value={form.deliveryCharge} onChange={(e) => setForm({ ...form, deliveryCharge: +e.target.value })} className={inputCls} /></Field>
        </div>
        <div className="mt-5 space-y-3">
          <label className="flex items-center justify-between font-medium">Cash on Delivery (COD)
            <input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} className="h-5 w-5 accent-[#1D4ED8]" /></label>
          <label className="flex items-center justify-between font-medium">UPI Payments (gateway in Phase 2)
            <input type="checkbox" checked={form.upiEnabled} onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })} className="h-5 w-5 accent-[#1D4ED8]" /></label>
        </div>
        <button className={`mt-6 ${btnPrimary}`} onClick={() => { setState((s) => ({ ...s, settings: form })); setMsg("Settings saved — store name, delivery and payment options updated on the customer website."); }}>Save Settings</button>
        <p className="mt-4 text-sm text-muted">Database: {dataSourceDetail}</p>
      </section>
      <div className="space-y-4">
        <Stat label={supabaseOn ? "UPI COLLECTIONS" : "UPI COLLECTIONS (DEMO ORDERS)"} value={inr(upiTotal)} sub="Razorpay connects in Phase 2" />
        <Stat label="COD COLLECTIONS" value={inr(codTotal)} sub="Collect on delivery" color="#F59E0B" />
        <Stat label="PENDING SETTLEMENT" value="—" sub="Available after payment gateway setup" color="#DC2626" />
      </div>
    </div>
  </DashboardShell>;
}
