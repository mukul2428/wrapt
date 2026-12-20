"use client";

import { useEffect, useRef } from "react";
import type { ParticleKind } from "@/lib/themes";

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  hue: string;
  rot: number;
  vr: number;
}

/** Lightweight ambient particle canvas. Decorative only. */
export function Particles({ kind, colors, density = 1 }: { kind: ParticleKind; colors: string[]; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      raf = 0,
      t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ps: P[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const color = () => colors[Math.floor(Math.random() * colors.length)];

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Kept sparse and slow on purpose: this sits behind text and must never hurt readability.
    const base = { snow: 45, embers: 30, fireworks: 0, powder: 7, stars: 70, confetti: 22, planes: 5, sparkle: 26 }[kind];
    const count = Math.round(base * density * Math.min(1, (w * h) / (1400 * 800) + 0.35));

    const spawn = (initial: boolean): P => {
      switch (kind) {
        case "snow":
          return { x: rand(0, w), y: initial ? rand(0, h) : -10, vx: rand(-0.18, 0.18), vy: rand(0.25, 0.75), r: rand(1, 3), life: 0, max: 1e9, hue: "#ffffff", rot: rand(0, 6), vr: rand(0.005, 0.02) };
        case "embers":
          return { x: rand(0, w), y: initial ? rand(0, h) : h + 10, vx: rand(-0.12, 0.12), vy: -rand(0.18, 0.6), r: rand(1, 2.6), life: 0, max: rand(300, 700), hue: color(), rot: rand(0, 6), vr: rand(0.01, 0.04) };
        case "stars":
          return { x: rand(0, w), y: rand(0, h), vx: 0, vy: 0, r: rand(0.5, 1.8), life: rand(0, 400), max: 1e9, hue: Math.random() < 0.15 ? color() : "#ffffff", rot: rand(0, 6), vr: rand(0.01, 0.05) };
        case "confetti":
          return { x: rand(0, w), y: initial ? rand(0, h) : -20, vx: rand(-0.25, 0.25), vy: rand(0.35, 0.85), r: rand(4, 7), life: 0, max: 1e9, hue: color(), rot: rand(0, 6), vr: rand(-0.04, 0.04) };
        case "powder":
          return { x: rand(0, w), y: rand(0, h), vx: rand(-0.08, 0.08), vy: rand(-0.08, 0.08), r: rand(80, 200), life: 0, max: rand(1000, 1800), hue: color(), rot: 0, vr: 0 };
        case "planes":
          return { x: initial ? rand(0, w) : -40, y: rand(h * 0.1, h * 0.9), vx: rand(0.3, 0.7), vy: rand(-0.15, 0.06), r: rand(10, 18), life: 0, max: 1e9, hue: color(), rot: 0, vr: rand(0.01, 0.03) };
        case "sparkle":
        default:
          return { x: rand(0, w), y: rand(0, h), vx: rand(-0.1, 0.1), vy: rand(-0.3, -0.05), r: rand(1, 2.6), life: rand(0, 300), max: rand(300, 600), hue: color(), rot: rand(0, 6), vr: rand(0.02, 0.06) };
      }
    };

    for (let i = 0; i < count; i++) ps.push(spawn(true));

    // Fireworks: bursts of short-lived sparks.
    const burst = () => {
      const cx = rand(w * 0.15, w * 0.85),
        cy = rand(h * 0.1, h * 0.5),
        c = color(),
        n = 30;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          s = rand(1.2, 3.2);
        ps.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1.2, 2.2), life: 0, max: rand(60, 100), hue: c, rot: 0, vr: 0 });
      }
    };

    const drawStar = (x: number, y: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * r * 3, y + Math.sin(a) * r * 3);
      }
      ctx.stroke();
    };

    const frame = () => {
      t++;
      ctx.clearRect(0, 0, w, h);
      if (kind === "fireworks" && t % 200 === 0 && ps.length < 300) burst();

      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life++;
        p.rot += p.vr;
        switch (kind) {
          case "snow":
            p.x += p.vx + Math.sin(p.rot) * 0.4;
            p.y += p.vy;
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = p.hue;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            if (p.y > h + 10) ps[i] = spawn(false);
            break;
          case "embers": {
            p.x += p.vx + Math.sin(p.rot) * 0.3;
            p.y += p.vy;
            const fade = 1 - p.life / p.max;
            ctx.globalAlpha = Math.max(0, fade);
            ctx.shadowBlur = 12;
            ctx.shadowColor = p.hue;
            ctx.fillStyle = p.hue;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            if (p.life > p.max || p.y < -10) ps[i] = spawn(false);
            break;
          }
          case "stars": {
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(p.rot + p.life * 0.01));
            ctx.globalAlpha = tw;
            ctx.fillStyle = p.hue;
            ctx.strokeStyle = p.hue;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            if (p.r > 1.5) drawStar(p.x, p.y, p.r * tw);
            break;
          }
          case "confetti":
            p.x += p.vx + Math.sin(p.rot * 2) * 0.6;
            p.y += p.vy;
            ctx.globalAlpha = 0.7;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, Math.cos(p.rot * 3));
            ctx.fillStyle = p.hue;
            ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
            ctx.restore();
            if (p.y > h + 20) ps[i] = spawn(false);
            break;
          case "powder": {
            p.x += p.vx;
            p.y += p.vy;
            const k = Math.sin((p.life / p.max) * Math.PI);
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, p.hue);
            g.addColorStop(1, "transparent");
            ctx.globalAlpha = 0.16 * k;
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            if (p.life > p.max) ps[i] = spawn(false);
            break;
          }
          case "planes":
            p.x += p.vx;
            p.y += p.vy + Math.sin(p.rot) * 0.4;
            ctx.globalAlpha = 0.55;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.atan2(p.vy + Math.sin(p.rot) * 0.4, p.vx));
            ctx.fillStyle = p.hue;
            ctx.beginPath();
            ctx.moveTo(p.r, 0);
            ctx.lineTo(-p.r, -p.r * 0.6);
            ctx.lineTo(-p.r * 0.5, 0);
            ctx.lineTo(-p.r, p.r * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            if (p.x > w + 40) ps[i] = spawn(false);
            break;
          case "fireworks": {
            p.vx *= 0.97;
            p.vy = p.vy * 0.97 + 0.03;
            p.x += p.vx;
            p.y += p.vy;
            ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
            ctx.fillStyle = p.hue;
            ctx.shadowBlur = 8;
            ctx.shadowColor = p.hue;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            if (p.life > p.max) ps.splice(i, 1);
            break;
          }
          case "sparkle":
          default: {
            p.x += p.vx;
            p.y += p.vy;
            const k = Math.sin((p.life / p.max) * Math.PI);
            ctx.globalAlpha = k;
            ctx.strokeStyle = p.hue;
            ctx.fillStyle = p.hue;
            ctx.lineWidth = 0.8;
            drawStar(p.x, p.y, p.r * k);
            if (p.life > p.max) ps[i] = { ...spawn(false), life: 0 };
          }
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    if (reduce) {
      // Draw one static frame for a hint of atmosphere.
      frame();
      cancelAnimationFrame(raf);
    } else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [kind, colors, density]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />;
}
