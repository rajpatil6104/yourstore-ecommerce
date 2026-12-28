"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { updateOrderStatus } from "@/lib/supabase-data";
import { tableWrap, th, td, btnAccent, btnGhost, btnPrimary } from "@/components/dashboard";
import { Field, inputCls } from "@/components/ui";
import { inr, slugify, type Order, type Product } from "@/lib/types";
const IMAGES = ["/images/headphones.jpg", "/images/smartphone.jpg", "/images/shoes.jpg", "/images/smartwatch.jpg", "/images/tshirt.jpg", "/images/mixer.jpg", "/images/backpack.jpg", "/images/skincare.jpg", "/images/hero.jpg"];
const blank = { name: "", categoryId: "", price: "", mrp: "", stock: "", sku: "", image: IMAGES[0], description: "", status: "live" as "live" | "draft" };

export function ProductManager({ showAddForm = true }: { showAddForm?: boolean }) {
  const { state, setState } = useStore();
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const save = () => {
    const price = +form.price, mrp = +form.mrp || price, stock = +form.stock || 0;
    if (form.name.trim().length < 3) return setMsg("Please enter a product name.");
    if (!form.categoryId) return setMsg("Please select a category (create one in Admin → Categories first if needed).");
    if (!(price > 0)) return setMsg("Please enter a valid selling price.");
    if (editId) {
      setState((s) => ({ ...s, products: s.products.map((p) => p.id === editId ? { ...p, name: form.name.trim(), slug: slugify(form.name), categoryId: form.categoryId, price, mrp, stock, sku: form.sku || p.sku, image: form.image, description: form.description, status: form.status } : p) }));
      setMsg(`Product "${form.name}" updated.`);
    } else {
      const p: Product = { id: "p-" + Date.now(), name: form.name.trim(), slug: slugify(form.name) + "-" + Date.now().toString().slice(-4), categoryId: form.categoryId, price, mrp, stock, sku: form.sku || "YS-" + Date.now().toString().slice(-6), image: form.image, rating: 4.0, ratingsCount: 0, description: form.description || "Product details coming soon.", status: form.status, deal: false, bestseller: false };
      setState((s) => ({ ...s, products: [p, ...s.products] }));
      setMsg(`Product "${form.name}" added${form.status === "live" ? " and live on the store" : " as draft"}.`);
    }
    setForm(blank); setEditId(null);
  };
  const list = state.products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));
  return <div>
    {msg && <p className="mb-4 rounded-xl bg-green-50 p-4 font-medium text-success">{msg}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name or SKU…" className={`${inputCls} mb-4 max-w-md`} />
        <div className={tableWrap}><table className="w-full">
          <thead><tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Status</th><th className={th}>Actions</th></tr></thead>
          <tbody>{list.map((p) => <tr key={p.id}>
            <td className={td}><span className="flex items-center gap-3"><img loading="lazy" decoding="async" src={p.image} alt="" className="h-11 w-11 rounded-lg object-cover" /><span><b>{p.name}</b><br /><span className="text-muted">{p.sku}</span></span></span></td>
            <td className={td}>{state.categories.find((c) => c.id === p.categoryId)?.name || "—"}</td>
            <td className={td}>{inr(p.price)}</td>
            <td className={`${td} ${p.stock === 0 ? "font-bold text-offer" : p.stock <= 15 ? "font-bold text-accent" : ""}`}>{p.stock}</td>
            <td className={td}>{p.status === "live" ? "Live" : "Draft"}</td>
            <td className={td}><div className="flex gap-2">
              <button className="font-semibold text-primary" onClick={() => { setEditId(p.id); setForm({ name: p.name, categoryId: p.categoryId, price: String(p.price), mrp: String(p.mrp), stock: String(p.stock), sku: p.sku, image: p.image, description: p.description, status: p.status }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button className="font-semibold text-primary" onClick={() => setState((s) => ({ ...s, products: s.products.map((x) => x.id === p.id ? { ...x, status: x.status === "live" ? "draft" : "live" } : x) }))}>{p.status === "live" ? "Hide" : "Publish"}</button>
              <button className="font-semibold text-offer" onClick={() => { if (confirm(`Delete "${p.name}"?`)) setState((s) => ({ ...s, products: s.products.filter((x) => x.id !== p.id) })); }}>Delete</button>
            </div></td></tr>)}</tbody></table></div>
        <p className="mt-3 text-sm text-muted">Demo catalogue — replace with your real products and photos.</p>
      </div>
      {showAddForm && <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">{editId ? "Edit Product" : "Add Product"}</h2>
        <div className="mt-4 space-y-4">
          <Field label="Product name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wireless Headphones" className={inputCls} /></Field>
          <Field label="Category (created in Admin)"><select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputCls}>
            <option value="">Select category</option>
            {state.categories.map((c) => <option key={c.id} value={c.id}>{c.parentId ? `↳ ${c.name}` : c.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Selling price (₹)"><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1999" className={inputCls} /></Field>
            <Field label="MRP (₹)"><input type="number" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} placeholder="2999" className={inputCls} /></Field>
            <Field label="Stock quantity"><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="100" className={inputCls} /></Field>
            <Field label="SKU"><input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="YS-XXX-001" className={inputCls} /></Field>
          </div>
          <Field label="Product image"><select value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls}>
            {IMAGES.map((i) => <option key={i} value={i}>{i.split("/").pop()}</option>)}</select></Field>
          <img loading="lazy" decoding="async" src={form.image} alt="Product preview" className="h-36 w-full rounded-xl object-cover" />
          <Field label="Description"><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Features, warranty, what's in the box…" rows={3} className={inputCls} /></Field>
          <Field label="Status"><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "live" | "draft" })} className={inputCls}>
            <option value="live">Live</option><option value="draft">Draft</option></select></Field>
          <button onClick={save} className={`w-full ${btnAccent}`}>{editId ? "Save Product" : "Publish Product"}</button>
          {editId && <button onClick={() => { setEditId(null); setForm(blank); }} className={`w-full ${btnGhost}`}>Cancel edit</button>}
          <p className="text-xs text-muted">Photo upload connects with Supabase Storage in Phase 2.</p>
        </div>
      </section>}
    </div>
  </div>;
}

export function OrdersManager() {
  const { state, setState, supabaseOn, ordersLoading, ordersError, refreshOrders } = useStore();
  const [filter, setFilter] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const changeStatus = async (order: Order, status: Order["status"]) => {
    const prev = order.status;
    setState((s) => ({ ...s, orders: s.orders.map((x) => x.id === order.id ? { ...x, status } : x) }));
    if (!supabaseOn) { setMsg({ ok: true, text: `Demo mode: order ${order.id} is now "${status}" on this device.` }); return; }
    const res = await updateOrderStatus(order, status);
    if (!res.ok) {
      setState((s) => ({ ...s, orders: s.orders.map((x) => x.id === order.id ? { ...x, status: prev } : x) }));
    }
    setMsg({ ok: res.ok, text: res.message });
  };
  const statuses: Order["status"][] = ["New", "Packed", "Shipped", "Delivered", "Cancelled"];
  const list = state.orders.filter((o) => filter === "All" || o.status === filter);
  return <div>
    {supabaseOn && <p className="mb-4 text-sm text-muted">Showing all orders from the Supabase database.</p>}
    {!supabaseOn && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">Demo mode — sample demo orders on this device.</p>}
    {ordersError && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-offer">{ordersError} <button onClick={() => void refreshOrders()} className="font-bold underline">Retry</button></p>}
    {msg && <p className={`mb-4 rounded-xl p-3 text-sm font-medium ${msg.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-offer"}`}>{msg.text}</p>}
    {supabaseOn && ordersLoading && state.orders.length === 0 && <p className="mb-4 rounded-2xl bg-white p-8 text-center shadow-sm">Loading orders from Supabase…</p>}
    <div className="mb-4 flex flex-wrap gap-2">
      {["All", ...statuses].map((s) => <button key={s} onClick={() => setFilter(s)}
        className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === s ? "bg-primary text-white" : "bg-white"}`}>{s}{s !== "All" ? ` (${state.orders.filter((o) => o.status === s).length})` : ""}</button>)}
    </div>
    <div className={tableWrap}><table className="w-full">
      <thead><tr><th className={th}>Order ID</th><th className={th}>Date</th><th className={th}>Customer</th><th className={th}>Amount</th><th className={th}>Payment</th><th className={th}>Status</th><th className={th}>Action</th></tr></thead>
      <tbody>{list.map((o) => <>
        <tr key={o.id}>
          <td className={`${td} font-bold`}>#{o.id}</td><td className={td}>{o.date}</td><td className={td}>{o.customer}</td>
          <td className={td}>{inr(o.total)}</td><td className={td}>{o.payment}</td>
          <td className={td}><select value={o.status} onChange={(e) => void changeStatus(o, e.target.value as Order["status"])}
            className="rounded-lg border border-line px-2 py-1.5 font-semibold">{statuses.map((s) => <option key={s}>{s}</option>)}</select></td>
          <td className={td}><button className="font-semibold text-primary" onClick={() => setOpenId(openId === o.id ? null : o.id)}>{openId === o.id ? "Hide" : "View"}</button></td>
        </tr>
        {openId === o.id && <tr key={o.id + "-d"}><td colSpan={7} className="border-t border-line bg-pagebg px-4 py-4 text-sm">
          <p><b>Deliver to:</b> {o.customer}, {o.address}, {o.city} {o.pin} • {o.mobile}</p>
          {o.items.map((i, idx) => <p key={idx} className="mt-1">{i.name} × {i.qty} — {inr(i.price * i.qty)}</p>)}
          <p className="mt-1 text-muted">Subtotal {inr(o.subtotal)} • Delivery {o.delivery === 0 ? "FREE" : inr(o.delivery)} • Discount {inr(o.discount)} • <b className="text-ink">Total {inr(o.total)}</b></p>
        </td></tr>}
      </>)}</tbody></table></div>
    {list.length === 0 && !ordersLoading && <p className="mt-4 rounded-2xl bg-white p-8 text-center shadow-sm">{supabaseOn && state.orders.length === 0 ? "No orders in the database yet." : "No orders with this status."}</p>}
  </div>;
}
export { btnPrimary };
