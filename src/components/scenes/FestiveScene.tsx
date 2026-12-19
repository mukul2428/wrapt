"use client";

import { useEffect, useRef, useState } from "react";
import { PALETTE, useFx, type Fx } from "@/components/fx/FxLayer";
import type { Occasion } from "@/lib/themes";
import { centerOf, Tap } from "./Tap";
import {
  Anar,
  Balloon,
  Bouquet,
  BUNTING_TILE,
  Cake,
  Candle,
  CandyCane,
  Champagne,
  Cloud,
  ColourPuff,
  Cottage,
  Crescent,
  DatesPlate,
  Dholak,
  DiscoBall,
  Diya,
  Fanoos,
  Firework,
  Garland,
  Gift,
  GujiyaPlate,
  GulalBowls,
  HotAirBalloon,
  MARIGOLD_TILE,
  MosqueSkyline,
  NumberBalloons,
  PartyHat,
  PartyPopper,
  Pichkari,
  PineTree,
  Rangoli,
  SceneDefs,
  SheerKhurma,
  Signpost,
  Snowman,
  SparklerKid,
  SkyLantern,
  Suitcase,
  Thandai,
  WavingHand,
} from "./art";
import {
  BalloonGift,
  BigFirework,
  BigSanta,
  CitySkyline,
  ColourThrow,
  ConfettiCannon,
  Cupcake,
  CurlyRibbon,
  FallingStreamers,
  HoliFloor,
  HoliKid,
  PoppingBottle,
  SantaFlight,
  Splat,
} from "./art2";

export type SceneLevel = "full" | "ambient";

const HOLI = ["#ff2d95", "#ffd400", "#22c55e", "#3b82f6", "#a855f7", "#ff7a00"];
const NY = ["#f5c451", "#ffffff", "#60a5fa", "#f472b6", "#a78bfa"];
const DIWALI_FW = [
  ["#ffd166", "#ff7a00", "#ffffff"],
  ["#ff4d6d", "#ffd166", "#ffffff"],
  ["#7bdff2", "#b2f7ef", "#ffffff"],
];
const DIWALI_ALL = ["#ffd166", "#ff7a00", "#ff4d6d", "#ffffff", "#fde68a"];
const GOODIES = ["🎁", "🍬", "🍭", "🍪", "🍫", "🧸", "⭐", "🎀"];
const BALLOON_COLORS = ["#f472b6", "#60a5fa", "#facc15", "#34d399", "#a78bfa", "#fb7185", "#f97316", "#38bdf8", "#e879f9"];

function nextYear() {
  const d = new Date();
  return String(d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear());
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** A burst of fireworks all over the screen. */
function volley(fx: Fx, colors: string[], n = 8, gap = 240) {
  for (let i = 0; i < n; i++) {
    window.setTimeout(() => fx.firework(innerWidth * rand(0.1, 0.9), innerHeight * rand(0.12, 0.5), colors, true), i * gap);
  }
}

/**
 * The festive "sky" for an occasion: things that hang, fly or burst above the content.
 * Covers the first screen only and scrolls away, so long pages stay easy to read.
 * Sky props are tappable only on playful pages (see ThemeShell).
 */
export function SceneSky({ occasion, level = "full" }: { occasion: Occasion | string; level?: SceneLevel }) {
  const full = level === "full";
  const fx = useFx();
  const [popped, setPopped] = useState<number[]>([]);
  const counting = useRef(false);

  const celebrate = () => {
    if (counting.current) return;
    counting.current = true;
    volley(fx, PALETTE.firework, 6, 220);
    window.setTimeout(() => (counting.current = false), 1500);
  };

  return (
    <div aria-hidden className={`fx-scene pointer-events-none absolute inset-x-0 top-0 h-screen overflow-x-clip ${full ? "" : "opacity-60"}`}>
      <SceneDefs />
      {occasion === "santa" && (
        <>
          <Tap sky label="A wish upon the moon" onTap={(x, y) => fx.sparkles(x, y, PALETTE.gold, 40)} className="absolute right-[6%] top-[9%] hidden size-36 sm:block">
            <div className="size-full rounded-full opacity-80" style={{ background: "radial-gradient(circle at 40% 40%, #fffbea, #fde9a8 55%, #fde9a800 72%)" }} />
          </Tap>
          <SantaFlight
            big={full}
            onTap={(x, y) => {
              fx.goodies(x, y, GOODIES, 8);
              fx.sparkles(x, y, PALETTE.gold, 30);
            }}
          />
        </>
      )}

      {occasion === "diwali" && (
        <>
          <Garland tile={MARIGOLD_TILE} height={30} />
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, PALETTE.gold, 36)} className="absolute left-[1.5%] top-0 hidden w-12 sm:block">
            <SkyLantern color="#f97316" string={70} w={48} />
          </Tap>
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, ["#f9a8d4", "#ffd166", "#ffffff"], 36)} className="absolute right-[2%] top-0 w-[52px]">
            <SkyLantern color="#db2777" string={110} w={52} delay={1.2} />
          </Tap>
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, ["#c4b5fd", "#ffd166", "#ffffff"], 36)} className="absolute left-[54%] top-0 hidden w-11 lg:block">
            <SkyLantern color="#7c3aed" string={40} w={44} delay={0.6} />
          </Tap>
          {full && (
            <>
              <Firework left="20%" top="18%" colors={DIWALI_FW[0]} delay={0.5} dur={4.6} />
              <Firework left="70%" top="14%" colors={DIWALI_FW[1]} delay={2.1} dur={5} r={80} />
              <Firework left="88%" top="34%" colors={DIWALI_FW[2]} delay={3.4} dur={4.4} r={56} />
              <Firework left="42%" top="10%" colors={DIWALI_FW[1]} delay={1.4} dur={5.4} r={62} />
            </>
          )}
        </>
      )}

      {occasion === "holi" && (
        <>
          <ColourPuff left="12%" top="24%" color={HOLI[0]} delay={0} size={240} />
          <ColourPuff left="86%" top="18%" color={HOLI[1]} delay={1.5} size={280} />
          <ColourPuff left="60%" top="66%" color={HOLI[2]} delay={3} size={220} />
          {/* colour balls flying across and bursting where they land */}
          <ColourThrow left="0%" top="85%" dx={360} dy={-420} h={180} color={HOLI[3]} delay={0.4} dur={5.2} />
          <ColourThrow left="100%" top="80%" dx={-420} dy={-360} h={200} color={HOLI[4]} delay={2.2} dur={5.6} />
          {full && (
            <>
              <ColourThrow left="0%" top="55%" dx={520} dy={-260} h={160} color={HOLI[5]} delay={3.6} dur={5} size={260} />
              <ColourThrow left="100%" top="40%" dx={-300} dy={-180} h={120} color={HOLI[0]} delay={1.1} dur={4.6} />
              <ColourPuff left="46%" top="8%" color={HOLI[4]} delay={2.2} size={190} />
              <div className="absolute -left-10 top-[38%] hidden sm:block">
                <Splat color={HOLI[1]} w={130} delay={0.8} />
              </div>
              <div className="absolute -right-8 top-[58%] hidden sm:block">
                <Splat color={HOLI[0]} w={150} delay={3.4} />
              </div>
              <div className="absolute right-[40%] top-[82%] hidden lg:block">
                <Splat color={HOLI[2]} w={110} delay={5.2} />
              </div>
            </>
          )}
        </>
      )}

      {occasion === "newyear" && (
        <>
          {full && <FallingStreamers count={18} />}
          <Tap sky label="Tap the disco ball" onTap={(x, y) => fx.sparkles(x, y, ["#ffffff", "#c4b5fd", "#7dd3fc", "#f5c451"], 50)} className="absolute left-[54%] top-0 hidden w-[70px] lg:block">
            <DiscoBall w={70} />
          </Tap>
          <Tap sky label="Fireworks!" onTap={celebrate} className="absolute right-[2%] top-16 hidden w-[130px] md:block">
            <NumberBalloons text={nextYear()} w={130} />
          </Tap>
          <BigFirework left="16%" top="18%" colors={NY} delay={0.2} dur={4.4} r={full ? 120 : 80} />
          <BigFirework left="80%" top="42%" colors={["#f472b6", "#ffffff", "#f5c451"]} delay={1.7} dur={4.8} r={full ? 110 : 70} />
          {full && (
            <>
              <BigFirework left="40%" top="9%" colors={["#60a5fa", "#ffffff", "#a78bfa"]} delay={3} dur={5} r={100} />
              <BigFirework left="93%" top="72%" colors={NY} delay={2.5} dur={4.4} r={80} />
              <BigFirework left="6%" top="62%" colors={["#34d399", "#f5c451", "#ffffff"]} delay={0.9} dur={5.2} r={90} />
              <BigFirework left="62%" top="26%" colors={["#f5c451", "#ff6b6b", "#ffffff"]} delay={4.1} dur={5.6} r={90} />
              <Firework left="28%" top="44%" colors={["#a78bfa", "#ffffff"]} delay={2.2} dur={3.8} r={60} />
            </>
          )}
        </>
      )}

      {occasion === "eid" && (
        <>
          <Tap
            sky
            label="Tap the moon"
            onTap={(x, y) => {
              fx.sparkles(x, y, ["#fde68a", "#ffffff", "#99f6e4"], 60);
            }}
            className="absolute right-[5%] top-[7%] w-[130px]"
          >
            <Crescent w={full ? 130 : 96} />
          </Tap>
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, PALETTE.gold, 36)} className="absolute left-[2%] top-0 w-[42px]">
            <Fanoos string={60} w={42} />
          </Tap>
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, PALETTE.gold, 36)} className="absolute left-[7%] top-0 hidden w-[34px] sm:block">
            <Fanoos string={110} w={34} delay={0.9} color="#e6b450" />
          </Tap>
          <Tap sky label="Tap the lantern" onTap={(x, y) => fx.sparkles(x, y, PALETTE.gold, 36)} className="absolute left-[54%] top-0 hidden w-10 lg:block">
            <Fanoos string={36} w={40} delay={1.6} />
          </Tap>
        </>
      )}

      {occasion === "birthday" && (
        <>
          <Garland tile={BUNTING_TILE(["#f472b6", "#60a5fa", "#facc15"])} height={26} />
          <div className="absolute left-[1%] top-0 hidden sm:flex">
            <CurlyRibbon color="#f472b6" h={150} />
            <CurlyRibbon color="#60a5fa" h={110} delay={0.7} />
          </div>
          <div className="absolute right-[1%] top-0 hidden sm:flex">
            <CurlyRibbon color="#facc15" h={120} delay={0.3} />
            <CurlyRibbon color="#34d399" h={160} delay={1.1} />
          </div>
          {(full ? [3, 9, 15, 24, 52, 70, 80, 88, 95] : [5, 92]).map((x, i) => (
            <div key={x} className="fx-rise absolute top-[86%]" style={{ left: `${x}%`, ["--delay" as string]: `${(i * 1.7) % 12}s`, ["--dur" as string]: `${11 + (i % 4) * 2.5}s` }}>
              <Tap
                sky
                label="Pop the balloon!"
                style={{ visibility: popped.includes(i) ? "hidden" : "visible" }}
                onTap={(px, py) => {
                  fx.pop(px, py, BALLOON_COLORS[i]);
                  setPopped((p) => [...p, i]);
                  window.setTimeout(() => setPopped((p) => p.filter((n) => n !== i)), 5000);
                }}
              >
                <Balloon color={BALLOON_COLORS[i]} w={38 + (i % 3) * 12} />
              </Tap>
            </div>
          ))}
          {full && (
            <div className="absolute inset-x-0 top-full">
              <ConfettiCannon side="left" delay={0.5} />
              <ConfettiCannon side="right" delay={1.9} />
            </div>
          )}
        </>
      )}

      {occasion === "farewell" && (
        <>
          <Garland tile={BUNTING_TILE(["#2dd4bf", "#fde68a", "#fb7185"])} height={26} />
          {/* Clouds drift along the very top; the balloon bobs in the right margin, clear of text. */}
          <div className="fx-drift absolute top-[3%]" style={{ ["--dur" as string]: "80s", ["--delay" as string]: "-20s" }}>
            <Cloud w={150} opacity={0.18} />
          </div>
          <div className="fx-bob absolute right-[2%] top-[30%] hidden sm:block" style={{ animationDuration: "5s" }}>
            <Tap sky label="Bon voyage!" onTap={(x, y) => fx.planes(x, y, 6)} className="fx-sway" style={{ animationDuration: "7s" }}>
              <HotAirBalloon w={full ? 84 : 60} />
            </Tap>
          </div>
          <div className="fx-bob absolute left-[1.5%] top-[58%] hidden lg:block" style={{ animationDelay: "1.5s" }}>
            <Cloud w={110} opacity={0.2} />
          </div>
        </>
      )}

      {occasion === "anyday" && (
        <>
          {[
            [3, 22, "#a78bfa", 0],
            [92, 14, "#f472b6", 1.2],
            [88, 64, "#34d399", 0.6],
            [6, 70, "#facc15", 1.8],
          ].map(([x, y, c, d]) => (
            <div key={String(c)} className="fx-bob absolute hidden sm:block" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
              <Tap
                sky
                label="Open the gift"
                onTap={(px, py) => {
                  fx.goodies(px, py, GOODIES, 6);
                  fx.confetti(px, py, 40);
                }}
                className="fx-sway"
                style={{ animationDuration: "7s" }}
              >
                <Gift w={34} color={String(c)} />
              </Tap>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/** A soft wave the ground props stand on. */
function Floor({ from, to, opacity = 1 }: { from: string; to: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-12 w-full" style={{ opacity }} aria-hidden>
      <defs>
        <linearGradient id={`fx-floor-${from.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d="M0 26 Q150 4 300 22 T600 20 T900 16 T1200 22 V60 H0Z" fill={`url(#fx-floor-${from.slice(1)})`} />
    </svg>
  );
}

/** A prop placed by percentages that can be tapped. */
function TapAt({
  left,
  right,
  bottom,
  w,
  className = "",
  label,
  onTap,
  children,
}: {
  left?: string;
  right?: string;
  bottom: string;
  w: number;
  className?: string;
  label: string;
  onTap: (x: number, y: number, el: HTMLElement) => void;
  children: React.ReactNode;
}) {
  return (
    <Tap label={label} onTap={onTap} className={`absolute ${className}`} style={{ left, right, bottom, width: w }}>
      {children}
    </Tap>
  );
}


/** How tall each ground band is, so it hugs its tallest prop. */
const GROUND_H: Record<string, string> = {
  santa: "h-[150px] sm:h-[190px]",
  newyear: "h-[140px] sm:h-[170px]",
  eid: "h-[130px] sm:h-[160px]",
  holi: "h-[120px] sm:h-[165px]",
  birthday: "h-[120px] sm:h-[165px]",
  diwali: "h-[110px] sm:h-[160px]",
  farewell: "h-[115px] sm:h-[170px]",
  anyday: "h-[90px] sm:h-[140px]",
};

/** On bigger screens, props with little height are drawn larger so every scene feels as full as Christmas. */
const GROUND_GROW: Record<string, number> = { diwali: 1.35, holi: 1.25, farewell: 1.3, birthday: 1.2, anyday: 1.4, eid: 1.15 };

/**
 * The festive "ground": a band of props for the occasion (diyas, cakes, a snowy village…).
 * Sits in the page flow, so it never covers text. Every prop reacts to a tap.
 */
export function SceneGround({ occasion, className = "" }: { occasion: Occasion | string; className?: string }) {
  const fx = useFx();
  const [diyas, setDiyas] = useState([true, false, false, false, false, false]);
  const [candles, setCandles] = useState([true, false]);
  const [blown, setBlown] = useState(false);
  const diyaRow = useRef<HTMLDivElement>(null);
  const relight = useRef(0);
  useEffect(() => () => window.clearTimeout(relight.current), []);

  const lightDiya = (i: number, x: number, y: number) => {
    fx.sparkles(x, y - 10, DIWALI_ALL, diyas[i] ? 18 : 34);
    if (diyas[i]) return;
    const next = diyas.map((l, n) => l || n === i);
    setDiyas(next);
    // Only the diyas on screen count (some hide on small screens).
    const visible = [...(diyaRow.current?.querySelectorAll<HTMLElement>("[data-diya]") ?? [])].filter((el) => el.getBoundingClientRect().width > 0).map((el) => Number(el.dataset.diya));
    if (visible.every((n) => next[n])) {
      volley(fx, DIWALI_ALL, 6, 220);
      relight.current = window.setTimeout(() => setDiyas([true, false, false, false, false, false]), 9000);
    }
  };

  const blowCandles = (x: number, y: number) => {
    if (blown) return fx.confetti(x, y, 30);
    setBlown(true);
    fx.confetti(x, y - 20, 60, true);
    fx.sparkles(x, y - 30, PALETTE.gold, 30);
    relight.current = window.setTimeout(() => setBlown(false), 2800);
  };

  const sprayFrom = (el: HTMLElement, dir: number, colors: string[]) => {
    const { r } = centerOf(el);
    const x = dir < 0 ? r.left + 6 : r.right - 6;
    colors.forEach((c, i) => window.setTimeout(() => fx.spray(x, r.top + r.height * 0.35, dir, c), i * 140));
  };

  return (
    <div className={`fx-scene fx-grow pointer-events-none relative w-full overflow-x-clip ${GROUND_H[occasion] ?? GROUND_H.anyday} ${className}`} style={{ ["--grow" as string]: GROUND_GROW[occasion] ?? 1 }}>
      <SceneDefs />
      <div aria-hidden className="contents">
        {occasion === "santa" && (
          <>
            <Floor from="#ffffff" to="#dbe7f3" />
            <TapAt left="1%" bottom="22px" w={110} className="hidden md:block" label="Let it snow" onTap={(x, y) => fx.snow(x, y)}>
              <Cottage w={110} />
            </TapAt>
            <TapAt left="11%" bottom="18px" w={80} label="Light up the tree" onTap={(x, y) => fx.sparkles(x, y, ["#fde68a", "#f87171", "#60a5fa", "#ffffff"], 40)}>
              <PineTree w={80} />
            </TapAt>
            <TapAt left="20%" bottom="24px" w={34} className="hidden sm:block" label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <Gift w={34} color="#3b82f6" />
            </TapAt>
            <TapAt
              left="34%"
              bottom="16px"
              w={170}
              label="Ask Santa for goodies!"
              onTap={(x, y) => {
                fx.goodies(x, y - 40, GOODIES, 8);
              }}
            >
              <BigSanta w={170} />
            </TapAt>
            <TapAt left="27%" bottom="22px" w={30} className="hidden sm:block" label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <Gift w={30} color="#ef4444" ribbon="#ffffff" />
            </TapAt>
            <TapAt left="52%" bottom="20px" w={64} className="hidden sm:block" label="Snowball fight!" onTap={(x, y) => fx.snow(x, y)}>
              <Snowman w={64} />
            </TapAt>
            <TapAt left="61%" bottom="22px" w={22} className="hidden sm:block" label="Candy!" onTap={(x, y) => fx.goodies(x, y, ["🍬", "🍭", "🍫"], 6)}>
              <CandyCane w={22} />
            </TapAt>
            <TapAt left="68%" bottom="18px" w={100} label="Light up the tree" onTap={(x, y) => fx.sparkles(x, y, ["#fde68a", "#f87171", "#60a5fa", "#ffffff"], 40)}>
              <PineTree w={100} />
            </TapAt>
            <TapAt left="80%" bottom="22px" w={40} className="hidden sm:block" label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <Gift w={40} color="#22c55e" />
            </TapAt>
            <TapAt left="86%" bottom="18px" w={64} className="hidden md:block" label="Let it snow" onTap={(x, y) => fx.snow(x, y)}>
              <PineTree w={64} lights={false} />
            </TapAt>
            <TapAt left="94%" bottom="22px" w={34} className="hidden md:block" label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <Gift w={34} color="#facc15" ribbon="#dc2626" />
            </TapAt>
          </>
        )}

        {occasion === "diwali" && (
          <>
            <Floor from="#7c2d12" to="#3b0d06" opacity={0.55} />
            <TapAt left="2%" bottom="10px" w={104} label="Phuljhari sparks!" onTap={(x, y) => fx.sparkles(x, y - 30, PALETTE.gold, 50)}>
              <SparklerKid w={104} />
            </TapAt>
            <TapAt left="50%" bottom="12px" w={180} className="hidden -translate-x-1/2 md:block" label="Colour the rangoli" onTap={(x, y) => fx.sparkles(x, y, ["#f472b6", "#facc15", "#22c55e", "#60a5fa", "#ffffff"], 44)}>
              <Rangoli w={180} />
            </TapAt>
            <div ref={diyaRow} className="contents">
              {[18, 26, 34, 58, 66, 74].map((x, i) => (
                <TapAt key={x} left={`${x}%`} bottom="14px" w={58} className={i === 2 || i === 3 ? "hidden sm:block" : ""} label={diyas[i] ? "Glowing!" : "Light the diya"} onTap={(px, py) => lightDiya(i, px, py)}>
                  <div data-diya={i}>
                    <Diya w={58} delay={i * 0.21} lit={diyas[i]} />
                  </div>
                </TapAt>
              ))}
            </div>
            {[
              [43, 46, "#fecdd3"],
              [55.6, 54, "#fef3c7"],
            ].map(([x, h, c], i) => (
              <TapAt
                key={String(x)}
                left={`${x}%`}
                bottom="30px"
                w={20}
                className="hidden md:block"
                label="Light the candle"
                onTap={(px, py) => {
                  fx.sparkles(px, py - 20, PALETTE.gold, 20);
                  setCandles((cs) => cs.map((l, n) => (n === i ? !l : l)));
                }}
              >
                <Candle w={20} h={Number(h)} color={String(c)} delay={i * 0.3} lit={candles[i]} />
              </TapAt>
            ))}
            <TapAt
              right="12%"
              bottom="12px"
              w={64}
              className="hidden sm:block"
              label="Light the anar!"
              onTap={(x, y, el) => {
                const { r } = centerOf(el);
                for (let k = 0; k < 4; k++) window.setTimeout(() => fx.sparkles(x, r.top, DIWALI_ALL, 30), k * 160);
                fx.firework(x, y - 220, DIWALI_ALL, true);
              }}
            >
              <Anar w={64} />
            </TapAt>
            <TapAt right="1%" bottom="10px" w={96} className="hidden lg:block" label="Phuljhari sparks!" onTap={(x, y) => fx.sparkles(x, y - 30, PALETTE.gold, 50)}>
              <SparklerKid w={96} flip outfit="#db2777" skin="#a0673f" />
            </TapAt>
          </>
        )}

        {occasion === "holi" && (
          <>
            <HoliFloor />
            <TapAt left="1%" bottom="10px" w={110} label="Throw gulal!" onTap={(x, y) => fx.splash(x + 60, y - 60, HOLI[0])}>
              <HoliKid w={110} color="#ec4899" />
            </TapAt>
            <TapAt left="14%" bottom="14px" w={180} className="hidden sm:block" label="Have a gujiya" onTap={(x, y) => fx.goodies(x, y, ["🥟", "🍬", "🥟", "🍮"], 6)}>
              <GujiyaPlate w={180} />
            </TapAt>
            <TapAt
              left="34%"
              bottom="14px"
              w={200}
              className="hidden md:block"
              label="Grab a handful of colour"
              onTap={(x, y, el) => {
                const { r } = centerOf(el);
                const c = HOLI[Math.min(HOLI.length - 1, Math.floor(((x - r.left) / r.width) * 4))];
                fx.splash(x, y - 40, c);
              }}
            >
              <GulalBowls w={200} />
            </TapAt>
            <TapAt left="52%" bottom="14px" w={90} className="hidden sm:block" label="Dhum dhum!" onTap={(x, y) => HOLI.forEach((c, i) => window.setTimeout(() => fx.pop(x + rand(-40, 40), y - rand(20, 70), c), i * 90))}>
              <Dholak w={90} />
            </TapAt>
            <TapAt left="61%" bottom="14px" w={44} className="hidden md:block" label="Thandai!" onTap={(x, y) => fx.sparkles(x, y, ["#ffffff", "#fde68a", "#86efac"], 24)}>
              <Thandai w={44} />
            </TapAt>
            <TapAt left="66%" bottom="40px" w={120} className="hidden lg:block" label="Fire the pichkari!" onTap={(_x, _y, el) => sprayFrom(el, -1, [HOLI[1], HOLI[0], HOLI[3]])}>
              <Pichkari w={120} color="#16a34a" splash="#facc15" />
            </TapAt>
            <TapAt right="12%" bottom="10px" w={104} className="hidden sm:block" label="Throw gulal!" onTap={(x, y) => fx.splash(x - 60, y - 60, HOLI[3])}>
              <HoliKid w={104} flip color="#3b82f6" skin="#a0673f" />
            </TapAt>
            <TapAt right="1%" bottom="10px" w={100} label="Throw gulal!" onTap={(x, y) => fx.splash(x - 60, y - 60, HOLI[1])}>
              <HoliKid w={100} flip color="#facc15" skin="#c68642" />
            </TapAt>
          </>
        )}

        {occasion === "newyear" && (
          <>
            <Tap
              label="Light up the city!"
              onTap={(x) => {
                for (let k = 0; k < 3; k++) window.setTimeout(() => fx.firework(x + rand(-160, 160), innerHeight * rand(0.15, 0.45), PALETTE.firework, true), k * 220);
              }}
              className="absolute inset-x-0 bottom-0 h-[130px] sm:h-[160px]"
            >
              <CitySkyline className="h-full w-full opacity-90" />
            </Tap>
            <TapAt left="2%" bottom="8px" w={86} label="Pop!" onTap={(x, y) => fx.confetti(x, y, 90, true)}>
              <PartyPopper w={86} />
            </TapAt>
            <TapAt
              left="14%"
              bottom="4px"
              w={64}
              className="hidden sm:block"
              label="Pop the bubbly!"
              onTap={(x, y, el) => {
                const { r } = centerOf(el);
                fx.spray(r.left + r.width / 2, r.top, 0.4, "#fde68a");
                fx.sparkles(x, r.top, PALETTE.gold, 40);
              }}
            >
              <PoppingBottle w={64} />
            </TapAt>
            <TapAt left="22%" bottom="6px" w={130} className="hidden sm:block" label="Cheers!" onTap={(x, y) => fx.sparkles(x, y - 30, PALETTE.gold, 40)}>
              <Champagne w={130} />
            </TapAt>
            <TapAt left="62%" bottom="4px" w={130} label="Cut the cake" onTap={(x, y) => fx.confetti(x, y - 20, 70, true)}>
              <Cake w={130} candles={4} accent="#7c3aed" label={nextYear()} />
            </TapAt>
            <TapAt left="80%" bottom="8px" w={46} className="hidden md:block" label="Party time" onTap={(x, y) => fx.confetti(x, y, 40)}>
              <PartyHat w={46} />
            </TapAt>
            <TapAt right="1%" bottom="8px" w={86} className="hidden sm:block" label="Pop!" onTap={(x, y) => fx.confetti(x, y, 90, true)}>
              <PartyPopper w={86} flip />
            </TapAt>
          </>
        )}

        {occasion === "eid" && (
          <>
            <Tap label="The city lights up" onTap={(x, y) => fx.sparkles(x, y, ["#fde68a", "#ffffff", "#99f6e4"], 40)} className="absolute inset-x-0 bottom-0 h-[120px] sm:h-[150px]">
              <MosqueSkyline className="h-full w-full" />
            </Tap>
            <TapAt left="3%" bottom="10px" w={110} className="hidden sm:block" label="Sheer khurma!" onTap={(x, y) => fx.goodies(x, y, ["🥣", "🍬", "⭐", "🌙"], 6)}>
              <SheerKhurma w={110} />
            </TapAt>
            <TapAt right="3%" bottom="10px" w={100} label="Have a date" onTap={(x, y) => fx.goodies(x, y, ["🌴", "🍬", "⭐", "🌙", "🎁"], 6)}>
              <DatesPlate w={100} />
            </TapAt>
          </>
        )}

        {occasion === "birthday" && (
          <>
            <Floor from="#fde7f3" to="#fbcfe8" opacity={0.8} />
            <TapAt left="1%" bottom="14px" w={86} className="hidden sm:block" label="Pop!" onTap={(x, y) => fx.confetti(x, y, 90, true)}>
              <PartyPopper w={86} />
            </TapAt>
            <TapAt left="10%" bottom="14px" w={100} label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <BalloonGift w={100} />
            </TapAt>
            <TapAt left="26%" bottom="14px" w={60} className="hidden sm:block" label="Yum!" onTap={(x, y) => fx.confetti(x, y, 36)}>
              <Cupcake w={60} />
            </TapAt>
            <TapAt left="33%" bottom="14px" w={54} className="hidden md:block" label="Yum!" onTap={(x, y) => fx.confetti(x, y, 36)}>
              <Cupcake w={54} frosting="#c4b5fd" cup="#f472b6" />
            </TapAt>
            <TapAt left="43%" bottom="10px" w={170} label={blown ? "Make a wish" : "Blow out the candles!"} onTap={blowCandles}>
              <Cake w={170} candles={5} lit={!blown} />
            </TapAt>
            <TapAt left="62%" bottom="14px" w={60} className="hidden sm:block" label="Yum!" onTap={(x, y) => fx.confetti(x, y, 36)}>
              <Cupcake w={60} frosting="#fde68a" cup="#34d399" />
            </TapAt>
            <TapAt left="70%" bottom="14px" w={46} className="hidden md:block" label="Party time" onTap={(x, y) => fx.confetti(x, y, 40)}>
              <PartyHat w={46} color="#facc15" />
            </TapAt>
            <TapAt left="77%" bottom="14px" w={44} className="hidden sm:block" label="Open the gifts" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <div className="flex flex-col items-center">
                <Gift w={30} color="#fb7185" />
                <Gift w={44} color="#34d399" ribbon="#fb7185" />
              </div>
            </TapAt>
            <TapAt right="1%" bottom="14px" w={86} className="hidden md:block" label="Pop!" onTap={(x, y) => fx.confetti(x, y, 90, true)}>
              <PartyPopper w={86} flip />
            </TapAt>
          </>
        )}

        {occasion === "farewell" && (
          <>
            <Floor from="#14b8a6" to="#0f766e" opacity={0.5} />
            <TapAt left="3%" bottom="10px" w={130} label="Where to next?" onTap={(x, y) => fx.planes(x, y, 5)}>
              <Signpost w={130} />
            </TapAt>
            <TapAt
              left="34%"
              bottom="14px"
              w={110}
              label="Pack the memories"
              onTap={(x, y) => {
                fx.planes(x, y, 6);
              }}
            >
              <Suitcase w={110} />
            </TapAt>
            <TapAt left="56%" bottom="16px" w={64} className="hidden sm:block" label="Wave goodbye" onTap={(x, y) => fx.confetti(x, y, 40)}>
              <WavingHand w={64} />
            </TapAt>
            <TapAt left="72%" bottom="14px" w={80} className="hidden sm:block" label="Flowers for you" onTap={(x, y) => fx.goodies(x, y, ["🌸", "🌷", "🌼", "💐"], 6)}>
              <Bouquet w={80} />
            </TapAt>
            <TapAt right="3%" bottom="16px" w={44} className="hidden md:block" label="Open the gift" onTap={(x, y) => fx.goodies(x, y, GOODIES, 6)}>
              <Gift w={44} color="#fb7185" />
            </TapAt>
          </>
        )}

        {occasion === "anyday" && (
          <>
            <Floor from="#c4b5fd" to="#a78bfa" opacity={0.25} />
            {(
              [
                [8, 44, "#a78bfa", "#fde68a"],
                [14, 32, "#f472b6", "#ffffff"],
                [40, 52, "#34d399", "#fef08a"],
                [46, 36, "#60a5fa", "#ffffff"],
                [74, 46, "#facc15", "#7c3aed"],
                [88, 34, "#fb7185", "#fde68a"],
              ] as const
            ).map(([x, w, c, r], i) => (
              <TapAt
                key={x}
                left={`${x}%`}
                bottom="16px"
                w={w}
                className={i % 2 ? "hidden sm:block" : ""}
                label="Open the gift"
                onTap={(px, py) => {
                  fx.goodies(px, py, GOODIES, 6);
                  fx.confetti(px, py, 30);
                }}
              >
                <Gift w={w} color={c} ribbon={r} />
              </TapAt>
            ))}
            <TapAt left="60%" bottom="12px" w={70} className="hidden md:block" label="Flowers for you" onTap={(x, y) => fx.goodies(x, y, ["🌸", "🌷", "🌼", "💐"], 6)}>
              <Bouquet w={70} />
            </TapAt>
          </>
        )}
      </div>
    </div>
  );
}
