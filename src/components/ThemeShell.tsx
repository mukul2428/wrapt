"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { getTheme, themeVars, type Occasion } from "@/lib/themes";
import { FxProvider, isInteractiveTarget, useFx } from "./fx/FxLayer";
import { Particles } from "./Particles";
import { SceneGround, SceneSky, type SceneLevel } from "./scenes/FestiveScene";
import { findTap } from "./scenes/Tap";

type ShellProps = {
  occasion: Occasion | string;
  brandColor?: string | null;
  children: ReactNode;
  density?: number;
  /** Festive artwork for the occasion: "full" on showcase pages, "ambient" (softer) elsewhere. */
  scene?: SceneLevel | "none";
  /** Add the occasion's ground band (diyas, cake, snowy village…) after the content. */
  ground?: boolean;
  /** Tapping empty space sets off the occasion's effect, and sky props are tappable too. */
  playful?: boolean;
};

export function ThemeShell(props: ShellProps) {
  return (
    <FxProvider>
      <Shell {...props} />
    </FxProvider>
  );
}

function Shell({ occasion, brandColor, children, density = 1, scene = "ambient", ground = scene === "ambient", playful = false }: ShellProps) {
  const theme = getTheme(occasion);
  const fx = useFx();
  const root = useRef<HTMLDivElement>(null);
  const hot = useRef<HTMLElement | null>(null);
  const moveFrame = useRef(0);
  const vars = useMemo(
    () => ({ ...themeVars(theme, brandColor), "--date-invert": theme.light ? "0" : "1" }) as React.CSSProperties,
    [theme, brandColor],
  );

  const onClick = (e: React.MouseEvent) => {
    if (!root.current || scene === "none" || isInteractiveTarget(e.target)) return;
    if (window.getSelection()?.toString()) return; // they were selecting text
    const prop = findTap(root.current, e.clientX, e.clientY, playful);
    if (prop) prop.dispatchEvent(new CustomEvent("fx:tap", { detail: { x: e.clientX, y: e.clientY } }));
    else if (playful) fx.tap(theme.id, e.clientX, e.clientY);
  };

  // Show the hand cursor (and a glow) over props, even though they sit behind the content.
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || scene === "none") return;
    const { clientX: x, clientY: y, target } = e;
    cancelAnimationFrame(moveFrame.current);
    moveFrame.current = requestAnimationFrame(() => {
      const el = root.current;
      if (!el) return;
      const prop = isInteractiveTarget(target) ? null : findTap(el, x, y, playful);
      if (prop !== hot.current) {
        hot.current?.removeAttribute("data-hot");
        prop?.setAttribute("data-hot", "");
        hot.current = prop;
        el.style.cursor = prop ? "pointer" : "";
      }
    });
  };

  return (
    <div ref={root} style={vars} onClick={onClick} onPointerMove={onPointerMove} className="theme-bg relative isolate min-h-screen overflow-x-hidden text-ink">
      <Particles kind={theme.particles} colors={theme.confetti} density={density} />
      {scene !== "none" && <SceneSky occasion={theme.id} level={scene} />}
      <div className="relative z-10">
        {children}
        {scene !== "none" && ground && <SceneGround occasion={theme.id} className="mt-10" />}
      </div>
    </div>
  );
}
