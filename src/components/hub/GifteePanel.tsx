"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { api, type AIRes, type GiftStatusT, type MeView } from "@/lib/client";
import type { GiftIdeas } from "@/lib/ai/schemas";
import { formatMoney, getTheme } from "@/lib/themes";
import type { PublicEvent } from "@/lib/types";
import { celebrate, useToast } from "../fx";
import { Avatar, Button, Card, Chip, Empty, SourceBadge, Textarea, cx } from "../ui";
import { ChatPanel } from "./ChatPanel";

const STEPS: Array<{ id: GiftStatusT; label: string; emoji: string }> = [
  { id: "picked", label: "Gift picked", emoji: "🛍️" },
  { id: "wrapped", label: "Wrapped", emoji: "🎀" },
  { id: "delivered", label: "Delivered", emoji: "📦" },
];

export function GifteePanel({ code, event, view, reload }: { code: string; event: PublicEvent; view: MeView; reload: () => void }) {
  const theme = getTheme(event.occasion);
  const g = view.giftee;
  if (!g)
    return (
      <Card>
        <Empty emoji="✉️" title="Your envelope is still sealed">
          Names get drawn after everyone joins. Meanwhile, make your own wishlist irresistible.
        </Empty>
      </Card>
    );

  const w = g.wishlist;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
      <div className="space-y-5">
        <Card strong className="relative overflow-hidden">
          <div className="ribbon absolute inset-x-0 top-0 h-20 opacity-60" />
          <div className="relative flex flex-wrap items-center gap-4">
            <Avatar emoji={g.avatar} size="lg" ring />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">You are the {theme.santa} for</p>
              <h2 className="font-display text-3xl font-extrabold">{g.name}</h2>
              <p className="text-muted">{[g.team, g.city].filter(Boolean).join(" · ") || "Mystery location"}</p>
            </div>
            <div className="ml-auto rounded-2xl bg-surface px-4 py-2 text-right">
              <p className="text-xs text-muted">Budget</p>
              <p className="font-display text-xl font-bold">{formatMoney(event.budget, event.currency)}</p>
            </div>
          </div>
          {g.funFact && <p className="relative mt-4 rounded-2xl bg-surface px-4 py-3 text-sm">💡 Fun fact: {g.funFact}</p>}
        </Card>

        <Card>
          <h3 className="font-display text-xl font-bold">Their wishlist</h3>
          {!g.wishlistFilled && w.likes.length + w.items.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-surface px-4 py-3 text-muted">They haven&apos;t filled it yet 😅 Ask them a sneaky question in the chat →</p>
          ) : (
            <div className="mt-4 space-y-4">
              {w.likes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {w.likes.map((l) => <Chip key={l} tone="accent">{l}</Chip>)}
                </div>
              )}
              {w.items.length > 0 && (
                <ul className="space-y-2">
                  {w.items.map((it, i) => (
                    <li key={i} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3">
                      <span>🎁</span>
                      <span className="flex-1">{it.title}</span>
                      {it.link && /^https?:\/\//.test(it.link) && (
                        <a href={it.link} target="_blank" rel="noreferrer noopener" className="text-sm font-semibold text-accent underline-offset-2 hover:underline">
                          View ↗
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {w.dontBuy.length > 0 && (
                <div>
                  <p className="mb-1.5 text-sm font-semibold">🚫 Please don&apos;t buy</p>
                  <div className="flex flex-wrap gap-1.5">{w.dontBuy.map((d) => <Chip key={d} tone="warn">{d}</Chip>)}</div>
                </div>
              )}
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                {w.sizes && <div className="rounded-2xl bg-surface px-4 py-2"><dt className="text-muted">Sizes</dt><dd>{w.sizes}</dd></div>}
                {w.allergies && <div className="rounded-2xl bg-surface px-4 py-2"><dt className="text-muted">Allergies</dt><dd>{w.allergies}</dd></div>}
              </dl>
              {w.notes && <p className="rounded-2xl bg-surface px-4 py-3 text-sm">📝 {w.notes}</p>}
            </div>
          )}
        </Card>

        <IdeasCard code={code} event={event} />
        {event.mode !== "in_person" && <RemoteCard event={event} city={g.city} />}
        <TrackerCard code={code} status={view.giftStatus} occasion={event.occasion} reload={reload} />
      </div>

      <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
        <ChatPanel code={code} as="santa" otherLabel={g.name} otherEmoji={g.avatar} occasion={event.occasion} />
        <HintComposer code={code} event={event} sent={view.sentHints} reload={reload} />
      </div>
    </div>
  );
}

function IdeasCard({ code, event }: { code: string; event: PublicEvent }) {
  const [res, setRes] = useState<AIRes<GiftIdeas> | null>(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const theme = getTheme(event.occasion);

  async function load() {
    setLoading(true);
    try {
      setRes(await api<AIRes<GiftIdeas>>(`/api/events/${code}/ai`, { body: { task: "ideas" } }));
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card strong>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold">✨ Gift ideas made for them</h3>
          <p className="text-sm text-muted">Based on their wishlist, the {formatMoney(event.budget, event.currency)} budget, and the {theme.label} vibe.</p>
        </div>
        <div className="flex items-center gap-2">
          {res && <SourceBadge source={res.source} />}
          <Button onClick={load} loading={loading} variant={res ? "soft" : "primary"}>
            {res ? "↻ More ideas" : "Get ideas"}
          </Button>
        </div>
      </div>

      {loading && !res && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-3xl bg-surface" />)}
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {res && (
          <motion.div key={res.data.ideas[0]?.title} className="mt-5 grid gap-3 sm:grid-cols-2">
            {res.data.ideas.map((i, k) => (
              <motion.div key={i.title} initial={{ opacity: 0, y: 16, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: k * 0.07 }} className="flex flex-col rounded-3xl bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-surface-strong px-2.5 py-0.5 text-xs">{i.category}</span>
                  <span className="font-display font-bold">~{formatMoney(i.price, event.currency)}</span>
                </div>
                <p className="mt-2 font-semibold leading-snug">{i.title}</p>
                <p className="mt-1 text-sm text-muted">{i.why}</p>
                <p className="mt-auto pt-3 text-xs text-muted">📍 {i.where}</p>
                <p className="mt-1 text-xs">💝 {i.personalTouch}</p>
              </motion.div>
            ))}
            <div className="rounded-3xl bg-primary/15 p-4 text-sm ring-1 ring-primary/40 sm:col-span-2">🎀 <b>Wrap tip:</b> {res.data.wrapTip}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function RemoteCard({ event, city }: { event: PublicEvent; city: string }) {
  const options = [
    { emoji: "📚", title: "Books & audiobooks e-gift card" },
    { emoji: "🍱", title: "Food delivery voucher" },
    { emoji: "🎓", title: "Online course voucher" },
    { emoji: "🌷", title: `Flowers or a plant delivered${city ? ` in ${city}` : ""}` },
  ];
  return (
    <Card>
      <h3 className="font-display text-xl font-bold">🌍 Remote-friendly gifting</h3>
      <p className="text-sm text-muted">This is a {event.mode === "remote" ? "remote" : "hybrid"} exchange. If you can&apos;t hand it over, send something digital or deliver it to their city.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <div key={o.title} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3">
            <span className="text-2xl">{o.emoji}</span>
            <span className="text-sm">{o.title} · up to {formatMoney(event.budget, event.currency)}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Tip: ask for a delivery address in the chat. Sending it anonymously through a store&apos;s &ldquo;gift&rdquo; option keeps your cover.</p>
    </Card>
  );
}

function TrackerCard({ code, status, occasion, reload }: { code: string; status: GiftStatusT; occasion: string; reload: () => void }) {
  const toast = useToast();
  const idx = STEPS.findIndex((s) => s.id === status);
  async function set(s: GiftStatusT) {
    try {
      await api(`/api/events/${code}/gift-status`, { body: { status: s } });
      if (s === "delivered") celebrate(getTheme(occasion).confetti, { big: true });
      toast(s === "delivered" ? `Mission complete, ${getTheme(occasion).santa}! 🎉` : "Progress saved");
      reload();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  }
  return (
    <Card>
      <h3 className="font-display text-xl font-bold">Gift tracker</h3>
      <p className="text-sm text-muted">Your giftee sees the progress (not who you are). The organizer sees the overall count.</p>
      <div className="mt-4 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex flex-1 items-center gap-2">
            <button onClick={() => set(i === idx ? (STEPS[i - 1]?.id ?? "none") : s.id)} className={cx("flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-3 text-sm transition", i <= idx ? "bg-primary text-primary-ink" : "bg-surface hover:bg-surface-strong")}>
              <span className="text-2xl">{s.emoji}</span>
              {s.label}
            </button>
            {i < STEPS.length - 1 && <span className={cx("h-1 w-4 rounded-full", i < idx ? "bg-primary" : "bg-surface-strong")} />}
          </div>
        ))}
      </div>
    </Card>
  );
}

function HintComposer({ code, event, sent, reload }: { code: string; event: PublicEvent; sent: MeView["sentHints"]; reload: () => void }) {
  const [text, setText] = useState("");
  const [bold, setBold] = useState<"subtle" | "medium" | "bold">("subtle");
  const [ai, setAi] = useState<"ai" | "quick" | null>(null);
  const [busy, setBusy] = useState<"gen" | "send" | null>(null);
  const toast = useToast();
  const disabled = event.status !== "drawn";

  async function suggest() {
    setBusy("gen");
    try {
      const r = await api<AIRes<{ hint: string }>>(`/api/events/${code}/ai`, { body: { task: "hint", boldness: bold } });
      setText(r.data.hint);
      setAi(r.source);
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(null);
    }
  }
  async function send() {
    setBusy("send");
    try {
      await api(`/api/events/${code}/hints`, { body: { body: text, ai: !!ai } });
      setText("");
      setAi(null);
      toast("Hint dropped 🧩 Let the guessing begin!");
      reload();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-bold">🧩 Drop a hint</h3>
        {ai && <SourceBadge source={ai} />}
      </div>
      <p className="text-sm text-muted">A clue about <i>you</i>. Your giftee tries to guess before reveal day.</p>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1">
        {(["subtle", "medium", "bold"] as const).map((b) => (
          <button key={b} onClick={() => setBold(b)} className={cx("relative rounded-xl py-2 text-sm capitalize", bold === b ? "text-primary-ink" : "text-muted")}>
            {bold === b && <motion.span layoutId="bold-pill" className="absolute inset-0 rounded-xl bg-primary" />}
            <span className="relative">{{ subtle: "🤫 Subtle", medium: "🤔 Medium", bold: "🔥 Bold" }[b]}</span>
          </button>
        ))}
      </div>
      <Textarea value={text} onChange={(e) => (setText(e.target.value), setAi(null))} className="mt-3" placeholder="I've definitely laughed at your jokes in standup…" maxLength={240} disabled={disabled} />
      <div className="mt-3 flex gap-2">
        <Button variant="soft" onClick={suggest} loading={busy === "gen"} disabled={disabled} className="flex-1">✨ Suggest</Button>
        <Button onClick={send} loading={busy === "send"} disabled={disabled || text.trim().length < 3} className="flex-1">Send hint</Button>
      </div>
      {sent.length > 0 && (
        <ul className="mt-4 space-y-2">
          {sent.map((h, i) => (
            <li key={h.id} className="rounded-2xl bg-surface px-3 py-2 text-sm">
              <span className="mr-2 text-xs font-bold text-muted">#{i + 1}</span>
              {h.body}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
