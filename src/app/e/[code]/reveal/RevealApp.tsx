"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { EventFrame } from "@/components/EventFrame";
import { celebrate } from "@/components/fx";
import { Avatar, Button, ButtonLink, Card, Empty, Input, Spinner } from "@/components/ui";
import { useApi, type EventView } from "@/lib/client";
import { getTheme, type Theme } from "@/lib/themes";
import type { PublicPerson } from "@/lib/types";

interface RevealView {
  people: PublicPerson[];
  pairs: Array<{ santa: string; giftee: string }>;
  loops: string[][];
  me: { id: string; santaId: string | null; gifteeId: string | null; guessId: string | null; guessedRight: boolean } | null;
  awards: Array<{ emoji: string; title: string; people: string[]; note: string }>;
}

export function RevealApp() {
  return (
    <EventFrame scene="full" nav={(v) => <ButtonLink href={`/e/${v.event.code}${v.isAdmin && !v.me ? "/admin" : ""}`} variant="soft" size="sm">← Back</ButtonLink>}>
      {(v) => <Show view={v} />}
    </EventFrame>
  );
}

function Show({ view }: { view: EventView }) {
  const theme = getTheme(view.event.occasion);
  const { data, error } = useApi<RevealView>(`/api/events/${view.event.code}/reveal`);
  const [chosen, setPhase] = useState<"you" | "loop" | "awards">("you");
  const phase = chosen === "you" && data && !data.me?.santaId ? "loop" : chosen;

  if (error)
    return (
      <div className="mx-auto max-w-md px-5 pt-10">
        <Card strong>
          <Empty emoji="⏳" title="Not yet!">{error.message}</Empty>
        </Card>
      </div>
    );
  if (!data)
    return (
      <div className="flex justify-center py-24 text-muted">
        <Spinner />
      </div>
    );

  const byId = new Map(data.people.map((p) => [p.id, p]));

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24">
      <nav className="mx-auto mb-8 flex w-fit gap-1 rounded-2xl glass p-1 text-sm">
        {(data.me?.santaId ? (["you", "loop", "awards"] as const) : (["loop", "awards"] as const)).map((p) => (
          <button key={p} onClick={() => setPhase(p)} className={`relative rounded-xl px-4 py-2 font-semibold ${phase === p ? "text-primary-ink" : "text-muted"}`}>
            {phase === p && <motion.span layoutId="rev-tab" className="absolute inset-0 rounded-xl bg-primary" />}
            <span className="relative">{{ you: `🎁 Your ${theme.santa}`, loop: "🔁 The loop", awards: "🏆 Awards" }[p]}</span>
          </button>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        <motion.div key={phase} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
          {phase === "you" && data.me?.santaId && (
            <YourSanta theme={theme} santa={byId.get(data.me.santaId)!} guess={data.me.guessId ? byId.get(data.me.guessId) ?? null : null} right={data.me.guessedRight} giftee={data.me.gifteeId ? byId.get(data.me.gifteeId) ?? null : null} onNext={() => setPhase("loop")} />
          )}
          {phase === "loop" && <Loop theme={theme} data={data} byId={byId} onNext={() => setPhase("awards")} />}
          {phase === "awards" && <Awards theme={theme} data={data} byId={byId} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function YourSanta({ theme, santa, guess, right, giftee, onNext }: { theme: Theme; santa: PublicPerson; guess: PublicPerson | null; right: boolean; giftee: PublicPerson | null; onNext: () => void }) {
  const [open, setOpen] = useState(false);
  const openBox = () => {
    if (open) return;
    setOpen(true);
    setTimeout(() => celebrate(theme.confetti, { big: true }), 450);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">{open ? `Your ${theme.santa} was…` : "Ready for the big reveal?"}</h1>
      <p className="mt-2 text-muted">{open ? "" : "Tap the gift to open it"}</p>

      <div className="relative mt-10 h-80 w-72 [perspective:1000px]">
        <AnimatePresence>
          {!open ? (
            <motion.button
              key="box"
              onClick={openBox}
              aria-label="Open the gift"
              className="absolute inset-0 cursor-pointer"
              animate={{ rotate: [0, -4, 4, -4, 4, 0], y: [0, -4, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 0.8 }}
              exit={{ scale: 1.3, opacity: 0, transition: { duration: 0.4 } }}
            >
              <GiftBox />
            </motion.button>
          ) : (
            <motion.div key="card" initial={{ rotateY: 180, scale: 0.6, opacity: 0 }} animate={{ rotateY: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 110, damping: 14, delay: 0.25 }} className="glass-strong absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] p-6 shadow-2xl">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: "spring" }}>
                <Avatar emoji={santa.avatar} size="xl" ring />
              </motion.div>
              <p className="mt-5 font-display text-4xl font-extrabold">{santa.name}</p>
              <p className="text-muted">{[santa.team, santa.city].filter(Boolean).join(" · ")}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {open && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-8 space-y-3">
          {guess ? (
            <p className={`rounded-2xl px-5 py-3 text-lg font-semibold ${right ? "bg-emerald-500/25 ring-1 ring-emerald-400/50" : "bg-surface"}`}>
              {right ? `🕵️ You guessed ${guess.name}. Spot on, Sherlock!` : `You guessed ${guess.name}. So close (not really) 😄`}
            </p>
          ) : (
            <p className="text-muted">You didn&apos;t make a guess. Next time, call the detective!</p>
          )}
          {giftee && <p className="text-muted">…and you made {giftee.avatar} {giftee.name}&apos;s day. 💝</p>}
          <Button size="lg" onClick={onNext}>See the whole loop →</Button>
        </motion.div>
      )}
    </div>
  );
}

function GiftBox() {
  return (
    <svg viewBox="0 0 200 220" className="h-full w-full drop-shadow-2xl">
      <rect x="25" y="95" width="150" height="115" rx="14" fill="var(--t-primary)" />
      <rect x="88" y="95" width="24" height="115" fill="var(--t-accent)" />
      <motion.g initial={false}>
        <rect x="15" y="70" width="170" height="36" rx="10" fill="var(--t-primary)" style={{ filter: "brightness(1.12)" }} />
        <rect x="88" y="70" width="24" height="36" fill="var(--t-accent)" />
        <path d="M100 70 C 70 20, 30 50, 100 70 Z" fill="var(--t-accent)" />
        <path d="M100 70 C 130 20, 170 50, 100 70 Z" fill="var(--t-accent)" />
        <circle cx="100" cy="68" r="9" fill="var(--t-accent)" style={{ filter: "brightness(0.85)" }} />
      </motion.g>
      <text x="100" y="165" textAnchor="middle" fontSize="34">?</text>
    </svg>
  );
}

function Loop({ theme, data, byId, onNext }: { theme: Theme; data: RevealView; byId: Map<string, PublicPerson>; onNext: () => void }) {
  const loops = data.loops;
  const flat = useMemo(() => loops.flatMap((l) => l.map((id, i) => ({ s: id, g: l[(i + 1) % l.length] }))), [loops]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [q, setQ] = useState("");

  const done = step >= flat.length;
  useEffect(() => {
    if (!playing || done) return;
    const id = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= flat.length) {
        setPlaying(false);
        celebrate(theme.confetti);
      }
    }, flat.length > 30 ? 350 : 900);
    return () => clearTimeout(id);
  }, [playing, done, step, flat.length, theme.confetti]);

  const cur = flat[Math.min(step, flat.length) - 1];
  const filtered = data.pairs.filter(({ santa, giftee }) => !q || [byId.get(santa)?.name, byId.get(giftee)?.name].some((n) => n?.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">The gift loop 🔁</h1>
        <p className="mt-2 text-muted">{loops.length === 1 ? `One unbroken chain of ${flat.length} ${theme.santa}s.` : `${loops.length} loops of secret gifting.`}</p>
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: loops.length > 1 ? "repeat(auto-fit, minmax(300px, 1fr))" : undefined }}>
        {loops.map((loop, li) => {
          const offset = loops.slice(0, li).reduce((s, l) => s + l.length, 0);
          return <Ring key={li} loop={loop} byId={byId} shown={Math.max(0, Math.min(loop.length, step - offset))} />;
        })}
      </div>

      <div className="flex min-h-16 flex-col items-center justify-center gap-3">
        <AnimatePresence mode="wait">
          {cur && (
            <motion.p key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl glass-strong px-5 py-3 text-lg font-semibold">
              {byId.get(cur.s)?.avatar} {byId.get(cur.s)?.name} <span className="text-muted">🎁 →</span> {byId.get(cur.g)?.avatar} {byId.get(cur.g)?.name}
            </motion.p>
          )}
        </AnimatePresence>
        <div className="flex gap-2">
          {step < flat.length ? (
            <>
              <Button variant="soft" onClick={() => setPlaying((p) => !p)}>{playing ? "⏸ Pause" : "▶ Play"}</Button>
              <Button variant="soft" onClick={() => (setStep(flat.length), setPlaying(false))}>Skip ⏭</Button>
            </>
          ) : (
            <Button variant="soft" onClick={() => (setStep(0), setPlaying(true))}>↻ Replay</Button>
          )}
          <Button onClick={onNext}>Awards 🏆</Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Who gifted whom</h2>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name…" className="h-10 max-w-60" />
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {filtered.map(({ santa, giftee }) => (
            <li key={santa} className="flex items-center gap-2 rounded-2xl bg-surface px-3 py-2 text-sm">
              <span>{byId.get(santa)?.avatar}</span>
              <span className="font-medium">{byId.get(santa)?.name}</span>
              <span className="text-muted">→</span>
              <span>{byId.get(giftee)?.avatar}</span>
              <span className="font-medium">{byId.get(giftee)?.name}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Ring({ loop, byId, shown }: { loop: string[]; byId: Map<string, PublicPerson>; shown: number }) {
  const n = loop.length;
  const R = 40;
  const pos = (i: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) };
  };
  const size = n > 24 ? "sm" : "md";
  return (
    <div className="relative mx-auto aspect-square w-full max-w-xl">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--t-primary)" />
          </marker>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="var(--t-border)" strokeWidth="0.3" strokeDasharray="1 1.5" />
        {loop.map((id, i) => {
          if (i >= shown) return null;
          const a = pos(i);
          const b = pos((i + 1) % n);
          // Curve slightly toward the centre for a pleasant arc.
          const mx = (a.x + b.x) / 2,
            my = (a.y + b.y) / 2;
          const cx = mx + (50 - mx) * 0.25,
            cy = my + (50 - my) * 0.25;
          return (
            <motion.path
              key={id}
              d={`M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`}
              fill="none"
              stroke="var(--t-primary)"
              strokeWidth="0.7"
              strokeLinecap="round"
              markerEnd="url(#arrow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          );
        })}
      </svg>
      {loop.map((id, i) => {
        const p = pos(i);
        const person = byId.get(id);
        const lit = i < shown || (i === 0 && shown > 0) || i === shown % n;
        return (
          <motion.div
            key={id}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            animate={{ scale: i === shown - 1 || i === shown % n ? 1.18 : 1, opacity: lit || shown === 0 ? 1 : 0.55 }}
          >
            <Avatar emoji={person?.avatar ?? "❓"} size={size} ring={i === shown % n && shown > 0} />
            {n <= 24 && <p className="mt-1 max-w-20 truncate text-xs font-medium">{person?.name.split(" ")[0]}</p>}
          </motion.div>
        );
      })}
    </div>
  );
}

function Awards({ theme, data, byId }: { theme: Theme; data: RevealView; byId: Map<string, PublicPerson> }) {
  useEffect(() => celebrate(theme.confetti), [theme.confetti]);
  return (
    <div>
      <div className="text-center">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">The {theme.label} Awards 🏆</h1>
        <p className="mt-2 text-muted">Celebrating the sneakiest, chattiest and sharpest among us.</p>
      </div>
      {data.awards.length === 0 ? (
        <Card className="mt-8">
          <Empty emoji="🤫" title="A very quiet exchange">No hints, chats or correct guesses this time. Next round, go wild!</Empty>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {data.awards.map((a, i) => (
            <motion.div key={a.title} initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.15, type: "spring" }}>
              <Card strong className="h-full text-center">
                <div className="text-6xl">{a.emoji}</div>
                <h3 className="mt-3 font-display text-2xl font-extrabold">{a.title}</h3>
                <p className="text-sm text-muted">{a.note}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {a.people.map((id) => (
                    <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-surface-strong px-3 py-1.5 text-sm font-semibold">
                      {byId.get(id)?.avatar} {byId.get(id)?.name}
                    </span>
                  ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
