"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicEvent, PublicPerson, Wishlist } from "./types";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: init?.body ? { "content-type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(res.status, (data as { error?: string }).error ?? "Request failed");
  return data as T;
}

/**
 * Per-tab memory of the last answer for each API url. It lives only in this
 * browser tab's JavaScript memory (never on a server or CDN), so one person's
 * data can never be shown to someone else. Cleared on sign-in/out (full reload).
 */
const memo = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

/** Fetch once and remember it; concurrent callers share the same request. */
function fetchMemo<T>(url: string, fresh = false): Promise<T> {
  let p = fresh ? undefined : (inflight.get(url) as Promise<T> | undefined);
  if (!p) {
    p = api<T>(url)
      .then((d) => {
        memo.set(url, d);
        return d;
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, p);
  }
  return p;
}

/** Warm the memory for a url (e.g. when a link is hovered) so the next page opens instantly. */
export function prefetchApi(url: string) {
  if (!inflight.has(url)) fetchMemo(url).catch(() => {});
}

/** Forget remembered answers, e.g. after an action that changes them. */
export function forgetApi(prefix = "") {
  for (const k of memo.keys()) if (k.startsWith(prefix)) memo.delete(k);
}

/**
 * Fetch + optional polling, stale-while-revalidate: a page opened before shows
 * its remembered data at once and refreshes it quietly in the background.
 */
export function useApi<T>(url: string | null, pollMs?: number) {
  const [data, setData] = useState<T | null>(() => (url ? ((memo.get(url) as T | undefined) ?? null) : null));
  const [error, setError] = useState<HttpError | null>(null);
  const [loading, setLoading] = useState(!!url && !memo.has(url));
  const alive = useRef(true);
  const [prevUrl, setPrevUrl] = useState(url);
  if (prevUrl !== url) {
    // The url changed (e.g. signed-in user became known): show what we remember for it.
    setPrevUrl(url);
    setData(url ? ((memo.get(url) as T | undefined) ?? null) : null);
    setLoading(!!url && !memo.has(url));
  }

  // `fresh` skips joining a request already in flight (used after the user changes something).
  const load = useCallback((fresh = false): Promise<void> => {
    if (!url) return Promise.resolve();
    return fetchMemo<T>(url, fresh).then(
      (d) => {
        if (!alive.current) return;
        setData(d);
        setError(null);
        setLoading(false);
      },
      (e: HttpError) => {
        if (!alive.current) return;
        if (e.status === 401 || e.status === 403 || e.status === 404) memo.delete(url);
        setError(e);
        setLoading(false);
      },
    );
  }, [url]);

  useEffect(() => {
    alive.current = true;
    const first = setTimeout(() => load(), 0);
    const id = pollMs ? setInterval(() => document.visibilityState === "visible" && load(), pollMs) : undefined;
    return () => {
      alive.current = false;
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load, pollMs]);

  const set = useCallback(
    (d: T | null | ((prev: T | null) => T | null)) =>
      setData((prev) => {
        const next = typeof d === "function" ? (d as (p: T | null) => T | null)(prev) : d;
        if (url && next) memo.set(url, next);
        return next;
      }),
    [url],
  );

  const reload = useCallback(() => load(true), [load]);
  return { data, error, loading, reload, setData: set };
}

/** The API urls a page link will need, so they can be fetched before the click. */
export function apiForHref(href: string): string[] {
  const path = href.split(/[?#]/)[0];
  if (path === "/dashboard") return ["/api/auth/me", "/api/my/events"];
  const m = path.match(/^\/e\/([^/]+)(\/(admin|reveal))?$/);
  if (!m) return [];
  const base = `/api/events/${m[1]}`;
  if (m[3] === "admin") return [base, `${base}/admin`];
  if (m[3] === "reveal") return [base, `${base}/reveal`];
  return [base, `${base}/me`];
}

// ---------- response shapes ----------

export interface Me extends PublicPerson {
  email: string;
  wishlist: Wishlist;
  giftStatus: GiftStatusT;
  hasGiftee: boolean;
  guessId: string | null;
  personalLink: string;
}

export type GiftStatusT = "none" | "picked" | "wrapped" | "delivered";

export interface EventView {
  event: PublicEvent;
  isAdmin: boolean;
  user: { name: string } | null;
  ai: boolean;
  me: Me | null;
}

export interface HintView {
  id: string;
  body: string;
  createdAt: string;
}

export interface MeView {
  giftee: (PublicPerson & { wishlist: Wishlist; wishlistFilled: boolean }) | null;
  giftStatus: GiftStatusT;
  sentHints: HintView[];
  receivedHints: HintView[];
  santaGiftStatus: GiftStatusT;
  guessId: string | null;
  candidates: PublicPerson[];
  stats: { total: number; wishlists: number };
}

export interface AIRes<T> {
  data: T;
  source: "ai" | "quick";
}

export function daysUntil(date: string): number {
  const d = new Date(date + "T00:00:00").getTime() - new Date(new Date().toDateString()).getTime();
  return Math.round(d / 86_400_000);
}

export function prettyDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}
