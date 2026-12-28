"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { DashboardShell, tableWrap, th, td, btnAccent } from "@/components/dashboard";
import { Field, inputCls } from "@/components/ui";
export default function Page() {
  const { state, setState } = useStore();
  const [code, setCode] = useState(""); const [percent, setPercent] = useState("10"); const [msg, setMsg] = useState("");
  return <DashboardShell kind="admin" title="Coupons">
    {msg && <p className="mb-4 rounded-xl bg-green-50 p-4 font-medium text-success">{msg}</p>}
    <div className={tableWrap}><table className="w-full">
      <thead><tr><th className={th}>Code</th><th className={th}>Discount</th><th className={th}>Active</th><th className={th}>Actions</th></tr></thead>
      <tbody>{state.coupons.map((c) => <tr key={c.id}><td className={`${td} font-bold`}>{c.code}</td><td className={td}>{c.percent}% off</td>
        <td className={td}>{c.active ? "Yes" : "No"}</td>
        <td className={td}><div className="flex gap-3">
          <button className="font-semibold text-primary" onClick={() => setState((s) => ({ ...s, coupons: s.coupons.map((x) => x.id === c.id ? { ...x, active: !x.active } : x) }))}>{c.active ? "Deactivate" : "Activate"}</button>
          <button className="font-semibold text-offer" onClick={() => setState((s) => ({ ...s, coupons: s.coupons.filter((x) => x.id !== c.id) }))}>Delete</button></div></td></tr>)}</tbody>
    </table></div>
    <section className="mt-6 max-w-xl rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold">Create Coupon</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Coupon code"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="FESTIVE20" className={inputCls} /></Field>
        <Field label="Discount %"><input type="number" min={1} max={90} value={percent} onChange={(e) => setPercent(e.target.value)} className={inputCls} /></Field>
      </div>
      <button className={`mt-5 ${btnAccent}`} onClick={() => {
        if (code.trim().length < 3 || !(+percent > 0)) return setMsg("Enter a code and a valid discount %.");
        setState((s) => ({ ...s, coupons: [{ id: "cp-" + Date.now(), code: code.trim(), percent: +percent, active: true }, ...s.coupons] }));
        setCode(""); setMsg(`Coupon ${code} created — customers can use it in the cart.`);
      }}>🎟 Create Coupon</button>
    </section>
  </DashboardShell>;
}
