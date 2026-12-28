"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Shell, Field, inputCls } from "@/components/ui";
export default function LoginPage() {
  const { state, setState, supabaseOn } = useStore();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const signIn = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/^[6-9]\d{9}$/.test(email)) return setError("Enter a valid email or 10-digit mobile number.");
    setState((s) => ({ ...s, user: { name: name.trim() || "Raj", email } }));
    router.push("/account");
  };
  return <Shell><div className="mx-auto mt-10 max-w-[500px] rounded-3xl border border-line bg-white p-6 shadow-sm md:p-10">
    <h1 className="text-3xl font-extrabold">Welcome Back</h1>
    <p className="mt-1 text-muted">Sign in to continue shopping</p>
    <div className="mt-6 space-y-4">
      <Field label="Your name"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className={inputCls} /></Field>
      <Field label="Mobile number / Email"><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter mobile number or email" className={inputCls} /></Field>
      <Field label="Password"><input type="password" placeholder="Enter password (demo — not stored)" className={inputCls} /></Field>
    </div>
    {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-offer">{error}</p>}
    <button onClick={signIn} className="mt-6 w-full rounded-lg bg-accent py-3.5 font-bold text-ink">Sign In</button>
    <p className="my-4 text-center text-sm text-muted">— or —</p>
    <button onClick={signIn} className="w-full rounded-lg border-[1.5px] border-line py-3.5 font-bold text-primary">Continue with OTP</button>
    <p className="mt-5 text-center text-sm text-muted">
      {supabaseOn ? "Supabase database is connected; login is still demo (saved on this device) until Supabase Auth is wired — see README." : "Demo login (saved on this device). Real login connects with Supabase Auth — see README."}
    </p>
    <p className="mt-3 text-center font-semibold text-primary">New to {state.settings.storeName}? Create your account</p>
  </div></Shell>;
}
