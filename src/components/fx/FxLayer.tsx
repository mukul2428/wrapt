"use client";

/**
 * Tap effects: a single full-screen canvas that plays short particle bursts (fireworks,
 * Holi colour, confetti, Santa's goodies…). Pages call useFx() and fire an effect at a
 * screen point. The canvas only animates while particles are alive.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { Occasion } from "@/lib/themes";

type Kind = "dot" | "rect" | "text" | "blob" | "ring" | "plane" | "rocket" | "streak";

interface P {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  drag: number;
  life: number;
  max: number;
  size: number;
  rot: number;
  vr: number;
  color: string;
  text?: string;
  glow?: number;
  onDone?: (p: P) => void;
  tx?: number;
  ty?: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

export const PALETTE = {
  firework: ["#ffd166", "#ff6b6b", "#ffffff", "#7bdff2", "#f472b6", "#a78bfa", "#34d399"],
  holi: ["#ff2d95", "#ffd400", "#22c55e", "#3b82f6", "#a855f7", "#ff7a00"],
  party: ["#f472b6", "#60a5fa", "#facc15", "#34d399", "#a78bfa", "#fb7185", "#f97316"],
  gold: ["#fff1b8", "#f5c451", "#ffd166", "#ffffff"],
};

export interface Fx {
  firework: (x: number, y: number, colors?: string[], rocket?: boolean) => void;
  confetti: (x: number, y: number, n?: number, up?: boolean) => void;
  goodies: (x: number, y: number, items?: string[], n?: number) => void;
  splash: (x: number, y: number, color?: string) => void;
  spray: (x: number, y: number, dirX: number, color?: string) => void;
  sparkles: (x: number, y: number, colors?: string[], n?: number) => void;
  planes: (x: number, y: number, n?: number) => void;
  pop: (x: number, y: number, color: string) => void;
  snow: (x: number, y: number) => void;
  /** The occasion's own "tap anywhere" effect. */
  tap: (occasion: Occasion | string, x: number, y: number) => void;
}

const noop = () => {};
const FxCtx = createContext<Fx>({
  firework: noop,
  confetti: noop,
  goodies: noop,
  splash: noop,
  spray: noop,
  sparkles: noop,
  planes: noop,
  pop: noop,
  snow: noop,
  tap: noop,
});

export const useFx = () => useContext(FxCtx);

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

export function FxProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ps = useRef<P[]>([]);
  const raf = useRef(0);
  const reduce = useRef(false);
  const tick = useRef<() => void>(null);
  const next = () => requestAnimationFrame(() => tick.current?.());

  const loop = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const w = c.clientWidth;
    const h = c.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const list = ps.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life++;
      if (p.kind === "rocket") {
        // Ease towards the target, leaving a sparkly trail.
        p.x += (p.tx! - p.x) * 0.12;
        p.y += (p.ty! - p.y) * 0.12;
        list.push({ kind: "dot", x: p.x + rand(-2, 2), y: p.y + rand(0, 6), vx: rand(-0.3, 0.3), vy: rand(0.5, 1.5), g: 0.02, drag: 0.98, life: 0, max: 22, size: rand(1, 2), rot: 0, vr: 0, color: "#ffe8a3", glow: 6 });
        if (Math.abs(p.ty! - p.y) < 3) {
          list.splice(i, 1);
          p.onDone?.(p);
          continue;
        }
      } else {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
      }
      const t = p.life / p.max;
      const alpha = p.kind === "blob" ? Math.max(0, Math.sin(Math.min(1, t) * Math.PI)) * 0.8 : Math.max(0, 1 - t * t);
      ctx.globalAlpha = alpha;
      switch (p.kind) {
        case "dot":
        case "rocket":
          if (p.glow) {
            ctx.shadowBlur = p.glow;
            ctx.shadowColor = p.color;
          }
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
        case "streak":
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
          ctx.stroke();
          break;
        case "rect":
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.rot * 2));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
          break;
        case "text":
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.font = `${p.size}px ${EMOJI_FONT}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.text!, 0, 0);
          ctx.restore();
          break;
        case "blob": {
          const r = p.size * (0.5 + t * 0.7);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, p.color);
          g.addColorStop(0.55, p.color + "88");
          g.addColorStop(1, p.color + "00");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "ring":
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3 * (1 - t);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
          ctx.stroke();
          break;
        case "plane":
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(p.size, 0);
          ctx.lineTo(-p.size, -p.size * 0.6);
          ctx.lineTo(-p.size * 0.4, 0);
          ctx.lineTo(-p.size, p.size * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          break;
      }
      if (p.life >= p.max || p.y > h + 80) list.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    raf.current = list.length ? next() : 0;
  }, []);

  const add = useCallback(
    (items: P[]) => {
      const cap = reduce.current ? 40 : 900;
      ps.current.push(...items.slice(0, cap));
      if (ps.current.length > 1400) ps.current.splice(0, ps.current.length - 1400);
      if (!raf.current) raf.current = next();
    },
    [],
  );
  useEffect(() => {
    tick.current = loop;
  }, [loop]);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = canvasRef.current!;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const fx = useMemo<Fx>(() => {
    const base = { g: 0, drag: 1, life: 0, rot: 0, vr: 0 };
    const burstDots = (x: number, y: number, colors: string[], n: number, speed: number, max: number, g = 0.04) => {
      const out: P[] = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
        const s = speed * rand(0.75, 1.05);
        out.push({ ...base, kind: "dot", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g, drag: 0.965, max: max * rand(0.8, 1.1), size: rand(1.6, 2.6), color: pick(colors), glow: 10 });
      }
      return out;
    };

    const explode = (x: number, y: number, colors: string[]) => {
      add([
        { ...base, kind: "ring", x, y, vx: 0, vy: 0, max: 26, size: 140, color: colors[0] },
        ...burstDots(x, y, colors, 64, 6.5, 70),
        ...burstDots(x, y, ["#ffffff", colors[1] ?? colors[0]], 28, 3.4, 60),
        // glitter that drifts down afterwards
        ...Array.from({ length: 24 }, () => ({ ...base, kind: "dot" as Kind, x: x + rand(-90, 90), y: y + rand(-60, 60), vx: rand(-0.3, 0.3), vy: rand(0.2, 0.8), g: 0.015, drag: 0.99, max: rand(70, 110), size: rand(0.8, 1.5), color: "#fff6c2", glow: 6 })),
      ]);
    };

    const api: Fx = {
      firework: (x, y, colors = PALETTE.firework, rocket = true) => {
        const shuffled = [...colors].sort(() => Math.random() - 0.5);
        if (!rocket) return explode(x, y, shuffled);
        const h = window.innerHeight;
        add([{ ...base, kind: "rocket", x: x + rand(-30, 30), y: h + 10, vx: 0, vy: 0, max: 400, size: 2.6, color: "#fff3c4", glow: 14, tx: x, ty: y, onDone: () => explode(x, y, shuffled) }]);
      },
      confetti: (x, y, n = 70, up = true) => {
        add(
          Array.from({ length: n }, () => {
            const a = up ? rand(-Math.PI * 0.92, -Math.PI * 0.08) : rand(0, Math.PI * 2);
            const s = rand(4, 11);
            return { ...base, kind: "rect" as Kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.22, drag: 0.97, max: rand(90, 140), size: rand(7, 12), rot: rand(0, 6), vr: rand(-0.3, 0.3), color: pick(PALETTE.party) };
          }),
        );
      },
      goodies: (x, y, items = ["🎁", "🍬", "🍭", "🍪", "🎁", "⭐", "🧸", "🍫", "🎀"], n = 8) => {
        add(
          Array.from({ length: n }, () => {
            const a = rand(-Math.PI * 0.85, -Math.PI * 0.15);
            const s = rand(5, 12);
            return { ...base, kind: "text" as Kind, text: pick(items), x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.3, drag: 0.985, max: 110, size: rand(18, 26), rot: rand(-0.5, 0.5), vr: rand(-0.12, 0.12), color: "#fff" };
          }),
        );
        add(burstDots(x, y, PALETTE.gold, 24, 4, 40, 0.05));
      },
      splash: (x, y, color = pick(PALETTE.holi)) => {
        add([
          { ...base, kind: "blob", x, y, vx: 0, vy: 0, max: 90, size: rand(120, 170), color },
          { ...base, kind: "blob", x: x + rand(-40, 40), y: y + rand(-40, 40), vx: 0, vy: 0, max: 80, size: rand(60, 100), color: pick(PALETTE.holi) },
          ...Array.from({ length: 34 }, () => {
            const a = rand(0, Math.PI * 2);
            const s = rand(3, 9);
            return { ...base, kind: "dot" as Kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.18, drag: 0.95, max: rand(40, 70), size: rand(2.5, 6), color };
          }),
        ]);
      },
      spray: (x, y, dirX, color = pick(PALETTE.holi)) => {
        add(
          Array.from({ length: 46 }, (_, i) => ({
            ...base,
            kind: "dot" as Kind,
            x,
            y,
            vx: dirX * rand(7, 13),
            vy: rand(-9, -4),
            g: 0.32,
            drag: 0.99,
            max: 70 + i,
            size: rand(2.5, 5),
            color: i % 5 ? color : "#ffffff",
          })),
        );
      },
      sparkles: (x, y, colors = PALETTE.gold, n = 26) => add(burstDots(x, y, colors, n, 3.2, 45, 0.02)),
      planes: (x, y, n = 6) => {
        add(
          Array.from({ length: n }, () => ({
            ...base,
            kind: "plane" as Kind,
            x,
            y,
            vx: rand(3, 7) * (Math.random() < 0.5 ? -1 : 1),
            vy: rand(-5, -2),
            g: 0.02,
            drag: 0.995,
            max: 180,
            size: rand(10, 16),
            color: pick(["#ffffff", "#fde68a", "#99f6e4", "#fbcfe8"]),
          })),
        );
      },
      pop: (x, y, color) => {
        add([
          { ...base, kind: "ring", x, y, vx: 0, vy: 0, max: 18, size: 60, color },
          ...Array.from({ length: 16 }, () => {
            const a = rand(0, Math.PI * 2);
            return { ...base, kind: "rect" as Kind, x, y, vx: Math.cos(a) * rand(2, 6), vy: Math.sin(a) * rand(2, 6), g: 0.2, drag: 0.96, max: 50, size: rand(5, 9), rot: rand(0, 6), vr: 0.2, color };
          }),
        ]);
      },
      snow: (x, y) => {
        add(
          Array.from({ length: 30 }, () => {
            const a = rand(0, Math.PI * 2);
            const s = rand(1, 4);
            return { ...base, kind: "dot" as Kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: 0.05, drag: 0.97, max: rand(60, 100), size: rand(1.5, 3.5), color: "#ffffff", glow: 4 };
          }),
        );
      },
      tap: (occasion, x, y) => {
        switch (occasion) {
          case "newyear":
            return api.firework(x, y, PALETTE.firework);
          case "diwali":
            return api.firework(x, y, ["#ffd166", "#ff7a00", "#ff4d6d", "#ffffff", "#fde68a"]);
          case "holi":
            return api.splash(x, y);
          case "santa":
            api.snow(x, y);
            return api.goodies(x, y, ["🎁", "🍬", "🍭"], 4);
          case "birthday":
            return api.confetti(x, y, 60);
          case "eid":
            return api.sparkles(x, y, ["#fde68a", "#ffffff", "#99f6e4"], 34);
          case "farewell":
            return api.planes(x, y, 4);
          default:
            api.confetti(x, y, 40);
            return api.sparkles(x, y);
        }
      },
    };
    return api;
  }, [add]);

  return (
    <FxCtx.Provider value={fx}>
      {children}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
    </FxCtx.Provider>
  );
}

/** Things a tap should never turn into an effect (so forms and buttons behave normally). */
export function isInteractiveTarget(t: EventTarget | null) {
  return t instanceof Element && !!t.closest("a,button,input,textarea,select,label,summary,[role=button],[role=tab],[role=switch],[data-no-fx]");
}
