/**
 * Hand-drawn SVG props for the festive scenes. All original artwork, animated with the
 * fx-* classes in globals.css (so they pause for people who prefer reduced motion).
 * Every piece is decorative: wrappers carry aria-hidden.
 */
import type { CSSProperties, ReactNode } from "react";

type V = CSSProperties & Record<`--${string}`, string | number>;
const v = (o: Record<string, string | number>) => o as V;

/**
 * Background bursts (fireworks, colour puffs, splats) play this many times slower than
 * their nominal timings, so they repeat less often and never compete with the text.
 * Delays scale too, so bursts that are timed together stay in sync.
 */
export const CALM = 1.8;

// ---------------------------------------------------------------- shared bits

/** A flickering flame with a soft glow, centred on (x, y) = base of the flame. */
export function Flame({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-8" r="13" fill="url(#fx-flame-glow)" className="fx-glow" style={{ animationDelay: `${delay}s` }} />
      <g className="fx-flame" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 -20 C6 -12 7 -6 0 0 C-7 -6 -6 -12 0 -20Z" fill="#ff8a1f" />
        <path d="M0 -13 C3 -8 3.5 -4 0 -1 C-3.5 -4 -3 -8 0 -13Z" fill="#fff3b0" />
      </g>
    </g>
  );
}

/** Gradients shared by many props. Rendered once per scene. */
export function SceneDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <radialGradient id="fx-flame-glow">
          <stop offset="0" stopColor="#ffd56b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9a2e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fx-warm-glow">
          <stop offset="0" stopColor="#ffe08a" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#ffb347" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fx-clay" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0662a" />
          <stop offset="1" stopColor="#7c2d12" />
        </linearGradient>
        <linearGradient id="fx-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.45" stopColor="#f5c451" />
          <stop offset="1" stopColor="#b7791f" />
        </linearGradient>
        <linearGradient id="fx-cake" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd1e8" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
        <linearGradient id="fx-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Wraps a prop so it can be placed in a scene by percentages. */
export function Place({
  left,
  right,
  top,
  bottom,
  w,
  className = "",
  children,
}: {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  w: number | string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`absolute ${className}`} style={{ left, right, top, bottom, width: w }}>
      {children}
    </div>
  );
}

/** A gift box. */
export function Gift({ color = "#ef4444", ribbon = "#fde68a", w = 40 }: { color?: string; ribbon?: string; w?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={w} height={w} aria-hidden>
      <rect x="4" y="14" width="32" height="24" rx="3" fill={color} />
      <rect x="2" y="9" width="36" height="8" rx="2.5" fill={color} style={{ filter: "brightness(1.15)" }} />
      <rect x="17" y="9" width="6" height="29" fill={ribbon} />
      <path d="M20 9 C14 1 6 3 10 8 C12 10 17 10 20 9Z M20 9 C26 1 34 3 30 8 C28 10 23 10 20 9Z" fill={ribbon} />
    </svg>
  );
}

/** Firework: a rocket trail that climbs, then bursts. Positioned by its burst point. */
export function Firework({
  left,
  top,
  colors,
  delay = 0,
  dur = 4.2,
  r = 70,
  n = 18,
  trail = true,
}: {
  left: string;
  top: string;
  colors: string[];
  delay?: number;
  dur?: number;
  r?: number;
  n?: number;
  trail?: boolean;
}) {
  const t = { "--dur": `${dur * CALM}s`, "--delay": `${delay * CALM}s` };
  return (
    <div className="absolute" style={{ left, top }}>
      {trail && <span
        className="fx-fw-trail absolute -left-[1.5px] block h-6 w-[3px] rounded-full"
        style={v({ ...t, background: `linear-gradient(to bottom, #fff, ${colors[0]}00)` })}
      />}
      <span
        className="fx-fw-flash absolute -left-8 -top-8 block size-16 rounded-full"
        style={v({ ...t, background: `radial-gradient(circle, ${colors[0]}cc, transparent 70%)` })}
      />
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className="fx-fw-dot absolute -left-[3px] -top-[3px] block size-[6px] rounded-full"
          style={v({
            ...t,
            "--a": `${(360 / n) * i}deg`,
            "--r": `${r * (i % 2 ? 0.78 : 1)}px`,
            background: colors[i % colors.length],
            boxShadow: `0 0 8px ${colors[i % colors.length]}`,
          })}
        />
      ))}
    </div>
  );
}

/** A repeating garland along the top edge, built from an inline SVG tile. */
export function Garland({ tile, height }: { tile: string; height: number }) {
  return (
    <div
      className="absolute inset-x-0 top-0"
      style={{
        height,
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(tile)}")`,
        backgroundRepeat: "repeat-x",
        backgroundSize: `auto ${height}px`,
      }}
    />
  );
}

export const MARIGOLD_TILE = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="58" viewBox="0 0 96 58">
<path d="M0 4 Q48 40 96 4" fill="none" stroke="#7c4a12" stroke-width="1.5"/>
${Array.from({ length: 11 }, (_, i) => {
  const t = i / 10;
  const x = 96 * t;
  const y = 4 + 72 * t * (1 - t) * 1;
  return `<circle cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="5.2" fill="${i % 2 ? "#ffb020" : "#ff7a00"}"/><circle cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="2" fill="#c2410c" opacity=".5"/>`;
}).join("")}
<path d="M48 23 q-5 12 0 22 q5 -10 0 -22z" fill="#2f8f3a"/><path d="M48 23 v20" stroke="#14532d" stroke-width=".8"/>
<circle cx="48" cy="50" r="3.2" fill="#ff7a00"/>
</svg>`;

export const BUNTING_TILE = (colors: string[]) => `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">
<path d="M0 4 Q60 22 120 4" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.5"/>
${[0, 1, 2]
  .map((i) => {
    const x = 10 + i * 36;
    const y = 4 + 18 * (1 - Math.pow((x + 12 - 60) / 60, 2)) * 0.95;
    return `<path d="M${x} ${y.toFixed(1)} L${x + 26} ${(y + 0.5).toFixed(1)} L${x + 13} ${(y + 26).toFixed(1)}Z" fill="${colors[i % colors.length]}"/>`;
  })
  .join("")}
</svg>`;

// ---------------------------------------------------------------- Christmas

export function SantaSleigh() {
  const deer = (dx: number, lead = false, delay = 0) => (
    <g transform={`translate(${dx} 0)`}>
      <g className="fx-gallop" style={v({ "--delay": `${delay}s` })}>
        {/* back legs */}
        <path d="M16 56 L4 66 M20 57 L10 70" stroke="#6b4423" strokeWidth="3.5" strokeLinecap="round" />
        {/* front legs */}
        <path d="M40 57 L54 66 M36 58 L46 71" stroke="#6b4423" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="28" cy="50" rx="22" ry="11" fill="#8b5a2b" />
        <ellipse cx="24" cy="54" rx="13" ry="5" fill="#a8743f" />
        <path d="M6 45 q-6 -2 -4 4 q3 2 6 0z" fill="#f5f0e6" />
        <path d="M38 44 L47 27 L56 29 L50 48Z" fill="#8b5a2b" />
        <ellipse cx="56" cy="28" rx="8.5" ry="5.5" fill="#8b5a2b" />
        <ellipse cx="49" cy="22" rx="2.5" ry="4" fill="#6b4423" transform="rotate(-30 49 22)" />
        <path d="M52 23 l-4 -11 m2 5 l-6 -2 M56 23 l3 -12 m-1.5 6 l6 -3" stroke="#e0c08f" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="58" cy="26.5" r="1.2" fill="#1a1a1a" />
        {lead ? (
          <>
            <circle cx="64" cy="29" r="7" fill="#ff3b3b" opacity=".35" className="fx-glow" />
            <circle cx="64" cy="29" r="3" fill="#ff2d2d" />
          </>
        ) : (
          <circle cx="64" cy="29" r="2.2" fill="#2a1a10" />
        )}
        <path d="M14 44 Q28 40 40 44" stroke="#c81e1e" strokeWidth="4" fill="none" />
        <circle cx="27" cy="44" r="2.6" fill="#facc15" />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 370 110" className="w-full overflow-visible" aria-hidden>
      {/* reins */}
      <path d="M96 40 C130 34 150 44 168 44 C190 44 210 44 228 44 C250 44 270 44 290 44" stroke="#f3d58a" strokeWidth="1.4" fill="none" />
      {deer(150, false, 0.15)}
      {deer(220, false, 0.3)}
      {deer(290, true, 0)}
      {/* runner */}
      <path d="M8 94 H108 Q130 94 128 76 Q127 70 121 71" stroke="url(#fx-gold)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M30 86 V94 M90 86 V94" stroke="url(#fx-gold)" strokeWidth="3" />
      {/* sack with gifts */}
      <ellipse cx="34" cy="44" rx="17" ry="19" fill="#9a6a3a" />
      <rect x="22" y="18" width="12" height="12" rx="2" fill="#22c55e" />
      <rect x="27" y="18" width="2.5" height="12" fill="#fde68a" />
      <rect x="35" y="14" width="11" height="14" rx="2" fill="#3b82f6" />
      <rect x="39.5" y="14" width="2.5" height="14" fill="#fde68a" />
      {/* Santa */}
      <circle cx="64" cy="46" r="17" fill="#d61f1f" />
      <rect x="47" y="48" width="34" height="5" rx="2" fill="#1f1f1f" />
      <rect x="61" y="47" width="7" height="7" rx="1" fill="#facc15" />
      <path d="M70 42 L96 38" stroke="#d61f1f" strokeWidth="7" strokeLinecap="round" />
      <circle cx="97" cy="38" r="4.5" fill="#1f1f1f" />
      <circle cx="66" cy="24" r="8.5" fill="#f6c7a6" />
      <path d="M57 26 Q66 46 75 26 Q66 31 57 26Z" fill="#ffffff" />
      <circle cx="69" cy="22" r="1.2" fill="#1a1a1a" />
      <circle cx="73" cy="25" r="2" fill="#f19b8a" />
      <path d="M57 19 Q62 4 50 7 Q44 10 46 14 L57 19Z M57 19 Q64 10 75 18 Z" fill="#d61f1f" />
      <path d="M56 20 Q66 14 76 19" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <circle cx="46" cy="13" r="3.8" fill="#ffffff" />
      {/* sleigh body */}
      <path d="M12 52 H98 Q116 52 116 68 Q116 88 94 88 H32 Q14 88 12 70Z" fill="#b91c1c" />
      <path d="M12 52 H98 Q116 52 116 68" stroke="url(#fx-gold)" strokeWidth="3" fill="none" />
      <path d="M28 70 q10 -8 20 0 q10 8 20 0 q10 -8 20 0" stroke="#fcd34d" strokeWidth="2" fill="none" opacity=".8" />
    </svg>
  );
}

export function PineTree({ w = 90, lights = true }: { w?: number; lights?: boolean }) {
  const bulbs = [
    [45, 30, "#facc15"],
    [36, 50, "#ef4444"],
    [56, 56, "#3b82f6"],
    [30, 76, "#22c55e"],
    [50, 80, "#f472b6"],
    [64, 92, "#facc15"],
    [24, 100, "#3b82f6"],
    [44, 104, "#ef4444"],
  ] as const;
  return (
    <svg viewBox="0 0 90 140" width={w} aria-hidden>
      <rect x="39" y="116" width="12" height="20" fill="#6b4423" />
      <path d="M45 10 L70 50 H58 L80 82 H66 L88 118 H2 L24 82 H10 L32 50 H20Z" fill="#14532d" />
      <path d="M45 10 L70 50 H58 L80 82 H66 L88 118 H45Z" fill="#166534" />
      <path d="M12 116 Q45 108 86 116" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
      <path d="M24 80 Q45 74 66 80 M30 50 Q45 46 60 50" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {lights &&
        bulbs.map(([x, y, c], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill={c} className="fx-twinkle" style={{ animationDelay: `${(i * 0.37) % 1.8}s` }} />
        ))}
      <path d="M45 0 l3 7 7 .5 -5.5 4.5 2 7 -6.5 -4 -6.5 4 2 -7 -5.5 -4.5 7 -.5z" fill="#facc15" className="fx-glow" />
    </svg>
  );
}

export function Snowman({ w = 70 }: { w?: number }) {
  return (
    <svg viewBox="0 0 70 100" width={w} aria-hidden>
      <circle cx="35" cy="74" r="24" fill="#f8fafc" />
      <circle cx="35" cy="38" r="17" fill="#ffffff" />
      <path d="M18 50 Q35 58 52 50 L54 56 Q35 64 16 56Z" fill="#dc2626" />
      <path d="M46 54 l6 16 6 -2 -5 -14z" fill="#dc2626" />
      <circle cx="29" cy="34" r="2" fill="#1f2937" />
      <circle cx="41" cy="34" r="2" fill="#1f2937" />
      <path d="M35 39 l12 3 -12 2z" fill="#f97316" />
      <circle cx="35" cy="68" r="2.2" fill="#1f2937" />
      <circle cx="35" cy="78" r="2.2" fill="#1f2937" />
      <rect x="22" y="18" width="26" height="4" rx="1" fill="#1f2937" />
      <rect x="26" y="2" width="18" height="17" rx="2" fill="#1f2937" />
      <path d="M12 62 L-2 52 M58 62 L70 50" stroke="#6b4423" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Cottage({ w = 110 }: { w?: number }) {
  return (
    <svg viewBox="0 0 110 100" width={w} aria-hidden>
      <g className="fx-steam" style={{ animationDelay: "0s" }}>
        <circle cx="78" cy="8" r="5" fill="#e2e8f0" opacity=".6" />
      </g>
      <g className="fx-steam" style={{ animationDelay: "1.4s" }}>
        <circle cx="80" cy="10" r="4" fill="#e2e8f0" opacity=".6" />
      </g>
      <rect x="72" y="16" width="12" height="22" fill="#7f1d1d" />
      <rect x="14" y="48" width="82" height="50" fill="#92400e" />
      <path d="M4 52 L55 14 L106 52Z" fill="#7f1d1d" />
      <path d="M2 54 Q55 8 108 54" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
      <rect x="24" y="60" width="20" height="18" rx="2" fill="#fde68a" className="fx-glow" />
      <path d="M34 60 v18 M24 69 h20" stroke="#92400e" strokeWidth="2" />
      <rect x="62" y="64" width="20" height="34" rx="2" fill="#451a03" />
      <circle cx="78" cy="82" r="1.5" fill="#facc15" />
      <circle cx="72" cy="58" r="5" fill="none" stroke="#16a34a" strokeWidth="3" />
    </svg>
  );
}

export function CandyCane({ w = 26 }: { w?: number }) {
  return (
    <svg viewBox="0 0 26 70" width={w} aria-hidden>
      <path d="M8 68 V18 Q8 4 17 4 Q24 4 24 13" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M8 68 V18 Q8 4 17 4 Q24 4 24 13" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" strokeDasharray="5 6" fill="none" />
    </svg>
  );
}

// ---------------------------------------------------------------- Diwali

export function Diya({ w = 64, delay = 0, lit = true }: { w?: number; delay?: number; lit?: boolean }) {
  return (
    <svg viewBox="0 0 64 54" width={w} className="overflow-visible" aria-hidden>
      {lit ? <Flame x={32} y={25} delay={delay} /> : <circle cx="32" cy="21" r="1.8" fill="#ff8a1f" className="fx-twinkle" />}
      <path d="M4 26 Q32 60 60 26 Q46 33 32 33 Q18 33 4 26Z" fill="url(#fx-clay)" />
      <ellipse cx="32" cy="26.5" rx="28" ry="5.5" fill="#9a3412" />
      <ellipse cx="32" cy="26.5" rx="20" ry="3.2" fill="#fbbf24" opacity=".85" />
      <path d="M12 34 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0" stroke="#fde68a" strokeWidth="1.6" fill="none" opacity=".8" />
      <circle cx="32" cy="41" r="2.2" fill="#fde68a" />
      <rect x="31" y="22" width="2" height="4" fill="#3f2a14" />
    </svg>
  );
}

export function Candle({ w = 22, color = "#fef3c7", h = 70, delay = 0, lit = true }: { w?: number; color?: string; h?: number; delay?: number; lit?: boolean }) {
  return (
    <svg viewBox={`0 0 22 ${h + 24}`} width={w} className="overflow-visible" aria-hidden>
      {lit && <Flame x={11} y={23} s={0.75} delay={delay} />}
      <rect x="10.2" y="20" width="1.6" height="5" fill="#3f2a14" />
      <rect x="3" y="24" width="16" height={h} rx="2.5" fill={color} />
      <path d={`M3 28 Q3 24 7 24 H15 Q19 24 19 28 V34 Q17 38 15 33 Q13 30 11 36 Q9 41 7 33 Q5 29 3 33Z`} fill="#ffffff" opacity=".55" />
      <rect x="5" y="30" width="3" height={h - 10} rx="1.5" fill="#ffffff" opacity=".35" />
    </svg>
  );
}

export function SkyLantern({ color = "#f97316", w = 56, string = 60, delay = 0 }: { color?: string; w?: number; string?: number; delay?: number }) {
  // A traditional Diwali akash kandil hanging on a string from the top edge.
  return (
    <div className="fx-sway" style={{ animationDelay: `${delay}s`, animationDuration: `${4 + (delay % 2)}s` }}>
      <svg viewBox={`0 0 60 ${string + 120}`} width={w} className="overflow-visible" aria-hidden>
        <line x1="30" y1="0" x2="30" y2={string} stroke="#fde68a" strokeOpacity=".6" strokeWidth="1.2" />
        <g transform={`translate(0 ${string})`}>
          <circle cx="30" cy="45" r="40" fill="url(#fx-warm-glow)" opacity=".55" className="fx-glow" />
          <path d="M30 0 L56 26 L56 58 L30 84 L4 58 L4 26Z" fill={color} />
          <path d="M30 0 L56 26 L30 30 L4 26Z" fill="#ffffff" opacity=".25" />
          <path d="M30 30 V84 M4 26 L30 30 L56 26 M4 58 L30 62 L56 58" stroke="#fff7d6" strokeOpacity=".7" strokeWidth="1.3" fill="none" />
          <path d="M14 36 q16 -6 32 0 q-16 18 -32 0z" fill="#fff3b0" opacity=".75" className="fx-twinkle" />
          <rect x="22" y="82" width="16" height="5" rx="1.5" fill="#fde68a" />
          {[22, 26, 30, 34, 38].map((x, i) => (
            <path key={x} d={`M${x} 87 q${i % 2 ? 2 : -2} 12 0 ${22 + (i % 3) * 5}`} stroke={i % 2 ? "#fde68a" : color} strokeWidth="2" fill="none" strokeLinecap="round" />
          ))}
        </g>
      </svg>
    </div>
  );
}

/** A child holding a phuljhari (sparkler) that throws sparks. */
export function SparklerKid({ w = 110, flip = false, skin = "#8d5524", outfit = "#f59e0b" }: { w?: number; flip?: boolean; skin?: string; outfit?: string }) {
  return (
    <svg viewBox="0 0 110 130" width={w} className="overflow-visible" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      {/* sparkler stick */}
      <line x1="52" y1="62" x2="88" y2="22" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(88 22)">
        <circle r="16" fill="url(#fx-warm-glow)" className="fx-glow" />
        {Array.from({ length: 14 }, (_, i) => (
          <line
            key={i}
            x1="0"
            y1="0"
            x2={14 + (i % 3) * 6}
            y2="0"
            stroke={i % 3 ? "#fff7c2" : "#ffd166"}
            strokeWidth="1.6"
            strokeLinecap="round"
            className="fx-spark"
            style={v({ "--a": `${(360 / 14) * i + (i % 2) * 9}deg`, "--delay": `${(i * 0.09) % 0.7}s` })}
          />
        ))}
        <circle r="3" fill="#ffffff" />
      </g>
      {/* child */}
      <path d="M34 72 L30 116 H44 L46 92 L50 116 H64 L60 72Z" fill="#1e3a8a" />
      <path d="M28 52 Q46 40 64 52 L68 86 Q46 94 24 86Z" fill={outfit} />
      <path d="M44 52 v30" stroke="#ffffff" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="M60 56 Q66 62 54 64" stroke={outfit} strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="53" cy="63" r="4.5" fill={skin} />
      <path d="M30 56 Q22 70 28 80" stroke={outfit} strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="28" cy="81" r="4.2" fill={skin} />
      <circle cx="46" cy="34" r="15" fill={skin} />
      <path d="M31 32 Q32 16 46 17 Q61 17 61 31 Q54 24 46 26 Q38 24 31 32Z" fill="#1c1917" />
      <circle cx="51" cy="35" r="1.6" fill="#1c1917" />
      <circle cx="42" cy="35" r="1.6" fill="#1c1917" />
      <path d="M42 41 Q47 45 52 41" stroke="#1c1917" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="55" cy="40" r="2.4" fill="#f87171" opacity=".45" />
      <rect x="28" y="114" width="18" height="6" rx="3" fill="#78350f" />
      <rect x="48" y="114" width="18" height="6" rx="3" fill="#78350f" />
    </svg>
  );
}

/** Anar (flower pot) firework: a cone throwing a fountain of sparks. */
export function Anar({ w = 70 }: { w?: number }) {
  const sparks = Array.from({ length: 22 }, (_, i) => {
    const spread = ((i % 11) - 5) * 9;
    const height = -60 - (i % 4) * 16;
    return { x: `${spread}px`, y: `${height}px`, d: `${(i * 0.083) % 1.4}s`, c: ["#fff7c2", "#ffd166", "#ff9f1c", "#ffffff"][i % 4] };
  });
  return (
    <div className="relative" style={{ width: w, height: w * 1.1 }} aria-hidden>
      <div className="absolute left-1/2 top-[18%] -translate-x-1/2">
        {sparks.map((s, i) => (
          <span
            key={i}
            className="fx-fountain absolute block size-[5px] rounded-full"
            style={v({ "--x": s.x, "--y": s.y, "--delay": s.d, background: s.c, boxShadow: `0 0 6px ${s.c}` })}
          />
        ))}
        <span className="fx-glow absolute -left-6 -top-6 block size-12 rounded-full" style={{ background: "radial-gradient(circle, #ffd166aa, transparent 70%)" }} />
      </div>
      <svg viewBox="0 0 70 77" width={w} className="absolute bottom-0" aria-hidden>
        <path d="M27 20 H43 L58 74 H12Z" fill="#dc2626" />
        <path d="M27 20 H43 L46 32 H24Z" fill="#facc15" />
        <path d="M20 46 H50 M16 60 H54" stroke="#fde68a" strokeWidth="3" />
        <ellipse cx="35" cy="20" rx="8" ry="2.5" fill="#7f1d1d" />
      </svg>
    </div>
  );
}

export function Rangoli({ w = 150 }: { w?: number }) {
  // Drawn as a flat circle, then squashed so it lies on the floor in perspective.
  const ring = (n: number, r: number, d: (i: number) => ReactNode, offset = 0) =>
    Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`rotate(${(360 / n) * i + offset}) translate(0 ${-r})`}>
        {d(i)}
      </g>
    ));
  const petal = (len: number, wid: number) => `M0 ${len / 2} C ${wid} ${len / 4}, ${wid} ${-len / 4}, 0 ${-len / 2} C ${-wid} ${-len / 4}, ${-wid} ${len / 4}, 0 ${len / 2}Z`;
  return (
    <svg viewBox="-104 -60 208 100" width={w} className="overflow-visible" aria-hidden>
      <g transform="translate(0 18) scale(1 0.36)">
        <circle r="100" fill="#3b0d06" opacity=".35" />
        <circle r="92" fill="#7c2d12" />
        {ring(36, 96, (i) => <circle r="3.4" fill={i % 2 ? "#fde68a" : "#ffffff"} className="fx-twinkle" style={{ animationDelay: `${(i % 6) * 0.3}s` }} />)}
        {ring(16, 74, () => <path d={petal(34, 14)} fill="#db2777" stroke="#fbcfe8" strokeWidth="2" />)}
        {ring(16, 74, () => <circle r="3" fill="#fde68a" />, 11.25)}
        <circle r="58" fill="#c2410c" />
        {ring(12, 48, () => <path d={petal(24, 10)} fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" />)}
        <circle r="36" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" />
        {ring(8, 24, () => <path d={petal(22, 9)} fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />)}
        {ring(8, 24, () => <path d={petal(16, 6)} fill="#2563eb" />, 22.5)}
        <circle r="13" fill="#fde047" />
      </g>
      {/* a lit diya sits in the middle */}
      <g transform="translate(0 8) scale(1.5)">
        <Flame x={0} y={-10} s={0.75} />
        <path d="M-14 -2 Q0 14 14 -2 Q8 1 0 1 Q-8 1 -14 -2Z" fill="#c2410c" />
        <ellipse cx="0" cy="-2" rx="14" ry="3" fill="#9a3412" />
        <ellipse cx="0" cy="-2" rx="9" ry="1.6" fill="#fbbf24" />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------- Holi

/** A puff of gulal (coloured powder) that bursts and fades. */
export function ColourPuff({ left, top, color, size = 220, delay = 0, dur = 6 }: { left: string; top: string; color: string; size?: number; delay?: number; dur?: number }) {
  return (
    <div className="absolute" style={{ left, top, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}>
      <span
        className="fx-puff absolute inset-0 block rounded-full"
        style={v({ "--delay": `${delay * CALM}s`, "--dur": `${dur * CALM}s`, background: `radial-gradient(circle at 45% 45%, ${color}, ${color}88 35%, transparent 68%)` })}
      />
      <Firework left="50%" top="50%" colors={[color, "#ffffff"]} delay={delay - dur * 0.29} dur={dur} r={size * 0.55} n={14} />
    </div>
  );
}

export function Gujiya({ w = 60, fill = "#f2c57c" }: { w?: number; fill?: string }) {
  const crimps = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / 12;
    return { x: 30 + Math.cos(a) * 27, y: 30 + Math.sin(a) * 22 };
  });
  return (
    <svg viewBox="0 0 60 36" width={w} aria-hidden>
      <path d="M3 30 A27 22 0 0 1 57 30Z" fill={fill} />
      <path d="M10 29 A20 15 0 0 1 50 29" stroke="#c98a3a" strokeOpacity=".5" strokeWidth="1.2" fill="none" />
      {crimps.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r="2.6" fill="#d9a05b" />
      ))}
      <circle cx="24" cy="20" r="1" fill="#fffbe6" />
      <circle cx="34" cy="16" r="1" fill="#fffbe6" />
      <circle cx="40" cy="22" r="1" fill="#fffbe6" />
    </svg>
  );
}

export function GujiyaPlate({ w = 180 }: { w?: number }) {
  return (
    <div className="relative" style={{ width: w, height: w * 0.42 }} aria-hidden>
      <svg viewBox="0 0 180 76" width={w} className="absolute bottom-0" aria-hidden>
        <ellipse cx="90" cy="62" rx="86" ry="13" fill="url(#fx-gold)" />
        <ellipse cx="90" cy="59" rx="74" ry="9" fill="#fde68a" opacity=".6" />
      </svg>
      <div className="absolute bottom-[26%] left-[12%] flex items-end">
        <Gujiya w={w * 0.3} />
        <div className="-ml-[8%]">
          <Gujiya w={w * 0.3} fill="#eab969" />
        </div>
        <div className="-ml-[8%]">
          <Gujiya w={w * 0.3} />
        </div>
      </div>
      <div className="absolute bottom-[44%] left-[30%]">
        <Gujiya w={w * 0.3} fill="#f5cf8e" />
      </div>
    </div>
  );
}

export function GulalBowls({ w = 200 }: { w?: number }) {
  const bowls = ["#ec4899", "#facc15", "#22c55e", "#3b82f6", "#a855f7"];
  return (
    <svg viewBox="0 0 200 60" width={w} aria-hidden>
      {bowls.map((c, i) => {
        const x = 22 + i * 39;
        return (
          <g key={c}>
            <path d={`M${x - 18} 34 Q${x} 26 ${x + 18} 34 Q${x + 12} 18 ${x} 14 Q${x - 12} 18 ${x - 18} 34Z`} fill={c} />
            <path d={`M${x - 19} 34 H${x + 19} Q${x + 16} 54 ${x} 54 Q${x - 16} 54 ${x - 19} 34Z`} fill="url(#fx-gold)" />
          </g>
        );
      })}
    </svg>
  );
}

export function Thandai({ w = 46 }: { w?: number }) {
  return (
    <svg viewBox="0 0 46 90" width={w} aria-hidden>
      <path d="M6 10 H40 L35 86 H11Z" fill="url(#fx-glass)" stroke="#ffffff" strokeOpacity=".6" />
      <path d="M8.5 26 H37.5 L35 84 H11Z" fill="#fbd5c0" />
      <circle cx="18" cy="40" r="1.4" fill="#65a30d" />
      <circle cx="28" cy="52" r="1.4" fill="#65a30d" />
      <circle cx="22" cy="66" r="1.4" fill="#b45309" />
      <path d="M30 2 L24 60" stroke="#f472b6" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="23" cy="26" rx="14.5" ry="2.5" fill="#fde7da" />
    </svg>
  );
}

export function Pichkari({ w = 130, color = "#2563eb", splash = "#ec4899" }: { w?: number; color?: string; splash?: string }) {
  const drops = Array.from({ length: 12 }, (_, i) => ({
    x: `${40 + i * 8}px`,
    y: `${-30 - Math.sin((i / 11) * Math.PI) * 26 + i * 2}px`,
    d: `${i * 0.07}s`,
  }));
  return (
    <div className="relative" style={{ width: w, height: w * 0.5 }} aria-hidden>
      <div className="absolute" style={{ left: w * 0.78, top: w * 0.22 }}>
        {drops.map((s, i) => (
          <span key={i} className="fx-fountain absolute block size-[7px] rounded-full" style={v({ "--x": s.x, "--y": s.y, "--delay": s.d, "--dur": "1.1s", background: splash })} />
        ))}
      </div>
      <svg viewBox="0 0 130 65" width={w} className="absolute bottom-0" aria-hidden>
        <rect x="18" y="22" width="78" height="22" rx="11" fill={color} />
        <rect x="28" y="26" width="58" height="6" rx="3" fill="#ffffff" opacity=".35" />
        <path d="M96 28 L120 30 L120 36 L96 38Z" fill="#facc15" />
        <rect x="2" y="28" width="18" height="10" rx="3" fill="#f97316" />
        <rect x="40" y="44" width="12" height="18" rx="4" fill="#f97316" />
      </svg>
    </div>
  );
}

export function Dholak({ w = 90 }: { w?: number }) {
  return (
    <svg viewBox="0 0 90 56" width={w} aria-hidden>
      <path d="M10 6 Q45 -4 80 6 V50 Q45 60 10 50Z" fill="#b45309" />
      <ellipse cx="10" cy="28" rx="7" ry="22" fill="#fde7c2" />
      <ellipse cx="80" cy="28" rx="7" ry="22" fill="#f5d9a8" />
      <path d="M14 8 L30 48 L46 8 L62 48 L78 8" stroke="#fef3c7" strokeWidth="1.6" fill="none" />
      <path d="M12 26 H78" stroke="#dc2626" strokeWidth="3" opacity=".7" />
    </svg>
  );
}

// ---------------------------------------------------------------- New Year

export function Cake({ w = 130, candles = 3, accent = "#f472b6", label, lit = true }: { w?: number; candles?: number; accent?: string; label?: string; lit?: boolean }) {
  return (
    <svg viewBox="0 0 130 120" width={w} className="overflow-visible" aria-hidden>
      {Array.from({ length: candles }, (_, i) => {
        const x = 65 + (i - (candles - 1) / 2) * 20;
        return (
          <g key={i}>
            <rect x={x - 3} y="18" width="6" height="22" rx="2" fill={["#60a5fa", "#facc15", "#34d399", "#f472b6"][i % 4]} />
            <path d={`M${x - 3} 24 l6 -3 M${x - 3} 31 l6 -3`} stroke="#ffffff" strokeWidth="1.5" opacity=".7" />
            {lit ? (
              <Flame x={x} y={19} s={0.7} delay={i * 0.23} />
            ) : (
              <path d={`M${x} 16 q-4 -6 0 -12 q4 -6 0 -12`} stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" fill="none" className="fx-steam" />
            )}
          </g>
        );
      })}
      <ellipse cx="65" cy="112" rx="62" ry="8" fill="url(#fx-gold)" />
      <rect x="12" y="68" width="106" height="42" rx="6" fill="url(#fx-cake)" />
      <path d="M12 74 Q22 86 32 74 Q42 86 52 74 Q62 86 72 74 Q82 86 92 74 Q102 86 112 74 L118 74 V72 Q118 68 112 68 H18 Q12 68 12 72Z" fill="#fff" />
      <rect x="28" y="38" width="74" height="32" rx="5" fill={accent} />
      <path d="M28 44 Q37 54 46 44 Q55 54 64 44 Q73 54 82 44 Q91 54 102 44 V43 Q102 38 97 38 H33 Q28 38 28 43Z" fill="#ffffff" />
      {label ? (
        <text x="65" y="98" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffffff" fontFamily="var(--font-bricolage), sans-serif">
          {label}
        </text>
      ) : (
        [30, 50, 70, 90, 104].map((x, i) => <circle key={x} cx={x} cy={96} r="3" fill={["#facc15", "#60a5fa", "#34d399", "#fb7185", "#a78bfa"][i]} />)
      )}
    </svg>
  );
}

export function Champagne({ w = 150 }: { w?: number }) {
  const glass = (x: number, tilt: number) => (
    <g transform={`rotate(${tilt} ${x} 90)`}>
      <path d={`M${x - 14} 20 H${x + 14} Q${x + 14} 58 ${x} 62 Q${x - 14} 58 ${x - 14} 20Z`} fill="url(#fx-glass)" stroke="#ffffff" strokeOpacity=".7" />
      <path d={`M${x - 12} 32 H${x + 12} Q${x + 12} 56 ${x} 59 Q${x - 12} 56 ${x - 12} 32Z`} fill="#fcd34d" opacity=".85" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x - 5 + i * 5} cy={54} r="1.4" fill="#ffffff" className="fx-bubble" style={v({ "--delay": `${i * 0.7}s` })} />
      ))}
      <path d={`M${x} 62 V90 M${x - 11} 92 H${x + 11}`} stroke="#ffffff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 150 100" width={w} className="overflow-visible" aria-hidden>
      {glass(50, 16)}
      {glass(100, -16)}
      <g transform="translate(75 12)">
        {[0, 60, 120, 180, 240, 300].map((a, i) => (
          <line key={a} x1="0" y1="0" x2="11" y2="0" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" className="fx-spark" style={v({ "--a": `${a}deg`, "--delay": `${i * 0.1}s` })} />
        ))}
      </g>
    </svg>
  );
}

export function PartyPopper({ w = 90, flip = false }: { w?: number; flip?: boolean }) {
  const colors = ["#f472b6", "#facc15", "#60a5fa", "#34d399", "#f97316", "#a78bfa"];
  return (
    <svg viewBox="0 0 90 90" width={w} className="overflow-visible" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <g transform="translate(40 46)">
        {colors.map((c, i) => (
          <path
            key={c}
            d={`M0 0 q12 -10 24 0 q12 10 24 0`}
            stroke={c}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            className="fx-streamer"
            style={v({ "--a": `${-80 + i * 16}deg`, "--delay": `${i * 0.08}s` })}
          />
        ))}
        {colors.map((c, i) => (
          <rect key={`c${c}`} x={20 + i * 6} y={-30 + (i % 3) * 12} width="5" height="3" fill={c} className="fx-streamer" style={v({ "--a": `${-60 + i * 12}deg`, "--delay": `${0.2 + i * 0.05}s` })} />
        ))}
      </g>
      <path d="M10 84 L40 46 L50 58Z" fill="#7c3aed" />
      <path d="M18 74 L44 50 M24 80 L46 54" stroke="#facc15" strokeWidth="3" />
      <ellipse cx="45" cy="52" rx="7" ry="4" transform="rotate(40 45 52)" fill="#a78bfa" />
    </svg>
  );
}

export function PartyHat({ w = 50, color = "#60a5fa" }: { w?: number; color?: string }) {
  return (
    <svg viewBox="0 0 50 60" width={w} aria-hidden>
      <path d="M25 6 L46 56 H4Z" fill={color} />
      <path d="M16 28 L34 28 M10 42 L40 42" stroke="#ffffff" strokeWidth="4" opacity=".75" />
      <circle cx="25" cy="6" r="5" fill="#facc15" />
      <path d="M2 56 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0" stroke="#f472b6" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function DiscoBall({ w = 90 }: { w?: number }) {
  return (
    <div className="fx-sway" style={{ animationDuration: "6s" }}>
      <svg viewBox="0 0 90 160" width={w} className="overflow-visible" aria-hidden>
        <line x1="45" y1="0" x2="45" y2="60" stroke="#e5e7eb" strokeOpacity=".6" />
        <clipPath id="fx-ball">
          <circle cx="45" cy="100" r="36" />
        </clipPath>
        <circle cx="45" cy="100" r="36" fill="#cbd5e1" />
        <g clipPath="url(#fx-ball)">
          {Array.from({ length: 9 }, (_, r) =>
            Array.from({ length: 9 }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={9 + c * 8}
                y={64 + r * 8}
                width="7"
                height="7"
                fill={["#f8fafc", "#94a3b8", "#e2e8f0", "#c4b5fd", "#fbcfe8"][(r * 3 + c) % 5]}
                className={(r + c) % 4 === 0 ? "fx-twinkle" : undefined}
                style={{ animationDelay: `${((r * 7 + c) % 9) * 0.2}s` }}
              />
            )),
          )}
        </g>
        <circle cx="45" cy="100" r="36" fill="none" stroke="#ffffff" strokeOpacity=".5" />
        <path d="M33 80 l3 -7 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3z" fill="#ffffff" className="fx-twinkle" />
      </svg>
    </div>
  );
}

export function NumberBalloons({ text, w = 190 }: { text: string; w?: number }) {
  return (
    <div className="flex items-start gap-1" style={{ width: w }} aria-hidden>
      {text.split("").map((ch, i) => (
        <div key={i} className="fx-sway flex flex-col items-center" style={{ animationDelay: `${i * 0.6}s`, animationDuration: `${3.5 + i * 0.4}s` }}>
          <span className="block w-px bg-white/50" style={{ height: 22 + (i % 2) * 18 }} />
          <span
            className="font-display font-extrabold leading-none"
            style={{
              fontSize: w / 3.2,
              background: "linear-gradient(160deg, #fff7d1, #f5c451 45%, #b7791f)",
              WebkitBackgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 6px 14px rgba(245,196,81,.45))",
            }}
          >
            {ch}
          </span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Eid

export function Crescent({ w = 130 }: { w?: number }) {
  return (
    <svg viewBox="0 0 130 130" width={w} className="overflow-visible" aria-hidden>
      <circle cx="62" cy="62" r="60" fill="url(#fx-warm-glow)" opacity=".5" className="fx-glow" />
      <mask id="fx-crescent">
        <rect width="130" height="130" fill="#fff" />
        <circle cx="80" cy="50" r="40" fill="#000" />
      </mask>
      <circle cx="60" cy="62" r="44" fill="#fde68a" mask="url(#fx-crescent)" />
      <path d="M104 72 l3.5 8 8.5 1 -6.5 5.5 2 8.5 -7.5 -4.5 -7.5 4.5 2 -8.5 -6.5 -5.5 8.5 -1z" fill="#fde68a" className="fx-twinkle" />
    </svg>
  );
}

export function Fanoos({ w = 50, string = 50, color = "#f5c451", delay = 0 }: { w?: number; string?: number; color?: string; delay?: number }) {
  return (
    <div className="fx-sway" style={{ animationDelay: `${delay}s`, animationDuration: `${4.5 + (delay % 1.5)}s` }}>
      <svg viewBox={`0 0 50 ${string + 110}`} width={w} className="overflow-visible" aria-hidden>
        <line x1="25" y1="0" x2="25" y2={string} stroke={color} strokeOpacity=".7" strokeWidth="1.2" />
        <g transform={`translate(0 ${string})`}>
          <circle cx="25" cy="2" r="4" fill="none" stroke={color} strokeWidth="2" />
          <circle cx="25" cy="52" r="34" fill="url(#fx-warm-glow)" opacity=".55" className="fx-glow" />
          <path d="M25 6 Q40 14 40 24 H10 Q10 14 25 6Z" fill={color} />
          <rect x="8" y="24" width="34" height="4" rx="1" fill={color} />
          <path d="M10 28 H40 L36 76 H14Z" fill="#ffcf73" opacity=".9" className="fx-twinkle" style={{ animationDuration: "2.4s" }} />
          <path d="M10 28 H40 L36 76 H14Z M18 28 L20 76 M25 28 V76 M32 28 L30 76" stroke={color} strokeWidth="1.8" fill="none" />
          <path d="M14 46 Q25 34 36 46" stroke={color} strokeWidth="1.8" fill="none" />
          <rect x="12" y="76" width="26" height="5" rx="1.5" fill={color} />
          <path d="M16 81 L25 96 L34 81Z" fill={color} />
          <circle cx="25" cy="99" r="2.5" fill={color} />
        </g>
      </svg>
    </div>
  );
}

export function MosqueSkyline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 120" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden>
      <g fill="#164e4a" opacity=".9">
        <rect x="40" y="30" width="12" height="90" />
        <path d="M38 30 L46 8 L54 30Z" />
        <rect x="548" y="30" width="12" height="90" />
        <path d="M546 30 L554 8 L562 30Z" />
        <rect x="150" y="50" width="10" height="70" />
        <path d="M148 50 L155 32 L162 50Z" />
        <rect x="440" y="50" width="10" height="70" />
        <path d="M438 50 L445 32 L452 50Z" />
        <path d="M230 120 V74 Q300 -6 370 74 V120Z" />
        <path d="M295 14 h10 v10 h-10z" />
        <path d="M170 120 V90 Q200 56 230 90 V120Z" />
        <path d="M370 120 V90 Q400 56 430 90 V120Z" />
        <rect x="60" y="92" width="480" height="28" />
      </g>
      <g fill="#ffd27a">
        {[250, 280, 310, 340].map((x, i) => (
          <path key={x} d={`M${x} 110 V96 Q${x + 6} 88 ${x + 12} 96 V110Z`} className="fx-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
        {[188, 206, 388, 406].map((x, i) => (
          <rect key={x} x={x} y="100" width="7" height="10" rx="3" className="fx-twinkle" style={{ animationDelay: `${0.3 + i * 0.5}s` }} />
        ))}
      </g>
      <path d="M300 2 l2 5 5 .5 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 -.5z" fill="#fde68a" />
    </svg>
  );
}

export function SheerKhurma({ w = 110 }: { w?: number }) {
  return (
    <svg viewBox="0 0 110 80" width={w} className="overflow-visible" aria-hidden>
      {[38, 55, 72].map((x, i) => (
        <path key={x} d={`M${x} 26 q-6 -8 0 -16 q6 -8 0 -16`} stroke="#ffffff" strokeOpacity=".5" strokeWidth="2.5" fill="none" strokeLinecap="round" className="fx-steam" style={{ animationDelay: `${i * 0.8}s` }} />
      ))}
      <ellipse cx="55" cy="34" rx="46" ry="10" fill="#fdf2dc" />
      <path d="M22 32 q8 4 14 0 M44 36 q8 -4 14 0 M66 32 q8 4 14 0" stroke="#e8c79a" strokeWidth="2" fill="none" />
      <circle cx="40" cy="30" r="2.5" fill="#a16207" />
      <circle cx="62" cy="34" r="2.5" fill="#a16207" />
      <path d="M50 29 l6 -2 M70 30 l5 2" stroke="#65a30d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M9 34 Q12 74 55 74 Q98 74 101 34" fill="url(#fx-gold)" />
      <path d="M20 50 q35 14 70 0" stroke="#ffffff" strokeOpacity=".4" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function DatesPlate({ w = 100 }: { w?: number }) {
  return (
    <svg viewBox="0 0 100 44" width={w} aria-hidden>
      <ellipse cx="50" cy="34" rx="48" ry="9" fill="#e2e8f0" />
      <ellipse cx="50" cy="32" rx="40" ry="6" fill="#f8fafc" />
      {[24, 38, 52, 66, 76, 44, 60].map((x, i) => (
        <ellipse key={i} cx={x} cy={i > 4 ? 22 : 28} rx="8" ry="4.5" fill={i % 2 ? "#5b2a12" : "#7c3a16"} transform={`rotate(${i * 13 - 20} ${x} 28)`} />
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------- Birthday / farewell / any day

export function Balloon({ color, w = 46 }: { color: string; w?: number }) {
  return (
    <svg viewBox="0 0 46 110" width={w} aria-hidden>
      <path d="M23 2 C40 2 45 18 43 30 C40 46 30 56 23 58 C16 56 6 46 3 30 C1 18 6 2 23 2Z" fill={color} />
      <path d="M12 16 Q14 8 22 7" stroke="#ffffff" strokeOpacity=".55" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M20 58 L26 58 L23 63Z" fill={color} />
      <path d="M23 63 q-6 10 0 20 q6 10 0 26" stroke="#ffffff" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

export function HotAirBalloon({ w = 120 }: { w?: number }) {
  return (
    <svg viewBox="0 0 120 160" width={w} aria-hidden>
      <path d="M60 4 C100 4 116 34 110 60 C104 84 76 100 70 112 H50 C44 100 16 84 10 60 C4 34 20 4 60 4Z" fill="#f97316" />
      <path d="M60 4 C76 4 84 34 82 60 C80 84 72 100 70 112 H50 C48 100 40 84 38 60 C36 34 44 4 60 4Z" fill="#facc15" />
      <path d="M60 4 C66 4 68 34 67 60 C66 86 63 100 62 112 H58 C57 100 54 86 53 60 C52 34 54 4 60 4Z" fill="#ef4444" />
      <path d="M50 112 L48 132 M70 112 L72 132" stroke="#78350f" strokeWidth="1.5" />
      <rect x="44" y="130" width="32" height="22" rx="3" fill="#92400e" />
      <path d="M44 138 H76" stroke="#b45309" strokeWidth="2" />
    </svg>
  );
}

export function Cloud({ w = 160, opacity = 0.6 }: { w?: number; opacity?: number }) {
  return (
    <svg viewBox="0 0 160 70" width={w} aria-hidden>
      <path d="M30 62 Q4 62 8 44 Q12 28 32 32 Q36 10 62 12 Q84 0 100 18 Q124 10 130 34 Q156 34 152 52 Q150 64 130 62Z" fill="#ffffff" opacity={opacity} />
    </svg>
  );
}

export function Suitcase({ w = 110 }: { w?: number }) {
  return (
    <svg viewBox="0 0 110 100" width={w} aria-hidden>
      <path d="M40 18 V8 Q40 4 44 4 H66 Q70 4 70 8 V18" stroke="#78350f" strokeWidth="5" fill="none" />
      <rect x="6" y="18" width="98" height="72" rx="10" fill="#0d9488" />
      <rect x="6" y="18" width="98" height="72" rx="10" fill="none" stroke="#115e59" strokeWidth="3" />
      <path d="M30 18 V90 M80 18 V90" stroke="#115e59" strokeWidth="5" />
      <circle cx="54" cy="44" r="11" fill="#f472b6" />
      <text x="54" y="48" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">✈</text>
      <rect x="62" y="58" width="16" height="12" rx="2" fill="#facc15" transform="rotate(-12 70 64)" />
      <rect x="34" y="62" width="18" height="10" rx="5" fill="#60a5fa" transform="rotate(8 43 67)" />
      <circle cx="22" cy="94" r="5" fill="#334155" />
      <circle cx="88" cy="94" r="5" fill="#334155" />
    </svg>
  );
}

export function Signpost({ w = 130, label = "Next adventure" }: { w?: number; label?: string }) {
  return (
    <svg viewBox="0 0 130 130" width={w} aria-hidden>
      <rect x="20" y="20" width="8" height="108" rx="2" fill="#92400e" />
      <path d="M14 26 H110 L124 40 L110 54 H14Z" fill="#fef3c7" />
      <text x="62" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c2d12" fontFamily="var(--font-bricolage), sans-serif">
        {label} →
      </text>
      <path d="M34 66 H6 L-6 78 L6 90 H34Z" fill="#fde68a" opacity=".85" />
    </svg>
  );
}

export function WavingHand({ w = 70 }: { w?: number }) {
  return (
    <div style={{ width: w, fontSize: w * 0.8, lineHeight: 1 }} aria-hidden>
      <span className="fx-wave inline-block">👋</span>
    </div>
  );
}

export function Bouquet({ w = 80 }: { w?: number }) {
  const flowers = [
    [24, 26, "#f472b6"],
    [42, 18, "#facc15"],
    [58, 28, "#fb7185"],
    [34, 40, "#a78bfa"],
    [52, 44, "#f97316"],
  ] as const;
  return (
    <svg viewBox="0 0 80 110" width={w} aria-hidden>
      <path d="M40 56 L28 104 M40 56 L52 104 M40 56 V104" stroke="#15803d" strokeWidth="2.5" />
      <path d="M22 70 L40 108 L58 70Z" fill="#fde68a" />
      <path d="M22 70 L40 108 L40 70Z" fill="#fcd34d" />
      {flowers.map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-6" rx="4.5" ry="7" fill={c} transform={`rotate(${a})`} />
          ))}
          <circle r="3.5" fill="#fef3c7" />
        </g>
      ))}
    </svg>
  );
}
