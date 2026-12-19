"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { api, type AIRes, type MeView } from "@/lib/client";
import { getTheme } from "@/lib/themes";
import type { PublicEvent } from "@/lib/types";
import { useToast } from "../fx";
import { Avatar, Button, Card, Empty, SourceBadge, cx } from "../ui";
import { ChatPanel } from "./ChatPanel";

type Suspect = { name: string; confidence: number; reasoning: string; id: string | null };

const STATUS_COPY = {
  none: { emoji: "🤔", text: "is still plotting…" },
  picked: { emoji: "🛍️", text: "has picked your gift!" },
  wrapped: { emoji: "🎀", text: "has wrapped your gift!" },
  delivered: { emoji: "📦", text: "says your gift is delivered!" },
};

export function SantaPanel({ code, event, view, reload }: { code: string; event: PublicEvent; view: MeView; reload: () => void }) {
  const theme = getTheme(event.occasion);
  const toast = useToast();
  const [detective, setDetective] = useState<AIRes<{ suspects: Suspect[]; verdict: string }> | null>(null);
  const [sleuthing, setSleuthing] = useState(false);
  const [guess, setGuess] = useState<string | null>(view.guessId);
  const canGuess = event.status === "drawn";

  if (event.status === "open")
    return (
      <Card>
        <Empty emoji="👻" title={`Your ${theme.santa} hasn't been chosen yet`}>
          Once names are drawn you can chat with them anonymously and collect clues.
        </Empty>
      </Card>
    );

  async function sleuth() {
    setSleuthing(true);
    try {
      setDetective(await api(`/api/events/${code}/ai`, { body: { task: "detective" } }));
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setSleuthing(false);
    }
  }

  async function lockGuess(id: string | null) {
    try {
      await api(`/api/events/${code}/guess`, { body: { guessId: id } });
      setGuess(id);
      toast(id ? "Guess locked in 🔒 We'll see on reveal day!" : "Guess cleared");
      reload();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  }

  const s = STATUS_COPY[view.santaGiftStatus];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
      <div className="space-y-5">
        <Card strong className="relative overflow-hidden text-center">
          <motion.div animate={{ y: [0, -10, 0], rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity }} className="text-7xl">
            👻
          </motion.div>
          <h2 className="mt-3 font-display text-3xl font-extrabold">Someone is your {theme.santa}</h2>
          <p className="mt-1 text-muted">
            {s.emoji} Your {theme.santa} {s.text}
          </p>
        </Card>

        <Card>
          <h3 className="font-display text-xl font-bold">🧩 Clues so far</h3>
          {view.receivedHints.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-surface px-4 py-3 text-muted">No hints yet. Ask for one in the chat 😏</p>
          ) : (
            <ol className="mt-4 space-y-2">
              {view.receivedHints.map((h, i) => (
                <motion.li key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex gap-3 rounded-2xl bg-surface px-4 py-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-ink">{i + 1}</span>
                  <span>{h.body}</span>
                </motion.li>
              ))}
            </ol>
          )}
        </Card>

        <Card strong>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold">🕵️ Call the AI detective</h3>
              <p className="text-sm text-muted">It studies the clues and everyone&apos;s public profile. It has no access to the answer!</p>
            </div>
            <div className="flex items-center gap-2">
              {detective && <SourceBadge source={detective.source} />}
              <Button onClick={sleuth} loading={sleuthing} variant={detective ? "soft" : "primary"}>{detective ? "Re-investigate" : "Investigate"}</Button>
            </div>
          </div>
          <AnimatePresence>
            {detective && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-2">
                <p className="rounded-2xl bg-primary/15 px-4 py-3 font-medium ring-1 ring-primary/40">&ldquo;{detective.data.verdict}&rdquo;</p>
                {detective.data.suspects.map((sus, i) => {
                  const p = view.candidates.find((c) => c.id === sus.id);
                  return (
                    <motion.div key={sus.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="rounded-2xl bg-surface p-3">
                      <div className="flex items-center gap-3">
                        <Avatar emoji={p?.avatar ?? "❓"} size="sm" />
                        <span className="font-semibold">{sus.name}</span>
                        <span className="ml-auto font-display font-bold">{Math.round(sus.confidence)}%</span>
                        {canGuess && sus.id && (
                          <button onClick={() => lockGuess(sus.id)} className="rounded-xl bg-surface-strong px-2.5 py-1 text-xs font-semibold hover:brightness-110">
                            Guess
                          </button>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-strong">
                        <div className="h-full bg-accent transition-[width] duration-700 ease-out" style={{ width: `${Math.min(100, sus.confidence)}%` }} />
                      </div>
                      <p className="mt-2 text-sm text-muted">{sus.reasoning}</p>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        <Card>
          <h3 className="font-display text-xl font-bold">🔒 Your guess</h3>
          <p className="text-sm text-muted">{canGuess ? `Pick who you think your ${theme.santa} is. You can change it until the reveal.` : "Guessing is closed. The reveal is here!"}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {view.candidates.map((c) => (
              <button
                key={c.id}
                disabled={!canGuess}
                onClick={() => lockGuess(guess === c.id ? null : c.id)}
                className={cx("flex flex-col items-center gap-1 rounded-2xl p-3 text-center text-sm transition disabled:opacity-60", guess === c.id ? "bg-primary text-primary-ink ring-2 ring-primary" : "bg-surface hover:bg-surface-strong")}
              >
                <span className="text-3xl">{c.avatar}</span>
                <span className="line-clamp-1 font-medium">{c.name}</span>
                {c.team && <span className="line-clamp-1 text-[11px] opacity-70">{c.team}</span>}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <ChatPanel code={code} as="giftee" otherLabel={`Your ${theme.santa}`} otherEmoji="👻" occasion={event.occasion} />
      </div>
    </div>
  );
}
