"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { StoreState } from "./types";
import { seedState } from "./seed";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import { fetchCatalogue, syncCatalogueDiff, type DataSource } from "./supabase-data";

/**
 * Data layer (Phase 2): demo seed + localStorage for cart/wishlist/orders/user,
 * with the catalogue (categories, products, banners, coupons, settings)
 * loaded from Supabase when env vars are configured.
 *
 * - Supabase catalogue non-empty  -> it replaces the demo catalogue.
 * - Supabase empty / error / unset -> demo seed stays, `dataSource` says so
 *   honestly ("demo-fallback" / "demo-local") and the admin/seller shell
 *   shows a badge. The site never breaks because the DB is empty.
 * - Admin/seller catalogue edits are diffed and attempted against Supabase;
 *   until admin login exists RLS rejects them and `syncMessage` explains the
 *   change is local-only. Cart/wishlist always stay on this device.
 */
const KEY = "yourstore-v1";
export type Role = "customer" | "seller" | "admin";
export interface AuthUser { id: string; email: string; name: string; role: Role; }
export interface AuthResult { ok: boolean; message?: string; role?: Role; needsConfirmation?: boolean; }
const friendlyAuthError = (m: string) =>
  /invalid login credentials/i.test(m) ? "Wrong email or password. Please check and try again."
  : /email not confirmed/i.test(m) ? "Your email is not confirmed yet. Open the confirmation link sent to your inbox, then sign in."
  : /user already registered/i.test(m) ? "An account with this email already exists. Sign in instead."
  : /password should be at least/i.test(m) ? "Password is too short — use at least 6 characters."
  : m;
interface Ctx {
  state: StoreState;
  setState: React.Dispatch<React.SetStateAction<StoreState>>;
  ready: boolean;
  supabaseOn: boolean;
  dataSource: DataSource;
  dataSourceDetail: string;
  syncMessage: string;
  authUser: AuthUser | null;
  authLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}
const StoreCtx = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setStateRaw] = useState<StoreState>(seedState);
  const [ready, setReady] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>(isSupabaseConfigured ? "demo-fallback" : "demo-local");
  const [dataSourceDetail, setDataSourceDetail] = useState(
    isSupabaseConfigured ? "Checking Supabase catalogue…" : "Supabase env vars not set — demo/local mode.");
  const [syncMessage, setSyncMessage] = useState("");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const authRef = useRef<AuthUser | null>(null);
  authRef.current = authUser;
  const stateRef = useRef(state);
  stateRef.current = state;
  const suppressSync = useRef(true); // initial localStorage + Supabase loads are not "edits"

  const setState = useCallback<React.Dispatch<React.SetStateAction<StoreState>>>((action) => {
    const prev = stateRef.current;
    const next = typeof action === "function" ? (action as (s: StoreState) => StoreState)(prev) : action;
    stateRef.current = next;
    setStateRaw(next);
    if (!suppressSync.current && isSupabaseConfigured) {
      syncCatalogueDiff(prev, next, authRef.current ? { email: authRef.current.email, role: authRef.current.role } : null).then((res) => {
        if (res) {
          setSyncMessage(res.message);
          (res.ok ? console.info : console.warn)("[YourStore Supabase]", res.message);
        }
      }).catch(() => { /* syncCatalogueDiff never throws; belt and braces */ });
    }
  }, []);

  // --- Supabase Auth: session + own profile (role) -------------------------
  const loadProfile = useCallback(async (id: string, email: string, fallbackName: string): Promise<AuthUser> => {
    const sb = getSupabase();
    let profile: { name?: string | null; email?: string | null; role?: string | null } | null = null;
    if (sb) {
      const { data } = await sb.from("profiles").select("name,email,role").eq("id", id).maybeSingle();
      profile = data;
      if (!profile) {
        // First login: create own profile as customer (RLS insert-own-as-customer).
        const { data: inserted } = await sb.from("profiles")
          .insert({ id, email, name: fallbackName || null, role: "customer" })
          .select("name,email,role").maybeSingle();
        profile = inserted ?? { name: fallbackName, email, role: "customer" };
      }
    }
    const role: Role = profile?.role === "admin" || profile?.role === "seller" ? profile.role : "customer";
    return { id, email: profile?.email || email, name: profile?.name || fallbackName || email.split("@")[0], role };
  }, []);

  const applyAuth = useCallback((u: AuthUser | null) => {
    setAuthUser(u);
    // Keep state.user in sync for header/account/checkout prefill.
    const next = { ...stateRef.current, user: u ? { name: u.name, email: u.email } : null };
    stateRef.current = next; setStateRaw(next);
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) { setAuthLoading(false); return; }
    let cancelled = false;
    const handle = async (user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
      if (!user) { if (!cancelled) { applyAuth(null); setAuthLoading(false); } return; }
      const u = await loadProfile(user.id, user.email ?? "", String(user.user_metadata?.name ?? ""));
      if (!cancelled) { applyAuth(u); setAuthLoading(false); }
    };
    sb.auth.getSession().then(({ data }) => handle(data.session?.user ?? null)).catch(() => { if (!cancelled) setAuthLoading(false); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => { void handle(session?.user ?? null); });
    return () => { cancelled = true; sub.subscription.unsubscribe(); };
  }, [applyAuth, loadProfile]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const sb = getSupabase();
    if (!sb) return { ok: false, message: "Supabase is not configured — demo login only." };
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) return { ok: false, message: friendlyAuthError(error?.message ?? "Sign in failed.") };
    const u = await loadProfile(data.user.id, data.user.email ?? email, String(data.user.user_metadata?.name ?? ""));
    applyAuth(u);
    return { ok: true, role: u.role };
  }, [applyAuth, loadProfile]);

  const signUp = useCallback(async (name: string, email: string, password: string): Promise<AuthResult> => {
    const sb = getSupabase();
    if (!sb) return { ok: false, message: "Supabase is not configured — demo login only." };
    const { data, error } = await sb.auth.signUp({
      email: email.trim(), password, options: { data: { name: name.trim() } },
    });
    if (error) return { ok: false, message: friendlyAuthError(error.message) };
    if (!data.session || !data.user) {
      return { ok: true, needsConfirmation: true, message: "Account created. Confirm your email using the link we sent, then sign in." };
    }
    const u = await loadProfile(data.user.id, data.user.email ?? email, name.trim());
    applyAuth(u);
    return { ok: true, role: u.role };
  }, [applyAuth, loadProfile]);

  const signOut = useCallback(async () => {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut().catch(() => { /* still clear locally */ });
    applyAuth(null);
  }, [applyAuth]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = { ...seedState, ...JSON.parse(raw), ...(isSupabaseConfigured ? { user: null } : {}) };
        stateRef.current = parsed;
        setStateRaw(parsed);
      }
    } catch { /* ignore */ }
    setReady(true);

    let cancelled = false;
    fetchCatalogue().then((res) => {
      if (cancelled) return;
      setDataSource(res.source);
      setDataSourceDetail(res.detail);
      console.info("[YourStore data source]", res.source, "—", res.detail);
      if (res.source === "supabase" && res.categories && res.products) {
        const productIds = new Set(res.products.map((p) => p.id));
        const next: StoreState = {
          ...stateRef.current,
          categories: res.categories,
          products: res.products,
          banners: res.banners?.length ? res.banners : stateRef.current.banners,
          coupons: res.coupons?.length ? res.coupons : stateRef.current.coupons,
          settings: res.settings ?? stateRef.current.settings,
          // cart/wishlist may reference demo product ids that no longer exist
          cart: stateRef.current.cart.filter((c) => productIds.has(c.productId)),
          wishlist: stateRef.current.wishlist.filter((id) => productIds.has(id)),
        };
        stateRef.current = next;
        setStateRaw(next);
      } else if (res.settings) {
        const next = { ...stateRef.current, settings: res.settings };
        stateRef.current = next;
        setStateRaw(next);
      }
      suppressSync.current = false;
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }, [state, ready]);
  const value = useMemo(() => ({
    state, setState, ready, supabaseOn: isSupabaseConfigured, dataSource, dataSourceDetail, syncMessage,
    authUser, authLoading, signIn, signUp, signOut,
  }), [state, setState, ready, dataSource, dataSourceDetail, syncMessage, authUser, authLoading, signIn, signUp, signOut]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
// helpers
export const cartCount = (s: StoreState) => s.cart.reduce((a, c) => a + c.qty, 0);
export function cartTotals(s: StoreState, couponCode?: string) {
  const subtotal = s.cart.reduce((sum, item) => {
    const p = s.products.find((x) => x.id === item.productId);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  const coupon = couponCode ? s.coupons.find((c) => c.active && c.code.toUpperCase() === couponCode.toUpperCase()) : undefined;
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const delivery = subtotal === 0 || subtotal - discount >= s.settings.freeDeliveryAbove ? 0 : s.settings.deliveryCharge;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery, coupon };
}
export function addToCart(setState: Ctx["setState"], productId: string, qty = 1) {
  setState((s) => {
    const existing = s.cart.find((c) => c.productId === productId);
    const cart = existing
      ? s.cart.map((c) => (c.productId === productId ? { ...c, qty: Math.min(10, c.qty + qty) } : c))
      : [...s.cart, { productId, qty }];
    return { ...s, cart };
  });
}
