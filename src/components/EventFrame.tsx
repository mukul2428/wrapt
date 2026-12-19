"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api, useApi, type EventView } from "@/lib/client";
import { ToastProvider } from "./fx";
import { Logo } from "./Logo";
import type { SceneLevel } from "./scenes/FestiveScene";
import { ThemeShell } from "./ThemeShell";
import { ButtonLink, Empty, Spinner } from "./ui";

/**
 * Loads the event, exchanges ?t= / ?k= links for cookies, applies the event theme,
 * and renders children with the loaded view.
 */
export function EventFrame({
  children,
  nav,
  scene = "ambient",
}: {
  children: (v: EventView, reload: () => void) => ReactNode;
  nav?: (v: EventView) => ReactNode;
  scene?: SceneLevel;
}) {
  const { code } = useParams<{ code: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const t = params.get("t");
  const k = params.get("k");
  const [claiming, setClaiming] = useState(!!(t || k));
  const { data, error, reload } = useApi<EventView>(claiming ? null : `/api/events/${code}`, 15_000);

  useEffect(() => {
    if (!t && !k) return;
    api(`/api/events/${code}/claim`, { body: { t: t ?? undefined, k: k ?? undefined } })
      .catch(() => {})
      .finally(() => {
        const next = new URLSearchParams(params);
        next.delete("t");
        next.delete("k");
        router.replace(`${window.location.pathname}${next.size ? `?${next}` : ""}`);
        setClaiming(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error && !data)
    return (
      <ThemeShell occasion="anyday">
        <div className="mx-auto max-w-md px-5 pt-24">
          <Empty emoji="🧐" title="Hmm, that link didn't work">{error.message}</Empty>
          <div className="text-center">
            <ButtonLink href="/">Go home</ButtonLink>
          </div>
        </div>
      </ThemeShell>
    );

  if (!data)
    return (
      <ThemeShell occasion="anyday" density={0.4} scene="none">
        <div className="grid min-h-screen place-items-center">
          <div className="flex items-center gap-3 text-muted">
            <Spinner /> Unwrapping…
          </div>
        </div>
      </ThemeShell>
    );

  return (
    <ThemeShell occasion={data.event.occasion} brandColor={data.event.brandColor || null} density={0.7} scene={scene} ground>
      <ToastProvider>
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
          <Logo brandName={data.event.brandName} brandLogo={data.event.brandLogo} href={`/e/${code}`} />
          <div className="flex items-center gap-2">{nav?.(data)}</div>
        </header>
        {children(data, reload)}
      </ToastProvider>
    </ThemeShell>
  );
}
