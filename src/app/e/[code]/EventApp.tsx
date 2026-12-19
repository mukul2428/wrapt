"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Countdown } from "@/components/Countdown";
import { EventFrame } from "@/components/EventFrame";
import { CopyButton, celebrate, useToast } from "@/components/fx";
import { GifteePanel } from "@/components/hub/GifteePanel";
import { SantaPanel } from "@/components/hub/SantaPanel";
import { WishlistPanel } from "@/components/hub/WishlistPanel";
import { Button, ButtonLink, Card, Field, Input, Spinner, cx } from "@/components/ui";
import { api, daysUntil, prettyDate, useApi, type EventView, type MeView } from "@/lib/client";
import { AVATARS, formatMoney, getTheme } from "@/lib/themes";
import { OccasionIcon } from "@/components/OccasionIcon";

export function EventApp() {
  return (
    <EventFrame
      nav={(v) => (
        <>
          {v.isAdmin && <ButtonLink href={`/e/${v.event.code}/admin`} variant="soft" size="sm">🛠️ Organizer</ButtonLink>}
          {v.event.status === "revealed" && <ButtonLink href={`/e/${v.event.code}/reveal`} size="sm">🎉 Reveal</ButtonLink>}
        </>
      )}
    >
      {(v, reload) => (v.me ? <Hub view={v} reloadEvent={reload} /> : <Join view={v} onJoined={reload} />)}
    </EventFrame>
  );
}

// ---------------- Join ----------------

function Join({ view, onJoined }: { view: EventView; onJoined: () => void }) {
  const { event } = view;
  const theme = getTheme(event.occasion);
  const toast = useToast();
  const [f, setF] = useState({ name: "", email: "", team: "", city: "", funFact: "", avatar: AVATARS[0] });
  const [busy, setBusy] = useState(false);
  const closed = event.status !== "open";

  async function join() {
    setBusy(true);
    try {
      await api(`/api/events/${event.code}/join`, { body: f });
      celebrate(theme.confetti, { big: true });
      sessionStorage.setItem(`wrapt_new_${event.code}`, "1");
      onJoined();
    } catch (e) {
      toast((e as Error).message, "err");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid max-w-6xl items-start gap-8 px-5 pb-20 pt-6 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <OccasionIcon occasion={theme.id} size={96} animated className="mx-auto" />
        {event.brandName && <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-muted">{event.brandName} presents</p>}
        <h1 className="mt-2 font-display text-5xl font-extrabold leading-none sm:text-6xl">{event.name}</h1>
        <p className="mt-3 text-gradient text-xl font-semibold">{event.tagline || theme.headline}</p>
        <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
          <Stat label="Budget" value={formatMoney(event.budget, event.currency)} />
          <Stat label="Exchange" value={prettyDate(event.exchangeDate)} />
          <Stat label="Join by" value={prettyDate(event.joinDeadline)} />
          <Stat label="Playing" value={`${event.participantCount} ${event.participantCount === 1 ? "person" : "people"}`} />
        </div>
        <div className="mt-8">
          <Countdown to={event.exchangeDate} label="Gift exchange in" />
        </div>
      </motion.div>

      <Card strong>
        {closed ? (
          <div className="py-10 text-center">
            <div className="text-5xl">🔒</div>
            <h2 className="mt-3 font-display text-2xl font-bold">Joining is closed</h2>
            <p className="mt-1 text-muted">Names have already been drawn. Already joined? Open the personal link you saved.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              join();
            }}
            className="space-y-4"
          >
            <h2 className="font-display text-2xl font-bold">Join & become a {theme.santa}</h2>
            <div>
              <span className="mb-1.5 block text-sm font-medium">Pick your avatar</span>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {AVATARS.map((a) => (
                  <button type="button" key={a} onClick={() => setF({ ...f, avatar: a })} className={cx("grid size-11 shrink-0 place-items-center rounded-2xl text-2xl transition", a === f.avatar ? "scale-110 bg-primary" : "bg-surface hover:bg-surface-strong")}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name">
                <Input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ananya Rao" maxLength={60} />
              </Field>
              <Field label="Work email">
                <Input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="ananya@company.com" />
              </Field>
              <Field label="Team" hint="So you don't get a teammate">
                <Input value={f.team} onChange={(e) => setF({ ...f, team: e.target.value })} placeholder="Design" maxLength={60} />
              </Field>
              <Field label="City">
                <Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Bengaluru" maxLength={60} />
              </Field>
            </div>
            <Field label="A fun fact about you" hint={`Public. ${theme.santa}s & detectives love these.`}>
              <Input value={f.funFact} onChange={(e) => setF({ ...f, funFact: e.target.value })} placeholder="I can name every Shah Rukh Khan movie in order" maxLength={160} />
            </Field>
            <Button type="submit" size="lg" loading={busy} className="w-full">
              I&apos;m in! <OccasionIcon occasion={theme.id} size={22} className="ml-1" />
            </Button>
            <p className="text-center text-xs text-muted">Your pairing stays secret, even from the organizer.</p>
          </form>
        )}
      </Card>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-display text-xl font-bold">{value}</p>
    </div>
  );
}

// ---------------- Hub ----------------

type Tab = "giftee" | "wishlist" | "santa";

function Hub({ view, reloadEvent }: { view: EventView; reloadEvent: () => void }) {
  const { event } = view;
  const me = view.me!;
  const theme = getTheme(event.occasion);
  const drawn = event.status !== "open";
  const [tab, setTab] = useState<Tab>(drawn ? "giftee" : "wishlist");
  // Hub only renders on the client (EventFrame loads data client-side), so sessionStorage is safe here.
  const [isNew, setIsNew] = useState(() => !!sessionStorage.getItem(`wrapt_new_${event.code}`));
  const mv = useApi<MeView>(`/api/events/${event.code}/me`, 15_000);
  const reload = () => {
    mv.reload();
    reloadEvent();
  };

  const tabs: Array<{ id: Tab; label: string; badge?: number }> = [
    { id: "giftee", label: `🎁 My ${theme.giftee}` },
    { id: "wishlist", label: "📝 My wishlist" },
    { id: "santa", label: `👻 My ${theme.santa}`, badge: mv.data?.receivedHints.length || undefined },
  ];

  const personalUrl = typeof window !== "undefined" ? `${window.location.origin}${me.personalLink}` : me.personalLink;

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24">
      <AnimatePresence>
        {isNew && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-5">
            <Card strong className="flex flex-wrap items-center gap-3 ring-2 ring-primary">
              <span className="text-3xl">🔑</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Save your personal link</p>
                <p className="text-sm text-muted">Use it to come back from any device. Keep it secret, it&apos;s your key!</p>
              </div>
              <CopyButton text={personalUrl} label="Copy my link" />
              <button onClick={() => (sessionStorage.removeItem(`wrapt_new_${event.code}`), setIsNew(false))} className="px-2 text-muted hover:text-ink" aria-label="Dismiss">
                ✕
              </button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card strong className="relative overflow-hidden">
        <div className="ribbon absolute inset-0 opacity-30" />
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-5">
          <div className="min-w-[min(100%,17rem)] flex-1">
            <p className="text-sm text-muted">Hi {me.name.split(" ")[0]} {me.avatar}</p>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{event.name}</h1>
            <p className="mt-1 text-muted">
              {event.status === "open" &&
                `Names will be drawn after ${prettyDate(event.joinDeadline)}. ${daysUntil(event.joinDeadline) >= 0 ? "Make your wishlist count!" : "Waiting on the organizer…"}`}
              {event.status === "drawn" && `You're a ${theme.santa}! Budget ${formatMoney(event.budget, event.currency)}. Exchange on ${prettyDate(event.exchangeDate)}.`}
              {event.status === "revealed" && `The reveal is LIVE! Find out who your ${theme.santa} was 🎉`}
            </p>
            {mv.data && (
              <p className="mt-3 text-sm text-muted">
                👥 {mv.data.stats.total} playing · 📝 {mv.data.stats.wishlists} wishlists ready
              </p>
            )}
          </div>
          {event.status === "revealed" ? (
            <ButtonLink href={`/e/${event.code}/reveal`} size="lg">Open the reveal 🎁</ButtonLink>
          ) : (
            <Countdown to={event.exchangeDate} label="Exchange in" />
          )}
        </div>
      </Card>

      {event.status === "open" && !me.wishlist.likes.length && !me.wishlist.items.length && tab !== "wishlist" && (
        <button onClick={() => setTab("wishlist")} className="mt-4 w-full rounded-2xl bg-primary/20 px-4 py-3 text-left text-sm ring-1 ring-primary/40">
          ✍️ Your wishlist is empty. Your {theme.santa} will be guessing! <b>Fill it now →</b>
        </button>
      )}

      <nav className="no-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-2xl glass p-1" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cx("relative shrink-0 flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition", tab === t.id ? "text-primary-ink" : "text-muted hover:text-ink")}>
            {tab === t.id && <motion.span layoutId="hub-tab" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">
              {t.label}
              {t.badge ? <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[10px] text-white">{t.badge}</span> : null}
            </span>
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {!mv.data ? (
          <div className="flex justify-center py-16 text-muted">
            <Spinner />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
              {tab === "wishlist" && <WishlistPanel code={event.code} me={me} occasion={event.occasion} locked={drawn} onSaved={reload} />}
              {tab === "giftee" && <GifteePanel code={event.code} event={event} view={mv.data} reload={reload} />}
              {tab === "santa" && <SantaPanel code={event.code} event={event} view={mv.data} reload={reload} />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </main>
  );
}
