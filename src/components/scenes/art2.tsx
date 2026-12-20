/**
 * Second set of festive props: the big Santa, Holi colour fights, birthday confetti
 * cannons and a New Year city. Original artwork; animated with fx-* classes.
 */
import type { CSSProperties } from "react";
import { Balloon, CALM, Firework, Gift, SantaSleigh } from "./art";
import { Tap, type TapHandler } from "./Tap";

type V = CSSProperties & Record<`--${string}`, string | number>;
const v = (o: Record<string, string | number>) => o as V;

// ---------------------------------------------------------------- Christmas

const FLY_DUR = 24;
/** Start the flight part-way through, so Santa is already arriving when the page opens. */
const FLY_DELAY = -5;
const GIFT_COLORS = [
  ["#ef4444", "#fde68a"],
  ["#22c55e", "#ffffff"],
  ["#3b82f6", "#fde68a"],
  ["#facc15", "#dc2626"],
  ["#a855f7", "#ffffff"],
  ["#f472b6", "#fde68a"],
] as const;
const DROPS = Array.from({ length: 4 }, (_, i) => ({ f: 0.22 + i * 0.15, color: GIFT_COLORS[i % 6][0], ribbon: GIFT_COLORS[i % 6][1] }));

/** Where the sleigh's sack is at fraction f of its flight (matches the fx-fly keyframes). */
function sackAt(f: number) {
  const x = `calc(${(-45 + 160 * f).toFixed(2)}vw + 40px)`;
  const y = f < 0.5 ? 40 - 100 * f : -10 + 80 * (f - 0.5);
  return { x, y: `${(y + 46).toFixed(1)}px` };
}

/**
 * Santa's sleigh crossing the sky. Presents tumble out of the sack along the way and keep
 * falling from where they were dropped, so the drops are their own synced animations.
 */
export function SantaFlight({ big = true, onTap }: { big?: boolean; onTap?: TapHandler }) {
  const keyframes = DROPS.map(({ f }, i) => {
    const { x, y } = sackAt(f);
    const p = (n: number) => `${(n * 100).toFixed(2)}%`;
    return `@keyframes fx-gift-${i} {
      0%, ${p(f - 0.002)} { opacity: 0; transform: translate(${x}, ${y}) rotate(0); }
      ${p(f)} { opacity: 1; transform: translate(${x}, ${y}) rotate(0); animation-timing-function: cubic-bezier(.45,0,.85,.55); }
      ${p(f + 0.15)} { opacity: 1; transform: translate(calc(${x} + 7vw), calc(${y} + 78vh)) rotate(330deg); }
      ${p(f + 0.17)}, 100% { opacity: 0; transform: translate(calc(${x} + 7.5vw), calc(${y} + 80vh)) rotate(360deg); }
    }`;
  }).join("\n");

  return (
    <>
      <style>{keyframes}</style>
      <div className="absolute inset-x-0 top-[8%]">
        <div
          className={`fx-fly absolute left-0 top-0 ${big ? "w-[240px] sm:w-[380px]" : "w-[220px] sm:w-[320px]"}`}
          style={v({ "--dur": `${FLY_DUR}s`, "--delay": `${FLY_DELAY}s` })}
        >
          <Tap sky onTap={onTap ?? (() => {})} label="Tap Santa for goodies!" className="absolute inset-0" style={{ inset: "-10% -4%" }}>
            <span />
          </Tap>
          {/* magic dust trailing behind */}
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="fx-twinkle absolute block rounded-full"
              style={{
                left: `${-6 - i * 5}%`,
                top: `${58 + Math.sin(i) * 10}%`,
                width: 6 - i * 0.4,
                height: 6 - i * 0.4,
                background: i % 2 ? "#fde68a" : "#ffffff",
                boxShadow: "0 0 8px #fde68a",
                opacity: 1 - i * 0.09,
                animationDelay: `${i * 0.15}s`,
                animationDuration: ".6s",
              }}
            />
          ))}
          <div className="fx-bob">
            <SantaSleigh />
          </div>
        </div>
        {DROPS.map((d, i) => (
          <div key={i} className="absolute left-0 top-0" style={{ animation: `fx-gift-${i} ${FLY_DUR}s linear ${FLY_DELAY}s infinite` }}>
            <Gift w={big ? 30 : 22} color={d.color} ribbon={d.ribbon} />
          </div>
        ))}
      </div>
    </>
  );
}

/** A big standing Santa waving, with his sack over one shoulder. */
export function BigSanta({ w = 170 }: { w?: number }) {
  return (
    <div className="relative" style={{ width: w }} aria-hidden>
      <svg viewBox="0 0 160 200" width={w} className="overflow-visible">
        {/* sack */}
        <ellipse cx="128" cy="96" rx="28" ry="34" fill="#8b5a2b" />
        <path d="M110 70 Q128 56 146 70" stroke="#6b4423" strokeWidth="4" fill="none" />
        <rect x="114" y="52" width="14" height="14" rx="2" fill="#22c55e" />
        <rect x="119.5" y="52" width="3" height="14" fill="#fde68a" />
        <rect x="129" y="48" width="14" height="16" rx="2" fill="#3b82f6" />
        <rect x="134.5" y="48" width="3" height="16" fill="#fde68a" />
        {/* legs + boots */}
        <rect x="52" y="148" width="20" height="40" rx="4" fill="#c81e1e" />
        <rect x="86" y="148" width="20" height="40" rx="4" fill="#c81e1e" />
        <ellipse cx="58" cy="192" rx="16" ry="7" fill="#1f1f1f" />
        <ellipse cx="100" cy="192" rx="16" ry="7" fill="#1f1f1f" />
        {/* body */}
        <ellipse cx="79" cy="118" rx="47" ry="45" fill="#d61f1f" />
        <ellipse cx="66" cy="104" rx="16" ry="24" fill="#ffffff" opacity=".12" />
        <rect x="74" y="78" width="10" height="80" fill="#ffffff" />
        <rect x="30" y="150" width="98" height="13" rx="6.5" fill="#ffffff" />
        <rect x="32" y="118" width="94" height="12" fill="#1f1f1f" />
        <rect x="70" y="115" width="18" height="18" rx="3" fill="none" stroke="#facc15" strokeWidth="3.5" />
        {/* arm holding sack */}
        <path d="M112 92 Q126 80 128 66" stroke="#d61f1f" strokeWidth="14" strokeLinecap="round" fill="none" />
        <circle cx="128" cy="64" r="8" fill="#1f1f1f" />
        {/* waving arm */}
        <g className="fx-arm">
          <path d="M44 94 Q30 78 24 54" stroke="#d61f1f" strokeWidth="14" strokeLinecap="round" fill="none" />
          <rect x="15" y="52" width="20" height="7" rx="3.5" fill="#ffffff" transform="rotate(-20 25 55)" />
          <circle cx="22" cy="46" r="8.5" fill="#1f1f1f" />
        </g>
        {/* head */}
        <circle cx="79" cy="58" r="21" fill="#f6c7a6" />
        <path d="M56 58 Q60 102 79 106 Q98 102 102 58 Q92 72 79 72 Q66 72 56 58Z" fill="#ffffff" />
        <path d="M66 70 Q72 64 79 69 Q86 64 92 70 Q86 74 79 71 Q72 74 66 70Z" fill="#f1f5f9" />
        <circle cx="71" cy="56" r="2.4" fill="#1a1a1a" />
        <circle cx="87" cy="56" r="2.4" fill="#1a1a1a" />
        <path d="M67 50 q4 -3 8 0 M83 50 q4 -3 8 0" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="79" cy="63" r="4" fill="#ef8f7a" />
        <circle cx="64" cy="64" r="4" fill="#f87171" opacity=".35" />
        <circle cx="94" cy="64" r="4" fill="#f87171" opacity=".35" />
        <path d="M74 78 Q79 82 84 78" stroke="#b91c1c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* hat */}
        <path d="M57 44 Q62 14 90 16 Q112 18 118 34 Q104 26 96 30 Q100 40 101 44Z" fill="#d61f1f" />
        <circle cx="119" cy="36" r="7" fill="#ffffff" />
        <rect x="53" y="38" width="52" height="12" rx="6" fill="#ffffff" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- Holi

/** A ball of colour that arcs through the air and bursts into a cloud where it lands. */
export function ColourThrow({
  left,
  top,
  dx,
  dy,
  h = 160,
  color,
  delay = 0,
  dur = 5,
  size = 220,
}: {
  left: string;
  top: string;
  dx: number;
  dy: number;
  h?: number;
  color: string;
  delay?: number;
  dur?: number;
  size?: number;
}) {
  const t = { "--dur": `${dur * CALM}s`, "--delay": `${delay * CALM}s` };
  return (
    <div className="absolute" style={{ left, top }}>
      <div className="fx-throw-x absolute" style={v({ ...t, "--dx": `${dx}px` })}>
        <div className="fx-throw-y" style={v({ ...t, "--h": `${h}px`, "--dy": `${dy}px` })}>
          <span className="block size-5 rounded-full" style={{ background: `radial-gradient(circle at 35% 35%, #fff8, ${color} 55%)`, boxShadow: `0 0 18px ${color}` }} />
        </div>
      </div>
      <div className="absolute" style={{ left: dx + 10, top: dy + 10 }}>
        <span
          className="fx-splash absolute block rounded-full"
          style={v({ ...t, width: size, height: size, left: -size / 2, top: -size / 2, background: `radial-gradient(circle, ${color}ee, ${color}88 38%, transparent 68%)` })}
        />
        <Firework left="0" top="0" colors={[color, "#ffffff", color]} delay={delay + dur * 0.08} dur={dur} r={size * 0.5} n={16} trail={false} />
      </div>
    </div>
  );
}

/** A paint splat that slaps onto the screen edge and fades. */
export function Splat({ color, w = 140, delay = 0, dur = 7 }: { color: string; w?: number; delay?: number; dur?: number }) {
  const blobs = [
    [0, 34, 12],
    [50, 36, 10],
    [100, 32, 13],
    [150, 38, 9],
    [200, 33, 12],
    [250, 37, 10],
    [300, 34, 11],
  ];
  const drops = [
    [20, 58, 4],
    [130, 56, 5],
    [220, 60, 3.5],
    [280, 54, 4.5],
  ];
  const pt = (a: number, r: number) => [60 + Math.cos((a * Math.PI) / 180) * r, 60 + Math.sin((a * Math.PI) / 180) * r];
  return (
    <svg viewBox="0 0 120 120" width={w} aria-hidden className="overflow-visible">
      <g className="fx-splat" style={v({ "--delay": `${delay * CALM}s`, "--dur": `${dur * CALM}s` })} fill={color}>
        <circle cx="60" cy="60" r="32" />
        {blobs.map(([a, r, s], i) => {
          const [x, y] = pt(a, r);
          return <circle key={i} cx={x} cy={y} r={s} />;
        })}
        {drops.map(([a, r, s], i) => {
          const [x, y] = pt(a, r);
          return <circle key={`d${i}`} cx={x} cy={y} r={s} />;
        })}
      </g>
    </svg>
  );
}

/** A kid in a colour-stained kurta throwing gulal. */
export function HoliKid({ w = 110, flip = false, skin = "#8d5524", color = "#ec4899" }: { w?: number; flip?: boolean; skin?: string; color?: string }) {
  return (
    <svg viewBox="0 0 110 130" width={w} className="overflow-visible" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      {/* gulal cloud from the raised hand */}
      <circle cx="88" cy="20" r="26" fill={color} opacity=".6" className="fx-puff" style={v({ "--dur": "2.4s", transformBox: "fill-box", transformOrigin: "50% 50%" })} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={92 + i * 4} cy={16 - (i % 2) * 6} r="2.5" fill={color} className="fx-twinkle" style={{ animationDelay: `${i * 0.2}s`, animationDuration: ".8s" }} />
      ))}
      {/* legs */}
      <path d="M34 72 L30 116 H44 L46 92 L50 116 H64 L60 72Z" fill="#f8fafc" />
      <circle cx="40" cy="100" r="4" fill="#22c55e" opacity=".8" />
      {/* kurta with colour stains */}
      <path d="M28 52 Q46 40 64 52 L68 88 Q46 96 24 88Z" fill="#ffffff" />
      <circle cx="36" cy="66" r="6" fill={color} opacity=".75" />
      <circle cx="56" cy="78" r="5" fill="#facc15" opacity=".85" />
      <circle cx="48" cy="58" r="3.5" fill="#3b82f6" opacity=".8" />
      <circle cx="30" cy="82" r="4" fill="#22c55e" opacity=".75" />
      {/* throwing arm (raised) */}
      <path d="M58 54 Q72 42 84 26" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="86" cy="23" r="5" fill={skin} />
      <circle cx="86" cy="23" r="3" fill={color} opacity=".7" />
      {/* other arm */}
      <path d="M30 56 Q22 70 28 80" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="28" cy="81" r="4.2" fill={skin} />
      {/* head */}
      <circle cx="46" cy="34" r="15" fill={skin} />
      <path d="M31 32 Q32 16 46 17 Q61 17 61 31 Q54 24 46 26 Q38 24 31 32Z" fill="#1c1917" />
      <path d="M33 26 Q40 18 50 20" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".85" />
      <circle cx="40" cy="40" r="4" fill={color} opacity=".55" />
      <circle cx="56" cy="38" r="3.5" fill="#facc15" opacity=".6" />
      <circle cx="51" cy="34" r="1.6" fill="#1c1917" />
      <circle cx="42" cy="34" r="1.6" fill="#1c1917" />
      <path d="M41 41 Q47 47 53 41" stroke="#1c1917" strokeWidth="1.8" fill="#7f1d1d" strokeLinecap="round" />
      <rect x="28" y="114" width="18" height="6" rx="3" fill="#78350f" />
      <rect x="48" y="114" width="18" height="6" rx="3" fill="#78350f" />
    </svg>
  );
}

/** Colour-splattered ground for Holi. */
export function HoliFloor() {
  const splats = [
    [4, "#ff2d95"],
    [13, "#facc15"],
    [24, "#22c55e"],
    [33, "#3b82f6"],
    [45, "#a855f7"],
    [55, "#ff7a00"],
    [66, "#ff2d95"],
    [77, "#22c55e"],
    [87, "#facc15"],
    [96, "#3b82f6"],
  ] as const;
  return (
    <div className="absolute inset-x-0 bottom-0 h-14">
      <div className="absolute inset-x-0 bottom-0 h-10 rounded-t-[50%] bg-white/50" />
      {splats.map(([x, c], i) => (
        <span
          key={i}
          className="absolute bottom-1 block rounded-[50%] blur-[2px]"
          style={{ left: `${x}%`, width: 70 + (i % 3) * 30, height: 18 + (i % 2) * 8, marginLeft: -40, background: c, opacity: 0.55 }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Birthday

/** Confetti blasting up from a corner, tumbling as it goes. */
export function ConfettiCannon({ side, delay = 0 }: { side: "left" | "right"; delay?: number }) {
  const colors = ["#f472b6", "#60a5fa", "#facc15", "#34d399", "#a78bfa", "#fb7185", "#f97316"];
  const dir = side === "left" ? 1 : -1;
  return (
    <div className="absolute bottom-0" style={{ [side]: "2%" }}>
      {Array.from({ length: 16 }, (_, i) => {
        const x = dir * (60 + (i % 10) * 34);
        const y = -(260 + ((i * 37) % 260));
        return (
          <span
            key={i}
            className="fx-fountain absolute block"
            style={v({ "--x": `${x}px`, "--y": `${y}px`, "--dur": `${2.8 * CALM * 1.6}s`, "--delay": `${(delay + (i % 6) * 0.05) * CALM}s` })}
          >
            <span
              className="fx-tumble block"
              style={v({
                "--spin": `${0.5 + (i % 4) * 0.2}s`,
                width: i % 3 ? 10 : 7,
                height: i % 3 ? 5 : 7,
                borderRadius: i % 3 ? 1 : 99,
                background: colors[i % colors.length],
              })}
            />
          </span>
        );
      })}
    </div>
  );
}

/** A curly ribbon streamer hanging from the top edge. */
export function CurlyRibbon({ color, h = 140, delay = 0 }: { color: string; h?: number; delay?: number }) {
  const loops = Math.round(h / 22);
  const d = Array.from({ length: loops }, (_, i) => `q${i % 2 ? -14 : 14} 11 0 22`).join(" ");
  return (
    <div className="fx-sway" style={{ animationDelay: `${delay}s`, animationDuration: "3.6s" }}>
      <svg viewBox={`-20 0 40 ${h}`} width="40" height={h} aria-hidden>
        <path d={`M0 0 ${d}`} stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function Cupcake({ w = 64, frosting = "#f9a8d4", cup = "#60a5fa" }: { w?: number; frosting?: string; cup?: string }) {
  return (
    <svg viewBox="0 0 64 80" width={w} className="overflow-visible" aria-hidden>
      <rect x="30" y="2" width="4" height="14" rx="1.5" fill="#fde68a" />
      <path d="M32 -10 C36 -4 36 0 32 3 C28 0 28 -4 32 -10Z" fill="#ff8a1f" className="fx-flame" />
      <path d="M10 44 H54 L48 78 H16Z" fill={cup} />
      <path d="M18 44 L21 78 M28 44 L29 78 M36 44 L35 78 M46 44 L43 78" stroke="#ffffff" strokeOpacity=".45" strokeWidth="2.5" />
      <path d="M8 46 Q4 34 16 32 Q14 20 28 22 Q32 12 40 20 Q54 18 50 32 Q62 34 56 46Z" fill={frosting} />
      <circle cx="32" cy="17" r="5" fill="#dc2626" />
      {[
        [20, 36, "#60a5fa"],
        [38, 30, "#facc15"],
        [46, 40, "#34d399"],
        [28, 28, "#ffffff"],
      ].map(([x, y, c], i) => (
        <rect key={i} x={Number(x)} y={Number(y)} width="5" height="2" rx="1" fill={String(c)} transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </svg>
  );
}

/** Three balloons tied to a gift. */
export function BalloonGift({ w = 110 }: { w?: number }) {
  return (
    <div className="relative" style={{ width: w, height: w * 1.6 }} aria-hidden>
      <div className="fx-bob absolute left-[2%] top-0" style={{ animationDuration: "3.4s" }}>
        <Balloon color="#f472b6" w={w * 0.4} />
      </div>
      <div className="fx-bob absolute left-[30%] -top-[8%]" style={{ animationDuration: "4.1s", animationDelay: ".6s" }}>
        <Balloon color="#facc15" w={w * 0.44} />
      </div>
      <div className="fx-bob absolute left-[58%] top-[4%]" style={{ animationDuration: "3.8s", animationDelay: "1.1s" }}>
        <Balloon color="#60a5fa" w={w * 0.4} />
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <Gift w={w * 0.5} color="#a78bfa" ribbon="#fde68a" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- New Year

/** A bigger firework with an outer and an inner ring. */
export function BigFirework({ left, top, colors, delay = 0, dur = 4.6, r = 110 }: { left: string; top: string; colors: string[]; delay?: number; dur?: number; r?: number }) {
  return (
    <>
      <Firework left={left} top={top} colors={colors} delay={delay} dur={dur} r={r} n={26} />
      <Firework left={left} top={top} colors={[colors[1] ?? "#fff", colors[0]]} delay={delay} dur={dur} r={r * 0.55} n={16} trail={false} />
    </>
  );
}

/** Ribbons and confetti falling from the top of the screen. */
export function FallingStreamers({ count = 16 }: { count?: number }) {
  const colors = ["#f5c451", "#f472b6", "#60a5fa", "#a78bfa", "#34d399", "#ffffff"];
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="fx-fall absolute top-0 block"
          style={v({ left: `${(i * 61) % 100}%`, "--dur": `${(7 + (i % 5) * 1.6) * CALM}s`, "--delay": `${(-(i * 1.3) % 9) * CALM}s` })}
        >
          <span
            className="fx-tumble block"
            style={v({
              "--spin": `${1 + (i % 3) * 0.4}s`,
              width: i % 2 ? 4 : 9,
              height: i % 2 ? 18 : 6,
              borderRadius: 2,
              background: colors[i % colors.length],
              opacity: 0.9,
            })}
          />
        </span>
      ))}
    </>
  );
}

/** A city skyline at midnight, windows lit, a clock tower ticking towards twelve. */
export function CitySkyline({ className = "" }: { className?: string }) {
  const buildings = [
    [0, 70, 60],
    [62, 110, 46],
    [110, 54, 70],
    [182, 130, 50],
    [234, 86, 64],
    [370, 96, 56],
    [428, 140, 44],
    [474, 64, 74],
    [550, 118, 52],
    [604, 78, 66],
    [672, 104, 50],
    [724, 60, 76],
  ] as const;
  return (
    <svg viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      {[...buildings.map(([x, h, w]) => [x, h, w] as const), ...buildings.map(([x, h, w]) => [x + 800, h, w] as const)]
        .map(([x, h, w]) => [x < 800 ? x + 32 : x + 32, h, w] as const)
        .filter(([x, , w]) => x + w < 772 || x > 868)
        .map(([x, h, w], i) => (
        <g key={i}>
          <rect x={x} y={160 - h} width={w} height={h} fill={i % 2 ? "#221d52" : "#1b1744"} />
          {Array.from({ length: Math.floor((h - 16) / 16) }, (_, r) =>
            Array.from({ length: Math.floor((w - 8) / 14) }, (_, c) =>
              (r * 3 + c + i) % 3 !== 0 ? (
                <rect
                  key={`${r}-${c}`}
                  x={x + 6 + c * 14}
                  y={160 - h + 10 + r * 16}
                  width="7"
                  height="8"
                  rx="1"
                  fill="#fde68a"
                  opacity=".85"
                  className={(r + c + i) % 5 === 0 ? "fx-twinkle" : undefined}
                  style={{ animationDelay: `${((r + c * 3 + i) % 7) * 0.4}s` }}
                />
              ) : null,
            ),
          )}
        </g>
      ))}
      {/* clock tower, centred */}
      <g transform="translate(486 0)">
      <rect x="306" y="40" width="56" height="120" fill="#2a2466" />
      <path d="M300 40 L334 4 L368 40Z" fill="#2a2466" />
      <circle cx="334" cy="66" r="21" fill="#fff7d6" stroke="#f5c451" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="334" y1="48" x2="334" y2="51" stroke="#7c5c12" strokeWidth="1.6" transform={`rotate(${i * 30} 334 66)`} />
      ))}
      <line x1="334" y1="66" x2="334" y2="53" stroke="#1e1b4b" strokeWidth="2.6" strokeLinecap="round" transform="rotate(-6 334 66)" />
      <line x1="334" y1="66" x2="334" y2="49" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" transform="rotate(-2 334 66)" />
      {/* second hand: symmetric about the centre so it spins around its own middle */}
      <line x1="334" y1="83" x2="334" y2="49" stroke="#e11d48" strokeWidth="1" className="fx-tick" style={v({ transformBox: "fill-box", transformOrigin: "50% 50%", "--dur": "6s" })} />
      <circle cx="334" cy="66" r="2" fill="#1e1b4b" />
      {[316, 340].map((x) => (
        <rect key={x} x={x} y="100" width="12" height="16" rx="6" fill="#fde68a" className="fx-twinkle" />
      ))}
      </g>
    </svg>
  );
}

/** A champagne bottle popping its cork with a fountain of fizz. */
export function PoppingBottle({ w = 70 }: { w?: number }) {
  const fizz = Array.from({ length: 16 }, (_, i) => ({ x: `${((i % 8) - 3) * 7}px`, y: `${-50 - (i % 4) * 14}px`, d: `${(i * 0.09) % 1.4}s` }));
  return (
    <div className="relative" style={{ width: w, height: w * 2 }} aria-hidden>
      <div className="absolute" style={{ left: w * 0.62, top: w * 0.22 }}>
        {fizz.map((s, i) => (
          <span key={i} className="fx-fountain absolute block size-[6px] rounded-full bg-[#fff7d1]" style={v({ "--x": s.x, "--y": s.y, "--delay": s.d, "--dur": "1.4s" })} />
        ))}
      </div>
      <svg viewBox="0 0 70 140" width={w} className="absolute bottom-0 overflow-visible">
        <g transform="rotate(18 35 130)">
          <rect x="28" y="0" width="14" height="10" rx="3" fill="#d6b48a" className="fx-cork" />
          <path d="M28 10 H42 V34 Q58 46 58 66 V132 Q58 138 52 138 H18 Q12 138 12 132 V66 Q12 46 28 34Z" fill="#14532d" />
          <path d="M28 10 H42 V30 H28Z" fill="url(#fx-gold)" />
          <rect x="16" y="76" width="38" height="34" rx="4" fill="#fef3c7" />
          <text x="35" y="97" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c2d12" fontFamily="var(--font-bricolage), sans-serif">
            HNY
          </text>
          <path d="M18 52 Q20 44 26 40" stroke="#ffffff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </div>
  );
}
