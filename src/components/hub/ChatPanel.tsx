"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type AIRes } from "@/lib/client";
import { getTheme } from "@/lib/themes";
import { Button, SourceBadge, cx } from "../ui";
import { useToast } from "../fx";

interface Msg {
  id: string;
  body: string;
  mine: boolean;
  createdAt: string;
}

const prompts = (santa: string) => ({
  santa: ["What's your go-to snack? 🍿", "Any sizes I should know? 👕", "Books, gadgets or experiences?", "Favourite colour? 🎨", "Anything you're obsessed with lately?"],
  giftee: ["Give me a hint! 👀", "Do I know you well? 🤔", `Thank you, ${santa}! 🙏`, "Is it big or small? 📦"],
});

/** Per-tab memory of each thread, so reopening the chat shows it instantly (never shared or stored on a server). */
const threads = new Map<string, Msg[]>();

export function ChatPanel({ code, as, otherLabel, otherEmoji, occasion }: { code: string; as: "santa" | "giftee"; otherLabel: string; otherEmoji: string; occasion: string }) {
  const theme = getTheme(occasion);
  const key = `${code}:${as}`;
  const [msgs, setMsgsRaw] = useState<Msg[]>(() => threads.get(key) ?? []);
  const setMsgs = useCallback(
    (f: (m: Msg[]) => Msg[]) =>
      setMsgsRaw((m) => {
        const next = f(m);
        threads.set(key, next);
        return next;
      }),
    [key],
  );
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [disguising, setDisguising] = useState(false);
  const [disguised, setDisguised] = useState<{ source: "ai" | "quick" } | null>(null);
  // Fetch only what's new since the last message we already have.
  const last = useRef(threads.get(key)?.at(-1)?.createdAt ?? "");
  const scroller = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const poll = useCallback(async () => {
    try {
      const r = await api<{ messages: Msg[] }>(`/api/events/${code}/chat?as=${as}&since=${encodeURIComponent(last.current)}`);
      if (r.messages.length) {
        last.current = r.messages[r.messages.length - 1].createdAt;
        setMsgs((m) => {
          const ids = new Set(m.map((x) => x.id));
          const added = r.messages.filter((x) => !ids.has(x.id));
          return added.length ? [...m, ...added].sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : m;
        });
      }
    } catch {
      /* transient */
    }
  }, [code, as, setMsgs]);

  useEffect(() => {
    poll();
    const id = setInterval(() => document.visibilityState === "visible" && poll(), 4000);
    return () => clearInterval(id);
  }, [poll]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs.length]);

  async function send(body = text) {
    if (!body.trim()) return;
    setSending(true);
    try {
      const r = await api<{ message: Msg }>(`/api/events/${code}/chat`, { body: { as, body } });
      // Don't move `last` forward here: a message the other side sent a moment earlier must still arrive.
      setMsgs((m) => (m.some((x) => x.id === r.message.id) ? m : [...m, r.message]));
      setText("");
      setDisguised(null);
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setSending(false);
    }
  }

  async function disguise() {
    if (!text.trim()) return;
    setDisguising(true);
    try {
      const r = await api<AIRes<{ rewritten: string }>>(`/api/events/${code}/ai`, { body: { task: "disguise", message: text } });
      setText(r.data.rewritten);
      setDisguised({ source: r.source });
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setDisguising(false);
    }
  }

  return (
    <div className="flex h-[480px] flex-col overflow-hidden rounded-3xl glass">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="grid size-10 place-items-center rounded-full bg-surface-strong text-2xl">{otherEmoji}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{otherLabel}</p>
          <p className="text-xs text-muted">
            {as === "santa" ? `You appear as 👻 ${theme.santa}. They can't see who you are.` : `Messages go to your secret ${theme.santa}`}
          </p>
        </div>
        <span className="ml-auto flex items-center gap-1 text-xs text-muted"><span className="size-2 animate-pulse rounded-full bg-emerald-400" /> live</span>
      </div>

      <div ref={scroller} className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
        {msgs.length === 0 && (
          <div className="py-8 text-center text-muted">
            <div className="text-4xl">💌</div>
            <p className="mt-2">{as === "santa" ? "Break the ice and ask something sneaky." : "Say hi to your mystery Santa!"}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cx("flex", m.mine ? "justify-end" : "justify-start")}>
              <div className={cx("max-w-[80%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5", m.mine ? "rounded-br-md bg-primary text-primary-ink" : "rounded-bl-md bg-surface-strong")}>
                {m.body}
                <span className="mt-0.5 block text-right text-[10px] opacity-60">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
        {prompts(theme.santa)[as].map((p) => (
          <button key={p} onClick={() => setText(p)} className="shrink-0 rounded-full bg-surface px-3 py-1.5 text-xs hover:bg-surface-strong">
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-end gap-2 border-t border-line p-3"
      >
        <div className="relative flex-1">
          <textarea
            value={text}
            onChange={(e) => (setText(e.target.value), setDisguised(null))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Type a message…"
            className="max-h-28 min-h-11 w-full resize-none rounded-2xl border border-line bg-surface px-4 py-2.5 outline-none focus:border-accent"
          />
          {disguised && (
            <span className="absolute -top-3 right-3">
              <SourceBadge source={disguised.source} />
            </span>
          )}
        </div>
        {as === "santa" && (
          <Button type="button" variant="soft" onClick={disguise} loading={disguising} disabled={!text.trim()} title="Rewrite in a neutral voice so your style doesn't give you away">
            🎭<span className="hidden sm:inline">Disguise</span>
          </Button>
        )}
        <Button type="submit" loading={sending} disabled={!text.trim()} aria-label="Send">
          ➤
        </Button>
      </form>
    </div>
  );
}
