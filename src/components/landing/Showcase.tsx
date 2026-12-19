"use client";

/**
 * The landing page's "how it works" journey and feature bento. Every tile has its own
 * small animated illustration (built from shapes in the theme's colours), not emoji.
 */
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { OccasionIcon } from "@/components/OccasionIcon";
import { cx } from "@/components/ui";
import { OCCASIONS, THEMES, type Occasion } from "@/lib/themes";

const AVATARS = [
  { i: "AR", c: "#f472b6" },
  { i: "MK", c: "#60a5fa" },
  { i: "ZS", c: "#facc15" },
  { i: "RV", c: "#34d399" },
  { i: "IN", c: "#a78bfa" },
];

function Avatar({ i, c, size = 34, className = "" }: { i: string; c: string; size?: number; className?: string }) {
  return (
    <span
      className={cx("grid shrink-0 place-items-center rounded-full font-display font-extrabold text-[#1a1a2e] ring-2 ring-white/70", className)}
      style={{ width: size, height: size, background: c, fontSize: size * 0.36 }}
    >
      {i}
    </span>
  );
}

// ------------------------------------------------------------------ How it works

const STEPS: { title: string; body: string; art: (p: { occasion: Occasion }) => ReactNode }[] = [
  { title: "Create", body: "Pick an occasion, budget and dates. About a minute.", art: CreateArt },
  { title: "Invite", body: "Share a link or QR, or paste emails. People join themselves.", art: InviteArt },
  { title: "Draw", body: "One tap. Rules respected, pairs sealed, nobody peeks.", art: DrawArt },
  { title: "Gift & reveal", body: "Chat, hint, guess, then the big animated reveal.", art: RevealArt },
];

export function HowItWorks({ occasion }: { occasion: Occasion }) {
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-accent">How it works</p>
      <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        From idea to <span className="text-gradient">unwrapped</span>, in four taps
      </h2>

      <div className="relative mt-10">
        {/* the ribbon that ties the steps together */}
        <svg aria-hidden className="absolute -top-[30px] left-0 hidden h-[60px] w-full lg:block" viewBox="0 0 1000 60" preserveAspectRatio="none">
          <path d="M0 30 Q62 4 125 30 T250 30 T375 30 T500 30 T625 30 T750 30 T875 30 T1000 30" fill="none" stroke="var(--t-primary)" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 14" className="ws-dash" />
        </svg>
        <div aria-hidden className="absolute bottom-6 left-[27px] top-6 w-1 rounded-full bg-[repeating-linear-gradient(var(--t-primary)_0_6px,transparent_6px_16px)] opacity-60 lg:hidden" />

        <ol className="relative grid gap-6 lg:grid-cols-4 lg:gap-5">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, y: 30, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: [-1.5, 1.2, -0.8, 1.5][i] }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 140, damping: 16 }}
              whileHover={{ rotate: 0, y: -6 }}
              className="group relative pl-16 lg:pl-0 lg:pt-8"
            >
              {/* station marker */}
              <span className="absolute left-0 top-0 z-10 grid size-14 place-items-center rounded-full bg-primary font-display text-xl font-black text-primary-ink shadow-lg ring-4 ring-[color-mix(in_srgb,var(--t-primary)_30%,transparent)] lg:-top-[22px] lg:left-1/2 lg:size-11 lg:-translate-x-1/2 lg:text-base">
                {i + 1}
              </span>
              <div className="glass-strong relative overflow-hidden rounded-[1.75rem] p-5 shadow-xl">
                <span aria-hidden className="ws-outline pointer-events-none absolute -right-2 -top-6 select-none font-display text-[110px] font-black leading-none">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="relative h-[132px]">
                  <s.art occasion={occasion} />
                </div>
                <h3 className="relative mt-4 font-display text-2xl font-extrabold">{s.title}</h3>
                <p className="relative mt-1 text-muted">{s.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CreateArt({ occasion }: { occasion: Occasion }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative w-[190px] rounded-2xl bg-surface-strong p-3 shadow-lg ring-1 ring-line">
        <div className="flex items-center gap-2">
          <OccasionIcon occasion={occasion} size={30} animated />
          <div className="h-2.5 w-24 rounded-full bg-ink/25" />
        </div>
        <div className="mt-3 flex gap-1.5">
          <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-ink">₹500</span>
          <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold ring-1 ring-line">24 Dec</span>
          <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold ring-1 ring-line">12 ppl</span>
        </div>
        <div className="mt-3 h-6 rounded-lg bg-primary/90" />
        {/* the cursor taps the button */}
        <svg viewBox="0 0 24 24" width="26" className="ws-tap absolute -bottom-3 right-6 drop-shadow" aria-hidden>
          <path d="M5 3 L19 12 L12 13.5 L9.5 20 Z" fill="#ffffff" stroke="#1a1a2e" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function InviteArt() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative">
        {AVATARS.slice(0, 3).map((a, i) => (
          <span key={a.i} className="ws-pop absolute left-1/2 top-2" style={{ ["--x" as string]: `${(i - 1) * 46}px`, animationDelay: `${i * 0.35}s` }}>
            <Avatar {...a} />
          </span>
        ))}
        <svg viewBox="0 0 120 84" width="140" className="relative mt-10" aria-hidden>
          <rect x="4" y="14" width="112" height="66" rx="10" fill="var(--t-primary)" />
          <path d="M4 24 L60 56 L116 24" fill="none" stroke="var(--t-primary-ink)" strokeOpacity=".5" strokeWidth="4" strokeLinejoin="round" />
          <path d="M4 80 L48 48 M116 80 L72 48" stroke="var(--t-primary-ink)" strokeOpacity=".25" strokeWidth="4" />
          <circle cx="60" cy="56" r="9" fill="var(--t-accent)" />
        </svg>
      </div>
    </div>
  );
}

function DrawArt() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative size-[124px]">
        <svg viewBox="0 0 124 124" className="ws-spin absolute inset-0" aria-hidden>
          <circle cx="62" cy="62" r="44" fill="none" stroke="var(--t-primary)" strokeWidth="3" strokeDasharray="10 8" />
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M62 14 l7 -5 v10z" fill="var(--t-primary)" transform={`rotate(${a + 40} 62 62)`} />
          ))}
        </svg>
        {AVATARS.slice(0, 4).map((a, i) => {
          const ang = (i / 4) * Math.PI * 2 - Math.PI / 2;
          return (
            <span key={a.i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: 62 + Math.cos(ang) * 44, top: 62 + Math.sin(ang) * 44 }}>
              <Avatar {...a} size={32} />
            </span>
          );
        })}
        <span className="absolute inset-0 grid place-items-center font-display text-2xl font-black text-accent">?</span>
      </div>
    </div>
  );
}

function RevealArt() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative w-[110px]">
        {["#f472b6", "#facc15", "#60a5fa", "#34d399", "#a78bfa", "#fb7185"].map((c, i) => (
          <span
            key={c}
            className="ws-burst absolute left-1/2 top-6 block h-2.5 w-1.5 rounded-sm"
            style={{ background: c, ["--x" as string]: `${(i - 2.5) * 26}px`, ["--y" as string]: `${-40 - (i % 3) * 18}px`, animationDelay: `${i * 0.05}s` }}
          />
        ))}
        <svg viewBox="0 0 110 100" className="overflow-visible" aria-hidden>
          <g className="ws-lid">
            <rect x="2" y="30" width="106" height="20" rx="5" fill="#dc2626" />
            <rect x="47" y="30" width="16" height="20" fill="#fde68a" />
            <path d="M55 30 C 35 8, 22 22, 40 30 M55 30 C 75 8, 88 22, 70 30" stroke="#fde68a" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
          <rect x="8" y="50" width="94" height="48" rx="6" fill="#ef4444" /><rect x="8" y="50" width="94" height="8" fill="#000" opacity=".12" />
          <rect x="47" y="50" width="16" height="48" fill="#fde68a" />
        </svg>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Feature bento

type Feature = { title: string; body: string; art: (p: { occasion: Occasion }) => ReactNode; span: string };

const FEATURES: Feature[] = [
  { title: "Smart matching", body: "One big gift loop, no awkward A↔B swaps. Skips teammates and last year's pairs.", art: LoopArt, span: "lg:col-span-3" },
  { title: "Anonymous chat", body: "Ask their shoe size without blowing your cover. Disguise hides your writing style.", art: ChatArt, span: "lg:col-span-3" },
  { title: "Wishlists that work", body: "Likes, sizes and a 'please don't buy me' list.", art: WishArt, span: "lg:col-span-2" },
  { title: "AI gift ideas", body: "Specific ideas from the wishlist and budget.", art: IdeasArt, span: "lg:col-span-2" },
  { title: "Hints & detective", body: "Gifters drop riddles. AI ranks your suspects.", art: DetectiveArt, span: "lg:col-span-2" },
  { title: "Reveal day", body: "The lid pops, your secret gifter appears.", art: RevealArt, span: "lg:col-span-2" },
  { title: "Remote mode", body: "Digital gifts and delivery tracking across cities.", art: MapArt, span: "lg:col-span-2" },
  { title: "Your brand", body: "Your logo and colours. Pairs stay hidden from everyone.", art: BrandArt, span: "lg:col-span-2" },
];

export function FeatureBento({ occasion }: { occasion: Occasion }) {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-accent">Features</p>
      <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Everything the <span className="relative inline-block">chit-bowl<span aria-hidden className="absolute inset-x-0 top-1/2 h-1.5 -rotate-3 rounded-full bg-accent" /></span> couldn&apos;t do
      </h2>
      <div className="mt-8 grid auto-rows-auto gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {FEATURES.map((f, i) => (
          <motion.article
            key={f.title}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 3) * 0.07 }}
            className={cx(
              "glass-strong group relative flex flex-col overflow-hidden rounded-[1.75rem] p-5 shadow-lg transition-transform duration-300 hover:-translate-y-1 sm:p-6",
              f.span,
            )}
          >
            <div className="relative mb-5 h-[150px] transition-transform duration-500 group-hover:scale-[1.04]">
              <f.art occasion={occasion} />
            </div>
            <h3 className="font-display text-2xl font-extrabold">{f.title}</h3>
            <p className="mt-1 text-muted">{f.body}</p>
          </motion.article>
        ))}

        {/* all year round: a marquee of every occasion */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-strong relative overflow-hidden rounded-[1.75rem] py-6 shadow-lg sm:col-span-2 lg:col-span-6"
        >
          <div className="px-6">
            <h3 className="font-display text-2xl font-extrabold">All year round</h3>
            <p className="mt-1 text-muted">Diwali, Eid, Holi, New Year, birthdays, farewells. Run the next one from the last in one click.</p>
          </div>
          <div className="mt-5 flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
            <div className="ws-marquee flex shrink-0 gap-3 pr-3">
              {[...OCCASIONS, ...OCCASIONS].map((o, i) => (
                <span key={i} className={cx("flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-display font-bold ring-1 ring-line", o === occasion ? "bg-primary text-primary-ink" : "bg-surface")}>
                  <OccasionIcon occasion={o} size={26} />
                  {THEMES[o].label}
                </span>
              ))}
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

function LoopArt() {
  const n = AVATARS.length;
  const R = 60;
  const pts = AVATARS.map((_, i) => {
    const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [80 + Math.cos(ang) * R, 75 + Math.sin(ang) * R];
  });
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative h-[150px] w-[160px] scale-110">
        <svg viewBox="0 0 160 150" className="absolute inset-0 overflow-visible" aria-hidden>
          <defs>
            <marker id="ws-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10z" fill="var(--t-primary)" />
            </marker>
          </defs>
          {pts.map(([x1, y1], i) => {
            const [x2, y2] = pts[(i + 1) % n];
            // shorten each arc so it stops at the avatars' edges
            const t = 0.28;
            const sx = x1 + (x2 - x1) * t, sy = y1 + (y2 - y1) * t;
            const ex = x2 - (x2 - x1) * t, ey = y2 - (y2 - y1) * t;
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            const cx = 80 + (mx - 80) * 1.25, cy = 75 + (my - 75) * 1.25;
            return <path key={i} d={`M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}`} fill="none" stroke="var(--t-primary)" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#ws-arrow)" opacity=".85" />;
          })}
        </svg>
        {/* a gift travelling round the loop */}
        <span className="ws-travel absolute left-1/2 top-1/2 block" style={{ ["--r" as string]: `${R}px` }}>
          <svg viewBox="0 0 20 20" width="18" aria-hidden>
            <rect x="2" y="7" width="16" height="11" rx="2" fill="#ef4444" />
            <rect x="1" y="4.5" width="18" height="4" rx="1.5" fill="#dc2626" />
            <rect x="8.5" y="4.5" width="3" height="13.5" fill="#fde68a" />
          </svg>
        </span>
        {AVATARS.map((a, i) => (
          <span key={a.i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pts[i][0], top: pts[i][1] }}>
            <Avatar {...a} size={36} />
          </span>
        ))}
      </div>
    </div>
  );
}

function ChatArt() {
  return (
    <div className="flex h-full flex-col justify-center gap-2">
      <div className="max-w-[75%] self-start rounded-2xl rounded-bl-sm bg-surface px-3 py-2 text-sm ring-1 ring-line">Chai or coffee? ☕</div>
      <div className="relative h-10 self-end">
        <div className="ws-swap-a absolute right-0 whitespace-nowrap rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-ink">chaiii obv 😂😂 hahaha</div>
        <div className="ws-swap-b absolute right-0 whitespace-nowrap rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-ink ring-2 ring-accent">Chai, definitely.</div>
      </div>
      <div className="self-end text-[11px] font-bold uppercase tracking-widest text-accent">disguised by AI</div>
    </div>
  );
}

function WishArt() {
  return (
    <div className="flex h-full flex-wrap content-center gap-2">
      {["Woolly scarves", "Dark chocolate", "Size M", "Lo-fi vinyl"].map((t, i) => (
        <motion.span key={t} whileHover={{ y: -3 }} className="ws-bob rounded-full bg-surface px-3 py-1.5 text-sm font-semibold ring-1 ring-line" style={{ animationDelay: `${i * 0.4}s` }}>
          {t}
        </motion.span>
      ))}
      <span className="relative rounded-full bg-surface px-3 py-1.5 text-sm font-semibold text-muted ring-1 ring-line">
        Another mug
        <span aria-hidden className="ws-strike absolute left-2 right-2 top-1/2 h-0.5 origin-left bg-accent" />
      </span>
    </div>
  );
}

function IdeasArt() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative h-[110px] w-[200px]">
        {[
          ["Film camera", -14, "#fde68a"],
          ["Plant kit", 0, "#bbf7d0"],
          ["Vinyl record", 14, "#fbcfe8"],
        ].map(([t, r, c], i) => (
          <div
            key={String(t)}
            className="absolute left-1/2 top-2 w-[92px] origin-bottom rounded-xl p-2 text-[11px] font-bold text-[#1a1a2e] shadow-md transition-transform duration-500 group-hover:[transform:translateX(-50%)_rotate(var(--r2))]"
            style={{ background: String(c), transform: `translateX(-50%) rotate(${r}deg)`, ["--r2" as string]: `${Number(r) * 2}deg`, zIndex: i }}
          >
            <div className="mb-1 h-10 rounded-md bg-white/60" />
            {t}
          </div>
        ))}
        <span className="ws-twinkle absolute -right-1 -top-1 text-2xl text-accent">✦</span>
        <span className="ws-twinkle absolute -left-2 bottom-2 text-lg text-accent" style={{ animationDelay: ".6s" }}>
          ✦
        </span>
      </div>
    </div>
  );
}

function DetectiveArt() {
  return (
    <div className="flex h-full items-center gap-4">
      <div className="flex-1 space-y-2">
        {[
          ["MK", 82],
          ["ZS", 54],
          ["RV", 23],
        ].map(([n, w], i) => (
          <div key={String(n)} className="flex items-center gap-2">
            <Avatar i={String(n)} c={AVATARS[i + 1].c} size={24} />
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface ring-1 ring-line">
              <motion.div initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.15, duration: 0.8 }} className="h-full rounded-full bg-primary" />
            </div>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 60 60" width="64" className="ws-sweep shrink-0" aria-hidden>
        <circle cx="24" cy="24" r="16" fill="var(--t-surface)" stroke="var(--t-primary)" strokeWidth="6" />
        <path d="M36 36 L52 52" stroke="var(--t-primary)" strokeWidth="8" strokeLinecap="round" />
        <path d="M16 18 Q20 13 26 14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
      </svg>
    </div>
  );
}

function MapArt() {
  const cities = [
    ["Delhi", 30, 22],
    ["Mumbai", 18, 62],
    ["Bengaluru", 40, 84],
    ["Kolkata", 76, 44],
  ] as const;
  return (
    <div className="relative h-full min-h-[120px]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        {[
          [30, 22, 76, 44],
          [76, 44, 40, 84],
          [40, 84, 18, 62],
          [18, 62, 30, 22],
        ].map(([x1, y1, x2, y2], i) => (
          <path key={i} d={`M${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 18} ${x2} ${y2}`} fill="none" stroke="var(--t-primary)" strokeWidth="1.2" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" className="ws-dash" />
        ))}
      </svg>
      {cities.map(([n, x, y], i) => (
        <span key={n} className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="ws-ping block size-3 rounded-full bg-accent ring-4 ring-[color-mix(in_srgb,var(--t-accent)_30%,transparent)]" style={{ animationDelay: `${i * 0.7}s` }} />
          <span className="rounded-md bg-surface px-1.5 text-[11px] font-bold ring-1 ring-line">{n}</span>
        </span>
      ))}
    </div>
  );
}

function BrandArt() {
  return (
    <div className="flex h-full items-center gap-4">
      <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#111827] font-display text-2xl font-black text-white shadow-md ring-1 ring-white/20">Ac</div>
      <div className="flex -space-x-3">
        {["#0ea5e9", "#f97316", "#10b981", "#e11d48", "#8b5cf6"].map((c, i) => (
          <motion.span key={c} whileHover={{ y: -8 }} className="block size-11 rounded-full shadow-md ring-4 ring-[var(--t-surface-strong)]" style={{ background: c, zIndex: 5 - i }} />
        ))}
      </div>
    </div>
  );
}
