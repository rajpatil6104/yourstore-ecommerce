"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { DashboardShell, btnAccent } from "@/components/dashboard";
import { Field, inputCls } from "@/components/ui";
const IMAGES = ["/images/hero.jpg", "/images/headphones.jpg", "/images/smartphone.jpg", "/images/shoes.jpg", "/images/skincare.jpg"];
export default function Page() {
  const { state, setState } = useStore();
  const [form, setForm] = useState({ title: "", subtitle: "", image: IMAGES[0] });
  const [msg, setMsg] = useState("");
  return <DashboardShell kind="admin" title="Banners & Offers">
    {msg && <p className="mb-4 rounded-xl bg-green-50 p-4 font-medium text-success">{msg}</p>}
    <div className="space-y-4">
      {state.banners.map((b) => <div key={b.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <img loading="lazy" decoding="async" src={b.image} alt="" className="h-32 w-full rounded-xl object-cover sm:w-72" />
        <div className="flex-1"><p className="text-lg font-extrabold">{b.title}</p><p className="text-muted">{b.subtitle}</p>
          <span className={`mt-2 inline-block rounded-md px-2 py-1 text-xs font-bold text-white ${b.live ? "bg-success" : "bg-muted"}`}>{b.live ? "Live" : "Draft"}</span></div>
        <div className="flex gap-2">
          <button className="font-semibold text-primary" onClick={() => setState((s) => ({ ...s, banners: s.banners.map((x) => x.id === b.id ? { ...x, live: !x.live } : x) }))}>{b.live ? "Hide" : "Make Live"}</button>
          <button className="font-semibold text-offer" onClick={() => setState((s) => ({ ...s, banners: s.banners.filter((x) => x.id !== b.id) }))}>Delete</button>
        </div></div>)}
    </div>
    <section className="mt-6 max-w-2xl rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold">Create New Banner</h2>
      <div className="mt-4 space-y-4">
        <Field label="Banner title"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Festive Sale" className={inputCls} /></Field>
        <Field label="Subtitle"><input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Up to 50% off…" className={inputCls} /></Field>
        <Field label="Image"><select value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls}>{IMAGES.map((i) => <option key={i} value={i}>{i.split("/").pop()}</option>)}</select></Field>
        <button className={btnAccent} onClick={() => {
          if (form.title.trim().length < 3) return setMsg("Please enter a banner title.");
          setState((s) => ({ ...s, banners: [{ id: "b-" + Date.now(), title: form.title.trim(), subtitle: form.subtitle, image: form.image, live: true }, ...s.banners.map((b) => ({ ...b, live: false }))] }));
          setForm({ title: "", subtitle: "", image: IMAGES[0] }); setMsg("Banner created and live on the homepage hero.");
        }}>➕ Create Banner (Live)</button>
      </div>
    </section>
  </DashboardShell>;
}
