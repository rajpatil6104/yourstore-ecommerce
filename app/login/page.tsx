"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Shell, Field, inputCls } from "@/components/ui";

export default function LoginPage() {
  const { state, setState, supabaseOn, authUser, authLoading, signIn, signUp, signOut } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const destination = (role?: string) => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && /^\/(admin|seller|account)(\/|$)/.test(next)) return next;
    return role === "admin" ? "/admin" : role === "seller" ? "/seller" : "/account";
  };

  const submit = async () => {
    setError(""); setNotice("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (!supabaseOn) {
      // Demo mode only (no Supabase env): local, clearly labelled.
      setState((s) => ({ ...s, user: { name: name.trim() || "Raj", email: email.trim() } }));
      router.push("/account");
      return;
    }
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (mode === "register" && !name.trim()) return setError("Enter your name to create an account.");
    setBusy(true);
    const res = mode === "signin" ? await signIn(email, password) : await signUp(name, email, password);
    setBusy(false);
    if (!res.ok) return setError(res.message ?? "Something went wrong. Please try again.");
    if (res.needsConfirmation) { setNotice(res.message ?? "Confirm your email, then sign in."); setMode("signin"); return; }
    router.push(destination(res.role));
  };

  if (supabaseOn && authLoading) {
    return <Shell><div className="mx-auto mt-10 max-w-[500px] rounded-3xl border border-line bg-white p-10 text-center shadow-sm">
      <p className="font-semibold text-muted">Checking your session…</p></div></Shell>;
  }

  if (supabaseOn && authUser) {
    return <Shell><div className="mx-auto mt-10 max-w-[500px] rounded-3xl border border-line bg-white p-6 shadow-sm md:p-10">
      <h1 className="text-3xl font-extrabold">You are signed in</h1>
      <p className="mt-2 text-muted">{authUser.name} • {authUser.email}</p>
      <p className="mt-1"><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary">Role: {authUser.role}</span></p>
      <div className="mt-6 space-y-3">
        {(authUser.role === "admin" || authUser.role === "seller") &&
          <Link href={authUser.role === "admin" ? "/admin" : "/seller"} className="block w-full rounded-lg bg-accent py-3.5 text-center font-bold text-ink">
            Go to {authUser.role === "admin" ? "Admin Panel" : "Seller Dashboard"}</Link>}
        <Link href="/account" className="block w-full rounded-lg border-[1.5px] border-line py-3.5 text-center font-bold text-primary">My Account</Link>
        <button onClick={async () => { await signOut(); router.push("/"); }}
          className="w-full rounded-lg py-3 font-bold text-offer">Sign Out</button>
      </div>
    </div></Shell>;
  }

  return <Shell><div className="mx-auto mt-10 max-w-[500px] rounded-3xl border border-line bg-white p-6 shadow-sm md:p-10">
    <h1 className="text-3xl font-extrabold">{mode === "signin" ? "Welcome Back" : "Create Account"}</h1>
    <p className="mt-1 text-muted">{mode === "signin" ? "Sign in to continue shopping" : `Join ${state.settings.storeName}`}</p>
    {!supabaseOn && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm font-medium text-amber-900">
      Demo mode — Supabase is not configured, so this login is saved only on this device.</p>}
    <div className="mt-6 space-y-4">
      {mode === "register" && <Field label="Your name">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className={inputCls} autoComplete="name" /></Field>}
      <Field label="Email">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className={inputCls} autoComplete="email" /></Field>
      <Field label="Password">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder={supabaseOn ? "Enter password" : "Demo — not stored"} className={inputCls}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} /></Field>
    </div>
    {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-offer">{error}</p>}
    {notice && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-success">{notice}</p>}
    <button onClick={() => void submit()} disabled={busy}
      className="mt-6 w-full rounded-lg bg-accent py-3.5 font-bold text-ink disabled:opacity-60">
      {busy ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Account"}</button>
    <p className="mt-5 text-center text-sm text-muted">
      {supabaseOn ? "Secure login powered by Supabase Auth." : "Real login activates when Supabase env vars are set — see README."}
    </p>
    <button onClick={() => { setMode(mode === "signin" ? "register" : "signin"); setError(""); setNotice(""); }}
      className="mt-3 w-full text-center font-semibold text-primary">
      {mode === "signin" ? `New to ${state.settings.storeName}? Create your account` : "Already have an account? Sign in"}
    </button>
  </div></Shell>;
}
