"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/client";
import Link from "next/link";
import { ButtonLink, cx, warmProps } from "./ui";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

/** The signed-in organizer, or null. `loading` is true until the first answer. */
export function useSessionUser() {
  const { data, loading, reload } = useApi<{ user: SessionUser | null }>("/api/auth/me");
  return { user: data?.user ?? null, loading: loading || !data, reload };
}

/** Sign in / My events + account menu, shown in every page header. */
export function AccountNav({ next, className }: { next?: string; className?: string }) {
  const { user, loading } = useSessionUser();
  const [open, setOpen] = useState(false);

  if (loading) return <span className={cx("h-9 w-20", className)} aria-hidden />;

  if (!user)
    return (
      <ButtonLink href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} variant="soft" size="sm" className={className}>
        Organizer sign in
      </ButtonLink>
    );

  async function signOut() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    // A full reload on purpose: every page drops its signed-in state at once.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <div className={cx("relative z-50 flex items-center gap-2", className)}>
      <ButtonLink href="/dashboard" variant="soft" size="sm">
        My events
      </ButtonLink>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Account menu"
        className="grid size-9 place-items-center rounded-full bg-primary font-display text-sm font-extrabold text-primary-ink"
      >
        {user.name.trim().charAt(0).toUpperCase() || "?"}
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="absolute right-0 top-11 z-50 w-60 rounded-2xl border border-line p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)]"
            // Solid, not glass: the theme's base colour with the strong surface tint on top,
            // so page content never shows through the menu.
            style={{ background: "linear-gradient(var(--t-surface-strong), var(--t-surface-strong)), var(--t-bg3)" }}
          >
            <div className="mb-1 border-b border-line px-3 pb-3 pt-2">
              <div className="truncate font-semibold">{user.name}</div>
              <div className="truncate text-xs text-muted">{user.email}</div>
            </div>
            <Link href="/dashboard" {...warmProps("/dashboard")} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-surface-strong">🗂️ My events</Link>
            <Link href="/create" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-surface-strong">✨ New event</Link>
            <button type="button" onClick={signOut} className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-surface-strong">
              👋 Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
