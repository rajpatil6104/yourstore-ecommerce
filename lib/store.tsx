"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { StoreState } from "./types";
import { seedState } from "./seed";
import { isSupabaseConfigured } from "./supabase";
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
interface Ctx {
  state: StoreState;
  setState: React.Dispatch<React.SetStateAction<StoreState>>;
  ready: boolean;
  supabaseOn: boolean;
  dataSource: DataSource;
  dataSourceDetail: string;
  syncMessage: string;
}
const StoreCtx = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setStateRaw] = useState<StoreState>(seedState);
  const [ready, setReady] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>(isSupabaseConfigured ? "demo-fallback" : "demo-local");
  const [dataSourceDetail, setDataSourceDetail] = useState(
    isSupabaseConfigured ? "Checking Supabase catalogue…" : "Supabase env vars not set — demo/local mode.");
  const [syncMessage, setSyncMessage] = useState("");
  const stateRef = useRef(state);
  stateRef.current = state;
  const suppressSync = useRef(true); // initial localStorage + Supabase loads are not "edits"

  const setState = useCallback<React.Dispatch<React.SetStateAction<StoreState>>>((action) => {
    const prev = stateRef.current;
    const next = typeof action === "function" ? (action as (s: StoreState) => StoreState)(prev) : action;
    stateRef.current = next;
    setStateRaw(next);
    if (!suppressSync.current && isSupabaseConfigured) {
      syncCatalogueDiff(prev, next).then((res) => {
        if (res) {
          setSyncMessage(res.message);
          (res.ok ? console.info : console.warn)("[YourStore Supabase]", res.message);
        }
      }).catch(() => { /* syncCatalogueDiff never throws; belt and braces */ });
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = { ...seedState, ...JSON.parse(raw) };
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
  }), [state, setState, ready, dataSource, dataSourceDetail, syncMessage]);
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
