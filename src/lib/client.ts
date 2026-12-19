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

/** Fetch + optional polling. Keeps previous data while refreshing. */
export function useApi<T>(url: string | null, pollMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<HttpError | null>(null);
  const [loading, setLoading] = useState(!!url);
  const alive = useRef(true);

  const load = useCallback((): Promise<void> => {
    if (!url) return Promise.resolve();
    return api<T>(url).then(
      (d) => {
        if (!alive.current) return;
        setData(d);
        setError(null);
        setLoading(false);
      },
      (e: HttpError) => {
        if (!alive.current) return;
        setError(e);
        setLoading(false);
      },
    );
  }, [url]);

  useEffect(() => {
    alive.current = true;
    const first = setTimeout(load, 0);
    const id = pollMs ? setInterval(() => document.visibilityState === "visible" && load(), pollMs) : undefined;
    return () => {
      alive.current = false;
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load, pollMs]);

  return { data, error, loading, reload: load, setData };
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
