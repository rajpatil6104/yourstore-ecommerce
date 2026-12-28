"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { DashboardShell, tableWrap, th, td, btnAccent, btnGhost } from "@/components/dashboard";
import { Field, inputCls } from "@/components/ui";
import { slugify, type Category } from "@/lib/types";
const IMAGES = ["/images/headphones.jpg", "/images/smartphone.jpg", "/images/shoes.jpg", "/images/smartwatch.jpg", "/images/tshirt.jpg", "/images/mixer.jpg", "/images/backpack.jpg", "/images/skincare.jpg", "/images/hero.jpg"];
export default function AdminCategories() {
  const { state, setState } = useStore();
  const [form, setForm] = useState({ name: "", parentId: "", image: IMAGES[0], visible: true, showOnHome: true });
  const [editId, setEditId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const sorted = [...state.categories].sort((a, b) => (a.parentId || "").localeCompare(b.parentId || "") || a.sortOrder - b.sortOrder);
  const save = () => {
    if (form.name.trim().length < 2) return setMsg("Please enter a category name.");
    const slug = slugify(form.name);
    if (state.categories.some((c) => c.slug === slug && c.id !== editId)) return setMsg("A category with this name already exists.");
    if (editId) {
      setState((s) => ({ ...s, categories: s.categories.map((c) => c.id === editId ? { ...c, name: form.name.trim(), slug, parentId: form.parentId || null, image: form.image, visible: form.visible, showOnHome: form.showOnHome } : c) }));
      setMsg(`Category "${form.name}" updated — check the customer website.`);
    } else {
      const siblings = state.categories.filter((c) => (c.parentId || "") === form.parentId);
      const cat: Category = { id: "c-" + Date.now(), name: form.name.trim(), slug, parentId: form.parentId || null, image: form.image, visible: form.visible, showOnHome: form.showOnHome, sortOrder: siblings.length + 1 };
      setState((s) => ({ ...s, categories: [...s.categories, cat] }));
      setMsg(`Category "${form.name}" created — it now appears in the customer menu${form.showOnHome && !form.parentId ? " and homepage" : ""}.`);
    }
    setForm({ name: "", parentId: "", image: IMAGES[0], visible: true, showOnHome: true }); setEditId(null);
  };
  const move = (cat: Category, dir: -1 | 1) => setState((s) => {
    const sibs = s.categories.filter((c) => c.parentId === cat.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
    const i = sibs.findIndex((c) => c.id === cat.id); const j = i + dir;
    if (j < 0 || j >= sibs.length) return s;
    const order = new Map(sibs.map((c, idx) => [c.id, idx + 1]));
    order.set(sibs[i].id, j + 1); order.set(sibs[j].id, i + 1);
    return { ...s, categories: s.categories.map((c) => order.has(c.id) ? { ...c, sortOrder: order.get(c.id)! } : c) };
  });
  return <DashboardShell kind="admin" title="Categories — Create & Manage Your Own">
    <p className="text-muted">You decide the categories. Add, edit, hide and reorder them anytime — the customer website updates automatically.</p>
    {msg && <p className="mt-4 rounded-xl bg-green-50 p-4 font-medium text-success">{msg}</p>}
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div className={tableWrap}><table className="w-full text-[13px] [&_td]:px-2.5 [&_th]:px-2.5">
        <thead><tr><th className={th}>Category</th><th className={th}>Type</th><th className={th}>Products</th><th className={th}>Visible</th><th className={th}>Order</th><th className={th}>Actions</th></tr></thead>
        <tbody>{sorted.map((c) => (
          <tr key={c.id}>
            <td className={td}><span className="flex items-center gap-3"><img loading="lazy" decoding="async" src={c.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
              <span className={c.parentId ? "pl-2 whitespace-normal" : "font-bold whitespace-normal"}>{c.parentId ? "↳ " : ""}{c.name}</span></span></td>
            <td className={td}>{c.parentId ? `Sub of ${state.categories.find((x) => x.id === c.parentId)?.name}` : "Main"}</td>
            <td className={td}>{state.products.filter((p) => p.categoryId === c.id).length}</td>
            <td className={td}>{c.visible ? "Yes" : "Hidden"}</td>
            <td className={td}><button onClick={() => move(c, -1)} className="mr-1 rounded bg-soft px-2 py-1 font-bold">↑</button>
              <button onClick={() => move(c, 1)} className="rounded bg-soft px-2 py-1 font-bold">↓</button></td>
            <td className={td}><div className="flex flex-wrap gap-x-2 gap-y-1">
              <button className="font-semibold text-primary" onClick={() => { setEditId(c.id); setForm({ name: c.name, parentId: c.parentId || "", image: c.image, visible: c.visible, showOnHome: c.showOnHome }); }}>Edit</button>
              <button className="font-semibold text-primary" onClick={() => setState((s) => ({ ...s, categories: s.categories.map((x) => x.id === c.id ? { ...x, visible: !x.visible } : x) }))}>{c.visible ? "Hide" : "Show"}</button>
              <button className="font-semibold text-offer" onClick={() => { if (confirm(`Delete category "${c.name}"? Products in it will stay but lose this category.`)) setState((s) => ({ ...s, categories: s.categories.filter((x) => x.id !== c.id && x.parentId !== c.id) })); }}>Delete</button>
            </div></td>
          </tr>))}</tbody></table></div>
      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">{editId ? "Edit Category" : "Create New Category"}</h2>
        <div className="mt-4 space-y-4">
          <Field label="Category name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Toys & Games" className={inputCls} /></Field>
          <Field label="Parent category"><select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className={inputCls}>
            <option value="">None (main category)</option>
            {state.categories.filter((c) => !c.parentId && c.id !== editId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Category image"><select value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls}>
            {IMAGES.map((i) => <option key={i} value={i}>{i.split("/").pop()}</option>)}</select></Field>
          <img loading="lazy" decoding="async" src={form.image} alt="Category preview" className="h-32 w-full rounded-xl object-cover" />
          <label className="flex items-center justify-between font-medium">Show on homepage
            <input type="checkbox" checked={form.showOnHome} onChange={(e) => setForm({ ...form, showOnHome: e.target.checked })} className="h-5 w-5 accent-[#1D4ED8]" /></label>
          <label className="flex items-center justify-between font-medium">Visible in menu
            <input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} className="h-5 w-5 accent-[#1D4ED8]" /></label>
          <button onClick={save} className={`w-full ${btnAccent}`}>{editId ? "Save Category" : "Create Category"}</button>
          {editId && <button onClick={() => { setEditId(null); setForm({ name: "", parentId: "", image: IMAGES[0], visible: true, showOnHome: true }); }} className={`w-full ${btnGhost}`}>Cancel edit</button>}
        </div>
      </section>
    </div>
    <p className="mt-4 text-sm text-muted">Tip: start with 6–8 main categories. You can add more later without redesigning the website. Image upload connects with Supabase Storage in Phase 2 — for now pick from the demo images.</p>
  </DashboardShell>;
}
