"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AccountNav, useSessionUser, type SessionUser } from "@/components/AccountNav";
import { Logo } from "@/components/Logo";
import { ThemeShell } from "@/components/ThemeShell";
import { Button, Card, Field, Input, Select, SourceBadge, Spinner, Toggle, cx } from "@/components/ui";
import { api, daysUntil, prettyDate, type AIRes } from "@/lib/client";
import { OCCASIONS, THEMES, formatMoney, type Occasion } from "@/lib/themes";
import type { Mode, PublicEvent } from "@/lib/types";
import { OccasionIcon } from "@/components/OccasionIcon";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const plusDays = (n: number) => iso(new Date(Date.now() + n * 86_400_000));
const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "AUD", "CAD"];
const MODES: Array<{ id: Mode; label: string; emoji: string; hint: string }> = [
  { id: "in_person", label: "In person", emoji: "🏢", hint: "Swap gifts at the office" },
  { id: "remote", label: "Remote", emoji: "🌍", hint: "Digital gifts & delivery" },
  { id: "hybrid", label: "Hybrid", emoji: "🔀", hint: "A bit of both" },
];

/** Creating an event needs an organizer account: send guests to sign in first. */
export function Wizard() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading } = useSessionUser();
  const here = `/create${params.size ? `?${params}` : ""}`;

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?mode=signup&next=${encodeURIComponent(here)}`);
  }, [loading, user, router, here]);

  if (!user)
    return (
      <ThemeShell occasion="anyday" density={0.4} scene="none">
        <div className="grid min-h-screen place-items-center">
          <div className="flex items-center gap-3 text-muted">
            <Spinner /> {loading ? "Getting things ready…" : "Taking you to sign in…"}
          </div>
        </div>
      </ThemeShell>
    );
  return <WizardForm user={user} />;
}

function WizardForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const params = useSearchParams();
  const initial = (OCCASIONS as readonly string[]).includes(params.get("o") ?? "") ? (params.get("o") as Occasion) : "santa";

  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState<Occasion>(initial);
  const theme = THEMES[occasion];
  const [name, setName] = useState(theme.defaultName);
  const [nameTouched, setNameTouched] = useState(false);
  const [budget, setBudget] = useState(theme.budgets[1]);
  const [currency, setCurrency] = useState("INR");
  const [exchangeDate, setExchangeDate] = useState(plusDays(14));
  const [joinDeadline, setJoinDeadline] = useState(plusDays(9));
  const [mode, setMode] = useState<Mode>("in_person");
  const [avoidSameTeam, setAvoidSameTeam] = useState(true);
  const [orgName, setOrgName] = useState(user.name);
  const [orgEmail, setOrgEmail] = useState(user.email);
  const [orgJoins, setOrgJoins] = useState(true);
  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandColor, setBrandColor] = useState("");
  const [tagline, setTagline] = useState("");
  const [invite, setInvite] = useState("");
  const [copySource, setCopySource] = useState<"ai" | "quick" | null>(null);
  const [writing, setWriting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pickOccasion = (o: Occasion) => {
    setOccasion(o);
    if (!nameTouched) setName(THEMES[o].defaultName);
    setBudget(THEMES[o].budgets[1]);
  };

  const stepValid = useMemo(() => {
    if (step === 1) return name.trim().length >= 2 && budget >= 0 && exchangeDate && joinDeadline && joinDeadline <= exchangeDate;
    if (step === 2) return !orgJoins || (orgName.trim() && /\S+@\S+\.\S+/.test(orgEmail));
    return true;
  }, [step, name, budget, exchangeDate, joinDeadline, orgJoins, orgName, orgEmail]);

  async function writeCopy() {
    setWriting(true);
    try {
      const r = await api<AIRes<{ tagline: string; inviteMessage: string }>>("/api/ai/event-copy", {
        body: { occasion, name, company: brandName, budget, currency, date: prettyDate(exchangeDate) },
      });
      setTagline(r.data.tagline);
      setInvite(r.data.inviteMessage);
      setCopySource(r.source);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setWriting(false);
    }
  }

  async function create() {
    setSaving(true);
    setError("");
    try {
      const r = await api<{ event: PublicEvent }>("/api/events", {
        body: {
          occasion,
          name,
          budget,
          currency,
          exchangeDate,
          joinDeadline,
          mode,
          avoidSameTeam,
          brandName,
          brandLogo,
          brandColor,
          tagline,
          organizer: orgJoins ? { name: orgName, email: orgEmail, join: true } : undefined,
        },
      });
      if (invite) sessionStorage.setItem(`wrapt_invite_${r.event.code}`, invite);
      router.push(`/e/${r.event.code}/admin?welcome=1`);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  const steps = ["Occasion", "Details", "Rules & brand"];

  return (
    <ThemeShell occasion={occasion} brandColor={brandColor || null} density={0.6}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo brandName={brandName} brandLogo={brandLogo} />
        <ol className="hidden items-center gap-2 sm:flex">
          {steps.map((s, i) => (
            <li key={s} className={cx("flex items-center gap-2 text-sm", i === step ? "text-ink" : "text-muted")}>
              <span className={cx("grid size-7 place-items-center rounded-full text-xs font-bold", i <= step ? "bg-primary text-primary-ink" : "bg-surface-strong")}>
                {i < step ? "✓" : i + 1}
              </span>
              {s}
              {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line" />}
            </li>
          ))}
        </ol>
        <AccountNav />
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 pb-20 pt-4 lg:grid-cols-[1fr_380px]">
        <Card strong className="min-h-[520px]">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
              {step === 0 && (
                <div>
                  <h1 className="font-display text-3xl font-extrabold">What are we celebrating?</h1>
                  <p className="mt-1 text-muted">The whole experience changes to match: colours, effects, even what the secret gifter is called.</p>
                  <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {OCCASIONS.map((o) => {
                      const t = THEMES[o];
                      return (
                        <motion.button
                          key={o}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => pickOccasion(o)}
                          className={cx("relative overflow-hidden rounded-3xl p-4 text-left ring-2 transition", o === occasion ? "ring-primary" : "ring-transparent")}
                          style={{ background: `linear-gradient(140deg, ${t.colors.bg1}, ${t.colors.bg2})`, color: t.colors.ink }}
                        >
                          <OccasionIcon occasion={t.id} size={42} />
                          <span className="mt-3 block font-display text-lg font-bold">{t.label}</span>
                          <span className="block text-xs opacity-75">{t.santa}</span>
                          {o === occasion && (
                            <motion.span layoutId="occ-check" className="absolute right-3 top-3 grid size-6 place-items-center rounded-full text-xs font-bold" style={{ background: t.colors.primary, color: t.colors.primaryInk }}>
                              ✓
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <h1 className="font-display text-3xl font-extrabold">The details</h1>
                  <Field label="Event name">
                    <Input value={name} onChange={(e) => (setName(e.target.value), setNameTouched(true))} maxLength={80} />
                  </Field>
                  <Field label="Budget per gift">
                    <div className="flex flex-wrap items-center gap-2">
                      {theme.budgets.map((b) => (
                        <button
                          key={b}
                          onClick={() => setBudget(b)}
                          className={cx("rounded-2xl px-4 py-2.5 font-semibold transition", budget === b ? "bg-primary text-primary-ink" : "glass hover:bg-surface-strong")}
                        >
                          {formatMoney(b, currency)}
                        </button>
                      ))}
                      <Input type="number" min={0} value={budget} onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))} className="w-32" aria-label="Custom budget" />
                      <Select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-28" aria-label="Currency">
                        {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                      </Select>
                    </div>
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Join & wishlist deadline" hint="We'll draw names after this.">
                      <Input type="date" value={joinDeadline} onChange={(e) => setJoinDeadline(e.target.value)} />
                    </Field>
                    <Field label="Gift exchange day" hint={joinDeadline > exchangeDate ? "⚠️ Must be after the deadline" : `${daysUntil(exchangeDate)} days away`}>
                      <Input type="date" value={exchangeDate} onChange={(e) => setExchangeDate(e.target.value)} />
                    </Field>
                  </div>
                  <Field label="How will gifts be exchanged?">
                    <div className="grid gap-2 sm:grid-cols-3">
                      {MODES.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMode(m.id)}
                          className={cx("rounded-2xl p-3 text-left ring-2 transition", mode === m.id ? "bg-surface-strong ring-primary" : "glass ring-transparent")}
                        >
                          <span className="text-2xl">{m.emoji}</span>
                          <span className="block font-semibold">{m.label}</span>
                          <span className="block text-xs text-muted">{m.hint}</span>
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h1 className="font-display text-3xl font-extrabold">Rules & branding</h1>
                  <div className="rounded-3xl bg-surface p-2">
                    <Toggle checked={avoidSameTeam} onChange={setAvoidSameTeam} label="Avoid pairing teammates" hint="People who sit together already know what each other likes." />
                    <Toggle checked={orgJoins} onChange={setOrgJoins} label="I'm playing too" hint="You'll get a giftee. You still can't see anyone's pairs." />
                  </div>
                  {orgJoins && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Your name">
                        <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Priya" />
                      </Field>
                      <Field label="Your email">
                        <Input type="email" value={orgEmail} onChange={(e) => setOrgEmail(e.target.value)} placeholder="priya@company.com" />
                      </Field>
                    </div>
                  )}
                  <details className="group rounded-3xl bg-surface p-4" open={!!brandName}>
                    <summary className="cursor-pointer list-none font-semibold">
                      🏢 Company branding <span className="text-sm font-normal text-muted">(optional)</span>
                    </summary>
                    <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
                      <Field label="Company name">
                        <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Acme" />
                      </Field>
                      <Field label="Logo URL">
                        <Input value={brandLogo} onChange={(e) => setBrandLogo(e.target.value)} placeholder="https://…/logo.png" />
                      </Field>
                      <Field label="Brand colour">
                        <div className="flex h-12 items-center gap-2">
                          <input type="color" value={brandColor || theme.colors.primary} onChange={(e) => setBrandColor(e.target.value)} className="size-12 cursor-pointer rounded-xl border-0 bg-transparent" />
                          {brandColor && (
                            <button onClick={() => setBrandColor("")} className="text-xs text-muted underline">reset</button>
                          )}
                        </div>
                      </Field>
                    </div>
                  </details>
                  <Field label="Tagline" hint="Shown on the invite and join page.">
                    <div className="flex gap-2">
                      <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder={theme.headline} maxLength={160} />
                      <Button variant="soft" onClick={writeCopy} loading={writing} className="shrink-0">✨ Write it</Button>
                    </div>
                  </Field>
                  {invite && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-surface p-4">
                      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                        Invite message (you can copy it from the dashboard) {copySource && <SourceBadge source={copySource} />}
                      </div>
                      <p className="whitespace-pre-wrap text-muted">{invite}</p>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {error && <p className="mt-4 rounded-2xl bg-red-500/20 px-4 py-2 text-sm">{error}</p>}

          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => (step ? setStep(step - 1) : router.push("/"))}>← Back</Button>
            {step < 2 ? (
              <Button onClick={() => setStep(step + 1)} disabled={!stepValid}>Continue →</Button>
            ) : (
              <Button onClick={create} loading={saving} disabled={!stepValid} size="lg">Create & get invite link 🎉</Button>
            )}
          </div>
        </Card>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-sm font-medium text-muted">Live preview of the invite</p>
          <InvitePreview occasion={occasion} name={name} budget={budget} currency={currency} exchangeDate={exchangeDate} joinDeadline={joinDeadline} tagline={tagline} mode={mode} brandName={brandName} />
        </aside>
      </main>
    </ThemeShell>
  );
}

export function InvitePreview(p: {
  occasion: Occasion;
  name: string;
  budget: number;
  currency: string;
  exchangeDate: string;
  joinDeadline: string;
  tagline: string;
  mode: Mode;
  brandName: string;
}) {
  const t = THEMES[p.occasion];
  return (
    <motion.div layout className="glass-strong relative overflow-hidden rounded-[2rem] p-6 shadow-2xl">
      <div className="ribbon absolute inset-x-0 top-0 h-24 opacity-70" />
      <div className="relative">
        <motion.div key={p.occasion} initial={{ scale: 0.5, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} className="inline-block">
          <OccasionIcon occasion={t.id} size={72} animated />
        </motion.div>
        {p.brandName && <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{p.brandName} presents</p>}
        <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight">{p.name || t.defaultName}</h2>
        <p className="mt-1 text-gradient font-semibold">{p.tagline || t.headline}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-surface p-3">
            <dt className="text-muted">Budget</dt>
            <dd className="font-display text-xl font-bold">{formatMoney(p.budget, p.currency)}</dd>
          </div>
          <div className="rounded-2xl bg-surface p-3">
            <dt className="text-muted">Exchange</dt>
            <dd className="font-display text-xl font-bold">{p.exchangeDate ? prettyDate(p.exchangeDate) : "-"}</dd>
          </div>
          <div className="rounded-2xl bg-surface p-3">
            <dt className="text-muted">Join by</dt>
            <dd className="font-semibold">{p.joinDeadline ? prettyDate(p.joinDeadline) : "-"}</dd>
          </div>
          <div className="rounded-2xl bg-surface p-3">
            <dt className="text-muted">Mode</dt>
            <dd className="font-semibold">{MODES.find((m) => m.id === p.mode)?.emoji} {MODES.find((m) => m.id === p.mode)?.label}</dd>
          </div>
        </dl>
        <div className="mt-5 rounded-2xl bg-primary py-3 text-center font-semibold text-primary-ink">Join & become a {t.santa}</div>
      </div>
    </motion.div>
  );
}
