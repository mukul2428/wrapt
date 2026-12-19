"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type TapHandler = (x: number, y: number, el: HTMLElement) => void;

/**
 * Makes a scene prop tappable. Scenes sit behind the page content (so they never block
 * buttons or text), so taps are not delivered by the browser: ThemeShell hit-tests the
 * tap point against every [data-tap] box and sends the prop an "fx:tap" event.
 */
export function Tap({
  onTap,
  label,
  sky = false,
  className = "",
  style,
  children,
}: {
  onTap: TapHandler;
  /** What tapping does, shown as a tooltip. */
  label: string;
  /** Sky props are only tappable on showcase pages, where tapping the page is part of the fun. */
  sky?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const handler = useRef(onTap);
  useEffect(() => {
    handler.current = onTap;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      el.animate([{ scale: "1" }, { scale: "1.14" }, { scale: "0.96" }, { scale: "1" }], { duration: 380, easing: "ease-out" });
      handler.current(x, y, el);
    };
    el.addEventListener("fx:tap", h);
    return () => el.removeEventListener("fx:tap", h);
  }, []);
  return (
    <div ref={ref} data-tap={label} data-tap-sky={sky ? "" : undefined} className={`fx-tappable ${className}`} style={style}>
      {children}
    </div>
  );
}

/** The centre of an element, in viewport coordinates. */
export function centerOf(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
}

/** Finds the tappable prop under a point (the smallest one, so props in front win). */
export function findTap(root: HTMLElement, x: number, y: number, includeSky: boolean): HTMLElement | null {
  let best: HTMLElement | null = null;
  let bestArea = Infinity;
  root.querySelectorAll<HTMLElement>("[data-tap]").forEach((el) => {
    if (!includeSky && el.hasAttribute("data-tap-sky")) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || x < r.left || x > r.right || y < r.top || y > r.bottom) return;
    if (getComputedStyle(el).visibility === "hidden") return;
    const area = r.width * r.height;
    if (area < bestArea) {
      best = el;
      bestArea = area;
    }
  });
  return best;
}
