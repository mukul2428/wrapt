"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AccountNav } from "@/components/AccountNav";
import { SceneGround } from "@/components/scenes/FestiveScene";
import { Logo } from "@/components/Logo";
import { ThemeShell } from "@/components/ThemeShell";
import { FeatureBento, HowItWorks } from "@/components/landing/Showcase";
import { OccasionIcon } from "@/components/OccasionIcon";
import { ButtonLink, Card, cx } from "@/components/ui";
import { OCCASIONS, THEMES, type Occasion } from "@/lib/themes";

export default function Landing() {
  const [occasion, setOccasion] = useState<Occasion>("santa");
  const theme = THEMES[occasion];

  return (
    <ThemeShell occasion={occasion} scene="full" playful>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <a href="#features" className="hidden rounded-xl px-3 py-2 text-sm text-muted hover:text-ink sm:block">Features</a>
          <a href="#how" className="hidden rounded-xl px-3 py-2 text-sm text-muted hover:text-ink sm:block">How it works</a>
          <AccountNav />
        </nav>
      </header>

      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
            {/* Every headline sits invisibly in the same grid cell, so the block is always as tall
                as the longest one and nothing below it jumps when the occasion changes. */}
            <span className="grid">
              {OCCASIONS.map((o) => (
                <span key={o} aria-hidden className="invisible col-start-1 row-start-1 block">
                  {THEMES[o].headline}
                </span>
              ))}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={occasion}
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
                  transition={{ duration: 0.35 }}
                  className="col-start-1 row-start-1 block self-end text-gradient"
                >
                  {theme.headline}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="mt-2 block">No chits. No spreadsheets.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Matching, wishlists, anonymous chat, AI gift ideas and a reveal worth screenshotting. For every celebration your team has.
          </p>

          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Choose an occasion">
            {OCCASIONS.map((o) => (
              <button
                key={o}
                role="tab"
                aria-selected={o === occasion}
                onClick={() => setOccasion(o)}
                className={cx(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition",
                  o === occasion ? "text-primary-ink" : "glass hover:bg-surface-strong",
                )}
              >
                {o === occasion && (
                  <motion.span layoutId="occ-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                )}
                <span className="relative flex items-center gap-1.5">
                  <OccasionIcon occasion={o} size={20} />
                  {THEMES[o].label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href={`/create?o=${occasion}`} size="lg">
              Start a {theme.label} exchange →
            </ButtonLink>
            <span className="text-sm text-muted">Free · guests just click a link</span>
          </div>
        </div>

        <HeroCard key={occasion} occasion={occasion} />
      </section>

      <SceneGround occasion={occasion} className="mt-6" />

      <HowItWorks occasion={occasion} />
      <FeatureBento occasion={occasion} />

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-6">
        <Card strong className="ribbon relative overflow-hidden p-10 text-center sm:p-14">
          <OccasionIcon occasion={occasion} size={84} animated className="mx-auto" />
          <h2 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">Your team&apos;s next favourite tradition.</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted">Set it up before your chai gets cold.</p>
          <ButtonLink href={`/create?o=${occasion}`} size="lg" className="mt-7">
            Create your exchange
          </ButtonLink>
        </Card>
        <p className="mt-10 text-center text-sm text-muted">Made with ♥ by Wrapt · Your pairs stay secret, even from the organizer.</p>
      </section>
    </ThemeShell>
  );
}

/** A different sample person on the hero card for every occasion. */
const DEMO: Record<Occasion, { avatar: string; name: string; meta: string; likes: string[]; dont: string; hint: string; chip: string }> = {
  santa: { avatar: "🦊", name: "Rohan", meta: "Engineering · Pune", likes: ["🧣 woolly scarves", "🍫 dark chocolate", "🎧 lo-fi"], dont: "socks, another mug", hint: "Ho ho… I sit closer than you think", chip: "🎄 5 cosy gift ideas ready" },
  diwali: { avatar: "🦚", name: "Ananya", meta: "Design · Bengaluru", likes: ["🪔 brass decor", "🍬 kaju katli", "🌱 plants"], dont: "scented candles, dry-fruit boxes", hint: "Ask me about my rangoli skills", chip: "✨ 5 festive gift ideas ready" },
  newyear: { avatar: "🐧", name: "Kabir", meta: "Sales · Delhi", likes: ["📓 fresh planners", "🏃 running gear", "🎲 board games"], dont: "calendars, gym memberships", hint: "My resolution broke on Jan 2nd", chip: "🥂 5 fresh-start ideas ready" },
  holi: { avatar: "🦜", name: "Meher", meta: "Marketing · Jaipur", likes: ["🎨 art supplies", "🥤 thandai", "🎶 Bollywood"], dont: "white kurtas (lol)", hint: "I'll still be pink till Monday", chip: "🌈 5 colourful ideas ready" },
  eid: { avatar: "🦌", name: "Zoya", meta: "Finance · Hyderabad", likes: ["🌸 attar", "🖋️ calligraphy", "🍮 sheer khurma"], dont: "loud perfumes", hint: "My Eidi list is suspiciously short", chip: "🌙 5 thoughtful Eidi ideas" },
  birthday: { avatar: "🐯", name: "Aarav", meta: "Product · Mumbai", likes: ["🎮 indie games", "☕ cold brew", "🧩 puzzles"], dont: "gag gifts", hint: "We share a lunch table on Fridays", chip: "🎂 5 birthday ideas ready" },
  farewell: { avatar: "🐨", name: "Ishita", meta: "HR · Chennai → Berlin", likes: ["✈️ travel journals", "📸 film cameras", "🧳 packing cubes"], dont: "anything heavy to fly with", hint: "I'll miss your terrible puns", chip: "👋 5 send-off ideas ready" },
  anyday: { avatar: "🐼", name: "Neel", meta: "Support · Kolkata", likes: ["📚 thrillers", "🍵 green tea", "🪴 succulents"], dont: "mugs, more mugs", hint: "I'm closer than you think…", chip: "✨ 5 AI gift ideas ready" },
};

function HeroCard({ occasion }: { occasion: Occasion }) {
  const t = THEMES[occasion];
  const d = DEMO[occasion];
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="relative mx-auto w-full max-w-sm [perspective:1200px]">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-8 -top-6 z-20 hidden rotate-[-12deg] sm:block rounded-2xl glass-strong px-3 py-2 text-sm shadow-xl"
      >
        🧩 New hint: &ldquo;{d.hint}&rdquo;
      </motion.div>
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-6 -right-1 z-20 rotate-[8deg] sm:-right-4 rounded-2xl bg-primary px-3 py-2 text-sm font-semibold text-primary-ink shadow-xl"
      >
        {d.chip}
      </motion.div>

      <motion.button
        onClick={() => setFlipped((f) => !f)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
        className="relative block aspect-[3/4] w-full cursor-pointer [transform-style:preserve-3d]"
        aria-label="Flip the sample card"
      >
        <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] p-8 text-center shadow-2xl [backface-visibility:hidden]">
          <div className="ribbon absolute inset-0 rounded-[2rem] opacity-60" />
          <motion.div key={occasion} initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="relative">
            <OccasionIcon occasion={occasion} size={132} animated />
          </motion.div>
          <p className="relative mt-6 text-sm uppercase tracking-[0.2em] text-muted">You are the</p>
          <p className="relative font-display text-3xl font-extrabold">{t.santa}</p>
          <p className="relative mt-1 text-muted">for…</p>
          <span className="relative mt-6 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-ink">Tap to reveal</span>
        </div>
        <div className="glass-strong absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] p-8 text-center shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="text-sm uppercase tracking-[0.2em] text-muted">Your {t.giftee.toLowerCase()} is</p>
          <div className="mt-3 text-7xl">{d.avatar}</div>
          <p className="mt-3 font-display text-3xl font-extrabold">{d.name}</p>
          <p className="text-muted">{d.meta}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-1.5">
            {d.likes.map((l) => (
              <span key={l} className="rounded-full bg-surface-strong px-3 py-1 text-sm">{l}</span>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">🚫 Please don&apos;t buy: {d.dont}</p>
        </div>
      </motion.button>
    </div>
  );
}
