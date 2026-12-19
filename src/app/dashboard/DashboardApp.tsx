"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AccountNav, useSessionUser } from "@/components/AccountNav";
import { Logo } from "@/components/Logo";
import { ThemeShell } from "@/components/ThemeShell";
import { ButtonLink, Card, Empty, Spinner, cx, warmProps } from "@/components/ui";
import { daysUntil, prettyDate, useApi } from "@/lib/client";
import { getTheme, formatMoney } from "@/lib/themes";
import { OccasionIcon } from "@/components/OccasionIcon";

interface OwnedEvent {
  code: string;
  name: string;
  occasion: string;
  status: "open" | "drawn" | "revealed";
  budget: number;
  currency: string;
  exchangeDate: string;
  joinDeadline: string;
  createdAt: string;
  participants: number;
  wishlists: number;
}

const STATUS = {
  open: { label: "Inviting", cls: "bg-sky-400/20 text-sky-100" },
  drawn: { label: "Names drawn", cls: "bg-amber-400/20 text-amber-100" },
  revealed: { label: "Revealed", cls: "bg-emerald-400/20 text-emerald-100" },
} as const;

export function DashboardApp() {
  const router = useRouter();
  const { user, loading } = useSessionUser();
  const { data } = useApi<{ events: OwnedEvent[] }>(user ? "/api/my/events" : null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/dashboard");
  }, [loading, user, router]);

  return (
    <ThemeShell occasion="anyday" density={0.4}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <AccountNav />
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold">{user ? `Hi ${user.name.split(" ")[0]} 👋` : "My events"}</h1>
            <p className="mt-1 text-muted">Every exchange you organise. Only you can see and manage these.</p>
          </div>
          <ButtonLink href="/create" size="lg">✨ New event</ButtonLink>
        </div>

        {!data ? (
          <div className="mt-16 flex items-center justify-center gap-3 text-muted">
            <Spinner /> Loading your events…
          </div>
        ) : data.events.length === 0 ? (
          <Card className="mt-10">
            <Empty emoji="🎁" title="No events yet">
              Create your first exchange. It takes about a minute.
            </Empty>
            <div className="text-center">
              <ButtonLink href="/create">Create an event →</ButtonLink>
            </div>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.events.map((e, i) => {
              const t = getTheme(e.occasion);
              const days = daysUntil(e.exchangeDate);
              return (
                <motion.div key={e.code} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link
                    href={`/e/${e.code}/admin`}
                    {...warmProps(`/e/${e.code}/admin`)}
                    className="group block h-full overflow-hidden rounded-3xl ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-white/30"
                    style={{ background: `linear-gradient(140deg, ${t.colors.bg1}, ${t.colors.bg2})`, color: t.colors.ink }}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-block transition group-hover:scale-110 group-hover:rotate-[-6deg]"><OccasionIcon occasion={t.id} size={44} /></span>
                        <span className={cx("rounded-full px-2.5 py-1 text-xs font-semibold", STATUS[e.status].cls)}>{STATUS[e.status].label}</span>
                      </div>
                      <h2 className="mt-3 line-clamp-2 font-display text-xl font-bold">{e.name}</h2>
                      <p className="mt-1 text-sm opacity-75">
                        {t.label} · {formatMoney(e.budget, e.currency)} · {prettyDate(e.exchangeDate)}
                      </p>
                      <div className="mt-4 flex items-center gap-4 text-sm">
                        <span>👥 {e.participants} joined</span>
                        <span>📝 {e.wishlists} wishlists</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="opacity-75">
                          {e.status === "revealed" ? "All done 🎉" : days > 0 ? `${days} days to go` : days === 0 ? "It's today!" : "Date passed"}
                        </span>
                        <span className="font-semibold">Manage →</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </ThemeShell>
  );
}
