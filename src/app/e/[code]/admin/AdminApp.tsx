"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import { AccountNav } from "@/components/AccountNav";
import { EventFrame } from "@/components/EventFrame";
import { CopyButton, celebrate, useToast } from "@/components/fx";
import { Avatar, Button, ButtonLink, Card, Empty, Field, Input, Select, SourceBadge, Spinner, Textarea, Toggle, cx } from "@/components/ui";
import { api, prettyDate, useApi, type AIRes, type EventView, type GiftStatusT } from "@/lib/client";
import { OCCASIONS, THEMES, formatMoney, getTheme, type Occasion } from "@/lib/themes";
import type { PublicEvent, PublicPerson } from "@/lib/types";
import { OccasionIcon } from "@/components/OccasionIcon";

interface AdminView {
  event: PublicEvent;
  owned: boolean;
  adminLink: string | null;
  avoidSameTeam: boolean;
  hasParent: boolean;
  participants: Array<PublicPerson & { email: string; wishlistFilled: boolean; giftStatus: GiftStatusT; guessed: boolean }>;
  invites: Array<{ email: string; joined: boolean }>;
  exclusions: Array<{ a: string; b: string }>;
  activity: { messages: number; hints: number };
}

export function AdminApp() {
  return (
    <EventFrame
      nav={(v) => (
        <>
          <ButtonLink href={`/e/${v.event.code}`} variant="soft" size="sm">{v.me ? "🎁 My hub" : "👀 Join page"}</ButtonLink>
          <AccountNav next={`/e/${v.event.code}/admin`} />
        </>
      )}
    >
      {(v) => (v.isAdmin ? <Dashboard view={v} /> : <NotAdmin code={v.event.code} signedIn={!!v.user} />)}
    </EventFrame>
  );
}

function NotAdmin({ code, signedIn }: { code: string; signedIn: boolean }) {
  return (
    <div className="mx-auto max-w-md px-5 pt-10">
      <Card strong>
        <Empty emoji="🔐" title="Organizers only">
          {signedIn
            ? "This event is managed by a different organizer account. Sign in with the account that created it."
            : "Sign in with the organizer account that created this event to manage it."}
        </Empty>
        <div className="flex flex-wrap justify-center gap-2">
          {!signedIn && <ButtonLink href={`/login?next=${encodeURIComponent(`/e/${code}/admin`)}`}>Organizer sign in</ButtonLink>}
          <ButtonLink href={`/e/${code}`} variant="soft">Go to the event</ButtonLink>
        </div>
      </Card>
    </div>
  );
}

function Dashboard({ view }: { view: EventView }) {
  const code = view.event.code;
  const params = useSearchParams();
  const { data, reload } = useApi<AdminView>(`/api/events/${code}/admin`, 10_000);
  const [welcome, setWelcome] = useState(params.get("welcome") === "1");
  const toast = useToast();

  async function act(body: Record<string, unknown>, ok?: string) {
    try {
      const r = await api<Record<string, unknown>>(`/api/events/${code}/admin`, { body });
      if (ok) toast(ok);
      await reload();
      return r;
    } catch (e) {
      toast((e as Error).message, "err");
      return null;
    }
  }

  if (!data)
    return (
      <div className="flex justify-center py-24 text-muted">
        <Spinner />
      </div>
    );

  const ev = data.event;
  const theme = getTheme(ev.occasion);
  const stage = ev.status === "open" ? 0 : ev.status === "drawn" ? 2 : 3;
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 pb-24">
      <AnimatePresence>
        {welcome && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, height: 0 }}>
            <Card strong className="ring-2 ring-primary">
              <div className="flex flex-wrap items-center gap-4">
                <OccasionIcon occasion={theme.id} size={56} animated />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-2xl font-extrabold">Your exchange is live! 🎉</h2>
                  <p className="text-muted">
                    {data.owned
                      ? "Share the invite link below. You can get back to this dashboard any time from My events, on any device you sign in on."
                      : "Bookmark your private organizer link. It's the only way back to this dashboard from another device."}
                  </p>
                </div>
                {data.adminLink ? (
                  <CopyButton text={origin + data.adminLink} label="🔑 Copy organizer link" />
                ) : (
                  <ButtonLink href="/dashboard" variant="soft" size="sm">🗂️ My events</ButtonLink>
                )}
                <button onClick={() => setWelcome(false)} className="px-2 text-muted hover:text-ink" aria-label="Dismiss">✕</button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted">Organizer dashboard</p>
          <h1 className="font-display text-4xl font-extrabold">{ev.name}</h1>
          <p className="text-muted">
            <OccasionIcon occasion={theme.id} size={18} className="-mt-0.5 mr-1 align-middle" />{theme.label} · {formatMoney(ev.budget, ev.currency)} · exchange {prettyDate(ev.exchangeDate)} · join by {prettyDate(ev.joinDeadline)}
          </p>
        </div>
        <Stepper stage={stage} status={ev.status} people={data.participants.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {ev.status === "open" ? <InviteCard data={data} act={act} /> : <ProgressCard data={data} />}
          <PeopleCard data={data} act={act} />
          {ev.status === "open" && <RulesCard data={data} act={act} />}
        </div>
        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <DrawCard data={data} act={act} />
          <SettingsCard data={data} act={act} />
          {ev.status === "revealed" && <ReuseCard data={data} />}
        </div>
      </div>
    </main>
  );
}

/** Jump to a dashboard section and pulse it so the eye lands on it. */
function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.animate(
    [{ boxShadow: "0 0 0 0 transparent" }, { boxShadow: "0 0 0 4px var(--t-primary)" }, { boxShadow: "0 0 0 0 transparent" }],
    { duration: 1400, delay: 250, easing: "ease-out" },
  );
}

/**
 * The event's journey: Invite → Draw → Gift → Reveal. The highlighted step is where the
 * event is now. Each step jumps to the card that handles it; steps that can't happen yet
 * explain what unlocks them.
 */
function Stepper({ stage, status, people }: { stage: number; status: PublicEvent["status"]; people: number }) {
  const toast = useToast();
  const drawn = status !== "open";
  const steps = [
    { label: "Invite", target: drawn ? "people" : "invite", locked: "" },
    { label: "Draw", target: "draw", locked: "" },
    { label: "Gift", target: "progress", locked: drawn ? "" : "Gift tracking unlocks after you draw names." },
    { label: "Reveal", target: "draw", locked: drawn ? "" : "The reveal unlocks after you draw names." },
  ];
  const next =
    status === "open"
      ? people < 3
        ? `Next: invite people. You need at least 3 to draw (${people} so far).`
        : "Next: when everyone's in, draw names."
      : status === "drawn"
        ? "Next: once gifts are swapped, start the reveal."
        : "All done! Replay the reveal or run another exchange.";

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <nav aria-label="Event progress" className="flex items-center gap-1 rounded-2xl glass p-1.5 text-sm">
        {steps.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-current={i === stage ? "step" : undefined}
            aria-disabled={!!s.locked}
            title={s.locked || `Go to ${s.label.toLowerCase()}`}
            onClick={() => (s.locked ? toast(`🔒 ${s.locked}`) : jumpTo(s.target))}
            className={cx(
              "rounded-xl px-3 py-1.5 font-semibold transition",
              i === stage
                ? "bg-primary text-primary-ink"
                : s.locked
                  ? "cursor-not-allowed text-muted opacity-60"
                  : "text-ink hover:bg-surface-strong",
            )}
          >
            {s.locked ? "🔒 " : i < stage ? "✓ " : ""}
            {s.label}
          </button>
        ))}
      </nav>
      <p className="text-xs text-muted">{next}</p>
    </div>
  );
}

type Act = (body: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null>;

function InviteCard({ data, act }: { data: AdminView; act: Act }) {
  const ev = data.event;
  const theme = getTheme(ev.occasion);
  // Dashboard renders client-side only, so window/sessionStorage are available.
  const link = `${window.location.origin}/e/${ev.code}`;
  const [qr, setQr] = useState("");
  const [message, setMessage] = useState(
    () =>
      sessionStorage.getItem(`wrapt_invite_${ev.code}`) ??
      `${theme.emoji} ${ev.name} is ON! Join, add your wishlist, and become someone's secret ${theme.santa}. Budget: ${formatMoney(ev.budget, ev.currency)}. Join here: {link}`,
  );
  const [msgSource, setMsgSource] = useState<"ai" | "quick" | null>(null);
  const [writing, setWriting] = useState(false);
  const [emails, setEmails] = useState("");

  useEffect(() => {
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#1a1320", light: "#ffffff" } }).then(setQr);
  }, [link]);

  const filled = message.replaceAll("{link}", link);
  const parsed = useMemo(() => [...new Set(emails.toLowerCase().match(/[^\s,;<>"']+@[^\s,;<>"']+\.[a-z]{2,}/g) ?? [])], [emails]);
  const pending = data.invites.filter((i) => !i.joined).map((i) => i.email);

  async function rewrite() {
    setWriting(true);
    try {
      const r = await api<AIRes<{ inviteMessage: string }>>("/api/ai/event-copy", {
        body: { occasion: ev.occasion, name: ev.name, company: ev.brandName, budget: ev.budget, currency: ev.currency, date: prettyDate(ev.exchangeDate) },
      });
      setMessage(r.data.inviteMessage);
      setMsgSource(r.source);
      sessionStorage.setItem(`wrapt_invite_${ev.code}`, r.data.inviteMessage);
    } finally {
      setWriting(false);
    }
  }

  return (
    <Card strong id="invite">
      <h2 className="font-display text-2xl font-bold">📣 Invite people</h2>
      <div className="mt-4 grid gap-5 md:grid-cols-[1fr_170px]">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input readOnly value={link} onFocus={(e) => e.target.select()} />
            <CopyButton text={link} label="Copy link" className="shrink-0" />
          </div>
          <div className="rounded-3xl bg-surface p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Invite message</span>
              <div className="flex items-center gap-2">
                {msgSource && <SourceBadge source={msgSource} />}
                <Button size="sm" variant="soft" onClick={rewrite} loading={writing}>✨ Rewrite</Button>
              </div>
            </div>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-28 text-sm" />
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={filled} label="📋 Copy message" />
              <a href={`https://wa.me/?text=${encodeURIComponent(filled)}`} target="_blank" rel="noreferrer" className="rounded-xl bg-[#25D366] px-3 py-2 text-sm font-semibold text-white">
                WhatsApp
              </a>
              <a
                href={`mailto:?bcc=${encodeURIComponent(pending.join(","))}&subject=${encodeURIComponent(`${theme.emoji} You're invited: ${ev.name}`)}&body=${encodeURIComponent(filled)}`}
                className="rounded-xl bg-surface-strong px-3 py-2 text-sm font-semibold"
              >
                ✉️ Email {pending.length ? `${pending.length} pending` : "draft"}
              </a>
            </div>
          </div>
        </div>
        <div className="text-center">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="QR code for the join link" className="mx-auto w-full rounded-2xl bg-white p-2" />
          ) : (
            <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
          )}
          {qr && (
            <a href={qr} download={`${ev.code}-qr.png`} className="mt-2 inline-block text-xs text-muted underline">
              Download QR for the office screen
            </a>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Field label="Paste a list of emails" hint="From Excel, Outlook, anywhere. We'll track who has joined.">
          <Textarea value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="ananya@acme.com, rahul@acme.com…" />
        </Field>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm text-muted">{parsed.length ? `${parsed.length} email${parsed.length > 1 ? "s" : ""} found` : ""}</span>
          <Button size="sm" disabled={!parsed.length} onClick={async () => (await act({ action: "invite", emails: parsed }, `Added ${parsed.length} to the invite list`)) && setEmails("")}>
            Add to invite list
          </Button>
        </div>
        {data.invites.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {data.invites.map((i) => (
              <span key={i.email} className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs", i.joined ? "bg-emerald-500/20 ring-1 ring-emerald-400/40" : "bg-surface-strong")}>
                {i.joined ? "✓" : "⏳"} {i.email}
                {!i.joined && (
                  <button onClick={() => act({ action: "uninvite", email: i.email })} className="text-muted hover:text-ink" aria-label={`Remove ${i.email}`}>×</button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function PeopleCard({ data, act }: { data: AdminView; act: Act }) {
  const open = data.event.status === "open";
  const missing = data.participants.filter((p) => !p.wishlistFilled);
  const theme = getTheme(data.event.occasion);
  const nudge = `Psst ${missing.map((p) => p.name.split(" ")[0]).join(", ")}! Your secret ${theme.santa} is waiting on your wishlist ${theme.emoji} Takes 2 mins: ${typeof window !== "undefined" ? window.location.origin : ""}/e/${data.event.code}`;
  const giftEmoji: Record<GiftStatusT, string> = { none: "·", picked: "🛍️", wrapped: "🎀", delivered: "📦" };

  return (
    <Card id="people">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">👥 People <span className="text-muted">({data.participants.length})</span></h2>
        {missing.length > 0 && data.participants.length > 0 && <CopyButton text={nudge} label={`🔔 Copy nudge for ${missing.length} without wishlist`} />}
      </div>
      {data.participants.length === 0 ? (
        <Empty emoji="🦗" title="Crickets so far">Share the invite link. People appear here as they join.</Empty>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          <AnimatePresence initial={false}>
            {data.participants.map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 py-3">
                <Avatar emoji={p.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="truncate text-xs text-muted">{[p.team, p.city, p.email].filter(Boolean).join(" · ")}</p>
                </div>
                <span title={p.wishlistFilled ? "Wishlist ready" : "No wishlist yet"} className={cx("rounded-full px-2 py-0.5 text-xs", p.wishlistFilled ? "bg-emerald-500/20" : "bg-surface-strong text-muted")}>
                  {p.wishlistFilled ? "📝 ready" : "📝 empty"}
                </span>
                {!open && <span className="w-6 text-center" title={`Gift: ${p.giftStatus}`}>{giftEmoji[p.giftStatus]}</span>}
                {open && (
                  <button onClick={() => confirm(`Remove ${p.name}?`) && act({ action: "remove", id: p.id }, "Removed")} className="rounded-lg px-2 text-muted hover:bg-surface-strong hover:text-ink" aria-label={`Remove ${p.name}`}>
                    ✕
                  </button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}

function RulesCard({ data, act }: { data: AdminView; act: Act }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const name = (id: string) => data.participants.find((p) => p.id === id)?.name ?? "?";
  return (
    <Card>
      <h2 className="font-display text-2xl font-bold">🧭 Matching rules</h2>
      <div className="mt-3 rounded-3xl bg-surface p-2">
        <Toggle checked={data.avoidSameTeam} onChange={(v) => act({ action: "settings", settings: { avoidSameTeam: v } })} label="Avoid pairing teammates" hint="Uses the team people enter when they join." />
      </div>
      {data.hasParent && <p className="mt-3 rounded-2xl bg-surface px-4 py-3 text-sm">🔄 Last round&apos;s pairs will be avoided automatically.</p>}
      <p className="mt-4 text-sm font-semibold">Never pair these two</p>
      <p className="text-xs text-muted">Couples, sibling teams, manager & report, people who sit together…</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Select value={a} onChange={(e) => setA(e.target.value)} className="flex-1">
          <option value="">Choose…</option>
          {data.participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select value={b} onChange={(e) => setB(e.target.value)} className="flex-1">
          <option value="">Choose…</option>
          {data.participants.filter((p) => p.id !== a).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Button disabled={!a || !b} onClick={async () => (await act({ action: "exclude", a, b }, "Rule added")) && (setA(""), setB(""))}>Add</Button>
      </div>
      {data.exclusions.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {data.exclusions.map((x) => (
            <li key={x.a + x.b} className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-2 text-sm">
              {name(x.a)} <span className="text-muted">⟷ never ⟷</span> {name(x.b)}
              <button onClick={() => act({ action: "unexclude", a: x.a, b: x.b })} className="ml-auto text-muted hover:text-ink" aria-label="Remove rule">✕</button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function DrawCard({ data, act }: { data: AdminView; act: Act }) {
  const ev = data.event;
  const theme = getTheme(ev.occasion);
  const [shuffling, setShuffling] = useState(false);
  const [shuffled, setShuffled] = useState<string[]>([]);
  const router = useRouter();
  const order = shuffling && shuffled.length ? shuffled : data.participants.map((p) => p.avatar);

  useEffect(() => {
    if (!shuffling) return;
    const avatars = data.participants.map((p) => p.avatar);
    const id = setInterval(() => setShuffled([...avatars].sort(() => Math.random() - 0.5)), 180);
    return () => clearInterval(id);
  }, [shuffling, data.participants]);

  async function draw() {
    setShuffling(true);
    const [r] = await Promise.all([act({ action: "draw" }), new Promise((res) => setTimeout(res, 1800))]);
    setShuffling(false);
    if (r) celebrate(theme.confetti, { big: true });
  }

  async function reveal() {
    if (!confirm("Start the reveal for everyone? Pairs become visible to all participants.")) return;
    const r = await act({ action: "reveal" });
    if (r) router.push(`/e/${ev.code}/reveal`);
  }

  return (
    <Card strong className="relative overflow-hidden" id="draw">
      <div className="ribbon absolute inset-0 opacity-30" />
      <div className="relative">
        {ev.status === "open" && (
          <>
            <h2 className="font-display text-2xl font-bold">🎩 Draw names</h2>
            <p className="text-sm text-muted">Everyone gets one {theme.giftee}, all in one secret loop. You won&apos;t see the pairs.</p>
            <div className="my-5 flex min-h-16 flex-wrap justify-center gap-1.5">
              {order.slice(0, 24).map((a, i) => (
                <motion.span key={i} layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className="grid size-10 place-items-center rounded-full bg-surface-strong text-xl">
                  {a}
                </motion.span>
              ))}
              {order.length > 24 && <span className="grid h-10 place-items-center px-2 text-sm text-muted">+{order.length - 24}</span>}
            </div>
            <Button size="lg" className="w-full" onClick={draw} loading={shuffling} disabled={data.participants.length < 3}>
              {shuffling ? "Shuffling…" : `Draw names for ${data.participants.length}`}
            </Button>
            {data.participants.length < 3 && <p className="mt-2 text-center text-xs text-muted">You need at least 3 people.</p>}
          </>
        )}
        {ev.status === "drawn" && (
          <>
            <h2 className="font-display text-2xl font-bold">✅ Names drawn</h2>
            <p className="text-sm text-muted">Everyone can now see their {theme.giftee}, chat and drop hints. When the gifts are exchanged, start the show.</p>
            <Button size="lg" className="mt-5 w-full" onClick={reveal}>🎉 Start the reveal</Button>
            <button
              onClick={() => confirm("Redraw? All chats, hints and guesses will be cleared.") && act({ action: "reset" }, "Draw reset")}
              className="mt-3 w-full text-center text-xs text-muted underline hover:text-ink"
            >
              Reset the draw
            </button>
          </>
        )}
        {ev.status === "revealed" && (
          <>
            <h2 className="font-display text-2xl font-bold">🎉 Revealed!</h2>
            <p className="text-sm text-muted">Put the reveal show on the big screen.</p>
            <ButtonLink href={`/e/${ev.code}/reveal`} size="lg" className="mt-5 w-full">Open the reveal show</ButtonLink>
          </>
        )}
      </div>
    </Card>
  );
}

function ProgressCard({ data }: { data: AdminView }) {
  const n = data.participants.length || 1;
  const count = (s: GiftStatusT[]) => data.participants.filter((p) => s.includes(p.giftStatus)).length;
  const rows = [
    { label: "🛍️ Gift picked", v: count(["picked", "wrapped", "delivered"]) },
    { label: "🎀 Wrapped", v: count(["wrapped", "delivered"]) },
    { label: "📦 Delivered", v: count(["delivered"]) },
    { label: "📝 Wishlists", v: data.participants.filter((p) => p.wishlistFilled).length },
    { label: "🕵️ Made a guess", v: data.participants.filter((p) => p.guessed).length },
  ];
  return (
    <Card strong id="progress">
      <h2 className="font-display text-2xl font-bold">📊 Gift tracker</h2>
      <p className="text-sm text-muted">Live progress. You see totals, never who has whom.</p>
      <div className="mt-5 space-y-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{r.label}</span>
              <span className="text-muted">{r.v}/{data.participants.length}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-strong">
              <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${(r.v / n) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface p-3 text-center">
          <p className="font-display text-3xl font-extrabold">{data.activity.messages}</p>
          <p className="text-xs text-muted">anonymous messages</p>
        </div>
        <div className="rounded-2xl bg-surface p-3 text-center">
          <p className="font-display text-3xl font-extrabold">{data.activity.hints}</p>
          <p className="text-xs text-muted">hints dropped</p>
        </div>
      </div>
    </Card>
  );
}

function SettingsCard({ data, act }: { data: AdminView; act: Act }) {
  const ev = data.event;
  const [s, setS] = useState({ name: ev.name, budget: ev.budget, exchangeDate: ev.exchangeDate, joinDeadline: ev.joinDeadline, brandName: ev.brandName, brandLogo: ev.brandLogo, brandColor: ev.brandColor, tagline: ev.tagline });
  return (
    <Card>
      <details>
        <summary className="cursor-pointer list-none font-display text-xl font-bold">⚙️ Settings & branding</summary>
        <div className="mt-4 space-y-3">
          <Field label="Name"><Input value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Budget"><Input type="number" value={s.budget} onChange={(e) => setS({ ...s, budget: Number(e.target.value) })} /></Field>
            <Field label="Brand colour">
              <input type="color" value={s.brandColor || getTheme(ev.occasion).colors.primary} onChange={(e) => setS({ ...s, brandColor: e.target.value })} className="h-12 w-full cursor-pointer rounded-xl bg-transparent" />
            </Field>
            <Field label="Join by"><Input type="date" value={s.joinDeadline} onChange={(e) => setS({ ...s, joinDeadline: e.target.value })} /></Field>
            <Field label="Exchange"><Input type="date" value={s.exchangeDate} onChange={(e) => setS({ ...s, exchangeDate: e.target.value })} /></Field>
          </div>
          <Field label="Company name"><Input value={s.brandName} onChange={(e) => setS({ ...s, brandName: e.target.value })} /></Field>
          <Field label="Logo URL"><Input value={s.brandLogo} onChange={(e) => setS({ ...s, brandLogo: e.target.value })} /></Field>
          <Field label="Tagline"><Input value={s.tagline} onChange={(e) => setS({ ...s, tagline: e.target.value })} /></Field>
          <Button className="w-full" onClick={() => act({ action: "settings", settings: s }, "Settings saved. Refreshing the theme…").then(() => setTimeout(() => location.reload(), 600))}>
            Save settings
          </Button>
        </div>
      </details>
    </Card>
  );
}

function ReuseCard({ data }: { data: AdminView }) {
  const router = useRouter();
  const toast = useToast();
  const [occasion, setOccasion] = useState<Occasion>(data.event.occasion === "santa" ? "newyear" : "diwali");
  const t = THEMES[occasion];
  const [name, setName] = useState(t.defaultName);
  const [exchangeDate, setExchangeDate] = useState("");
  const [joinDeadline, setJoinDeadline] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    try {
      const r = await api<{ code: string }>(`/api/events/${data.event.code}/admin`, {
        body: { action: "duplicate", occasion, name, exchangeDate, joinDeadline, budget: data.event.budget },
      });
      router.push(`/e/${r.code}/admin?welcome=1`);
    } catch (e) {
      toast((e as Error).message, "err");
      setBusy(false);
    }
  }

  return (
    <Card strong>
      <h2 className="font-display text-xl font-bold">🔄 Run another exchange</h2>
      <p className="text-sm text-muted">Same people are invited, and this round&apos;s pairs are avoided next time.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {OCCASIONS.map((o) => (
          <button key={o} onClick={() => (setOccasion(o), setName(THEMES[o].defaultName))} className={cx("rounded-full px-3 py-1.5 text-sm", o === occasion ? "bg-primary text-primary-ink" : "bg-surface")}>
            <OccasionIcon occasion={o} size={18} className="-mt-0.5 mr-1 align-middle" />{THEMES[o].label}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-3">
        <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Join by"><Input type="date" value={joinDeadline} onChange={(e) => setJoinDeadline(e.target.value)} /></Field>
          <Field label="Exchange"><Input type="date" value={exchangeDate} onChange={(e) => setExchangeDate(e.target.value)} /></Field>
        </div>
        <Button className="w-full" onClick={go} loading={busy} disabled={!exchangeDate || !joinDeadline || name.length < 2}>Create {t.label} exchange</Button>
      </div>
    </Card>
  );
}
