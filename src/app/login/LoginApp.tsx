"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { ThemeShell } from "@/components/ThemeShell";
import { Button, Card, Field, Input, cx } from "@/components/ui";
import { api } from "@/lib/client";

/** Only allow same-site paths as a post-login destination. */
function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
}

export function LoginApp() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", {
        body: mode === "signup" ? { name, email, password } : { email, password },
      });
      window.location.assign(next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const tabs = [
    { id: "signin" as const, label: "Sign in" },
    { id: "signup" as const, label: "Create account" },
  ];

  return (
    <ThemeShell occasion="anyday" density={0.5}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
      </header>
      <main className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-20 pt-6 lg:grid-cols-2">
        <div className="hidden lg:block">
          <h1 className="font-display text-5xl font-extrabold leading-tight">
            Your exchanges, <span className="text-gradient">all in one place.</span>
          </h1>
          <ul className="mt-6 space-y-3 text-lg text-muted">
            <li>🗂️ Every event you organise, on one dashboard</li>
            <li>🔒 Only you can manage your events</li>
            <li>💻 Pick up on any device, no special links to keep</li>
            <li>🙋 Participants still join with just the invite link</li>
          </ul>
        </div>

        <Card strong className="mx-auto w-full max-w-md">
          <div className="relative mb-6 grid grid-cols-2 rounded-2xl bg-surface p-1" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={mode === t.id}
                onClick={() => (setMode(t.id), setError(""))}
                className={cx("relative h-10 rounded-xl text-sm font-semibold transition", mode === t.id ? "text-primary-ink" : "text-muted hover:text-ink")}
              >
                {mode === t.id && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>

          <h2 className="font-display text-2xl font-extrabold">{mode === "signup" ? "Become an organizer" : "Welcome back"}</h2>
          <p className="mt-1 text-sm text-muted">
            {mode === "signup" ? "An account lets you create events and manage them from any device." : "Sign in to create and manage your exchanges."}
          </p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <Field label="Your name">
                    <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required={mode === "signup"} maxLength={60} placeholder="Priya Sharma" />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
            <Field label="Work email">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="you@company.com" />
            </Field>
            <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={mode === "signup" ? 8 : 1}
              />
            </Field>
            {error && <p className="rounded-2xl bg-red-500/15 px-4 py-3 text-sm text-red-200" role="alert">{error}</p>}
            <Button type="submit" loading={busy} className="w-full" size="lg">
              {mode === "signup" ? "Create account →" : "Sign in →"}
            </Button>
          </form>
          <p className="mt-5 text-center text-xs text-muted">Joining an exchange? You don&apos;t need an account. Just open the invite link.</p>
        </Card>
      </main>
    </ThemeShell>
  );
}
