"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { api, type AIRes, type Me } from "@/lib/client";
import { AVATARS, getTheme } from "@/lib/themes";
import type { Wishlist } from "@/lib/types";
import { celebrate, useToast } from "../fx";
import { Button, Card, Chip, Field, Input, SourceBadge, Textarea, cx } from "../ui";

function TagInput({ values, onChange, placeholder, tone }: { values: string[]; onChange: (v: string[]) => void; placeholder: string; tone?: "warn" }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim().replace(/,$/, "");
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
  };
  return (
    <div className="rounded-2xl border border-line bg-surface p-2 focus-within:border-accent">
      <div className="flex flex-wrap gap-1.5">
        <AnimatePresence>
          {values.map((v) => (
            <Chip key={v} tone={tone} onRemove={() => onChange(values.filter((x) => x !== v))}>
              {v}
            </Chip>
          ))}
        </AnimatePresence>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={add} placeholder={values.length ? "Add more…" : placeholder} className="min-w-32 flex-1 bg-transparent px-2 py-1.5 outline-none" />
      </div>
    </div>
  );
}

export function WishlistPanel({ code, me, occasion, locked, onSaved }: { code: string; me: Me; occasion: string; locked: boolean; onSaved: () => void }) {
  const theme = getTheme(occasion);
  const toast = useToast();
  const [w, setW] = useState<Wishlist>(me.wishlist);
  const [avatar, setAvatar] = useState(me.avatar);
  const [team, setTeam] = useState(me.team);
  const [city, setCity] = useState(me.city);
  const [funFact, setFunFact] = useState(me.funFact);
  const [saving, setSaving] = useState(false);
  const [about, setAbout] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [draftSource, setDraftSource] = useState<"ai" | "quick" | null>(null);

  const score = Math.min(100, Math.round((Math.min(w.likes.length, 5) / 5) * 40 + (Math.min(w.items.length, 3) / 3) * 30 + (w.dontBuy.length ? 15 : 0) + (w.sizes ? 10 : 0) + (w.notes ? 5 : 0)));
  const set = <K extends keyof Wishlist>(k: K, v: Wishlist[K]) => setW((x) => ({ ...x, [k]: v }));

  async function save() {
    setSaving(true);
    try {
      await api(`/api/events/${code}/wishlist`, {
        method: "PUT",
        body: { wishlist: { ...w, items: w.items.filter((i) => i.title.trim()) }, profile: { avatar, team, city, funFact } },
      });
      toast(`Wishlist saved! Your ${theme.santa} thanks you 🎁`);
      if (score >= 60) celebrate(theme.confetti);
      onSaved();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setSaving(false);
    }
  }

  async function draft() {
    setDrafting(true);
    try {
      const r = await api<AIRes<{ likes: string[]; items: Array<{ title: string; note: string }>; dontBuy: string[] }>>(`/api/events/${code}/ai`, { body: { task: "wishlist", about } });
      setW((x) => ({
        ...x,
        likes: [...new Set([...x.likes, ...r.data.likes])].slice(0, 20),
        items: [...x.items, ...r.data.items.map((i) => ({ title: i.title, note: i.note, link: "" }))].slice(0, 15),
        dontBuy: [...new Set([...x.dontBuy, ...r.data.dontBuy])].slice(0, 15),
      }));
      setDraftSource(r.source);
      toast("Draft added. Tweak anything you like ✨");
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setDrafting(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">Your wishlist</h2>
              <p className="text-sm text-muted">Only your {theme.santa} sees this. Be honest, be specific.</p>
            </div>
            <div className="w-40">
              <div className="mb-1 flex justify-between text-xs text-muted">
                <span>Gift-readiness</span>
                <span>{score}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-surface-strong">
                <div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${score}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <Field label="Things I love" hint="Press Enter after each one: chai, sci-fi, cricket, plants…">
              <TagInput values={w.likes} onChange={(v) => set("likes", v)} placeholder="e.g. filter coffee" />
            </Field>

            <div>
              <span className="mb-1.5 block text-sm font-medium">Specific wishes</span>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {w.items.map((it, i) => (
                    <motion.div key={i} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="grid gap-2 rounded-2xl bg-surface p-2 sm:grid-cols-[1.3fr_1fr_auto]">
                      <Input value={it.title} onChange={(e) => set("items", w.items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="What?" />
                      <Input value={it.link} onChange={(e) => set("items", w.items.map((x, j) => (j === i ? { ...x, link: e.target.value } : x)))} placeholder="Link (optional)" />
                      <button onClick={() => set("items", w.items.filter((_, j) => j !== i))} className="rounded-xl px-3 text-muted hover:bg-surface-strong hover:text-ink" aria-label="Remove wish">
                        ✕
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {w.items.length < 15 && (
                  <button onClick={() => set("items", [...w.items, { title: "", link: "", note: "" }])} className="w-full rounded-2xl border-2 border-dashed border-line py-3 text-sm text-muted transition hover:border-accent hover:text-ink">
                    + Add a wish
                  </button>
                )}
              </div>
            </div>

            <Field label="🚫 Please don't buy me…" hint={`Your ${theme.santa} (and the AI) will steer clear.`}>
              <TagInput values={w.dontBuy} onChange={(v) => set("dontBuy", v)} placeholder="e.g. mugs, candles" tone="warn" />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sizes">
                <Input value={w.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="T-shirt M, shoe 8 (UK)" maxLength={120} />
              </Field>
              <Field label="Allergies / dietary">
                <Input value={w.allergies} onChange={(e) => set("allergies", e.target.value)} placeholder="Nut allergy, vegetarian…" maxLength={120} />
              </Field>
            </div>
            <Field label="Anything else?">
              <Textarea value={w.notes} onChange={(e) => set("notes", e.target.value)} placeholder="I'm trying to drink more water and read before bed…" maxLength={400} />
            </Field>
          </div>
        </Card>

        <Card>
          <h3 className="font-display text-xl font-bold">About you <span className="text-sm font-normal text-muted">(public to the group)</span></h3>
          <div className="mt-4">
            <span className="mb-1.5 block text-sm font-medium">Avatar</span>
            <div className="flex flex-wrap gap-1.5">
              {AVATARS.map((a) => (
                <button key={a} onClick={() => setAvatar(a)} className={cx("grid size-11 place-items-center rounded-2xl text-2xl transition", a === avatar ? "scale-110 bg-primary" : "bg-surface hover:bg-surface-strong")}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Team" hint={locked ? "Locked after the draw" : "Used to avoid pairing teammates"}>
              <Input value={team} onChange={(e) => setTeam(e.target.value)} disabled={locked} placeholder="Design" />
            </Field>
            <Field label="City">
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Bengaluru" />
            </Field>
          </div>
          <Field label="Fun fact about you" hint={`Your ${theme.santa} may use it for hints. Detectives may use it to find you 🕵️`} className="mt-4">
            <Input value={funFact} onChange={(e) => setFunFact(e.target.value)} placeholder="I once ate 14 pani puris in one go" maxLength={160} />
          </Field>
        </Card>

        <div className="sticky bottom-4 z-20 flex justify-end">
          <Button onClick={save} loading={saving} size="lg" className="shadow-2xl">
            Save wishlist
          </Button>
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <Card strong>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">✨ Stuck? Let AI draft it</h3>
            {draftSource && <SourceBadge source={draftSource} />}
          </div>
          <p className="mt-1 text-sm text-muted">Describe yourself in a sentence and we&apos;ll suggest likes, wishes and no-gos.</p>
          <Textarea value={about} onChange={(e) => setAbout(e.target.value)} className="mt-3" placeholder="I'm a chai addict who reads thrillers, does yoga badly and is trying to keep a plant alive." maxLength={500} />
          <Button onClick={draft} loading={drafting} disabled={about.trim().length < 3} variant="soft" className="mt-3 w-full">
            Draft my wishlist
          </Button>
        </Card>
        <Card>
          <h3 className="font-semibold">💡 Wishlist tips</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            <li>• 5+ likes gives your {theme.santa} (and the AI) a lot more to work with.</li>
            <li>• Add a size even if you don&apos;t want clothes. It helps with socks and caps.</li>
            <li>• The &ldquo;don&apos;t buy&rdquo; list is magic: no more mug mountains.</li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
