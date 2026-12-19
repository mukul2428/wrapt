"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

function parts(target: string) {
  const ms = Math.max(0, new Date(target + "T10:00:00").getTime() - Date.now());
  return {
    d: Math.floor(ms / 86_400_000),
    h: Math.floor((ms / 3_600_000) % 24),
    m: Math.floor((ms / 60_000) % 60),
    s: Math.floor((ms / 1000) % 60),
  };
}

export function Countdown({ to, label }: { to: string; label: string }) {
  const [p, setP] = useState<ReturnType<typeof parts> | null>(() => parts(to));
  useEffect(() => {
    const id = setInterval(() => setP(parts(to)), 1000);
    return () => clearInterval(id);
  }, [to]);

  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
      <div className="flex gap-2">
        {(["d", "h", "m", "s"] as const).map((k) => (
          <div key={k} className="min-w-14 rounded-2xl bg-surface-strong px-2 py-2 text-center">
            <motion.div key={p?.[k]} initial={{ y: -6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="font-display text-2xl font-extrabold tabular-nums">
              {p ? String(p[k]).padStart(2, "0") : "--"}
            </motion.div>
            <div className="text-[10px] uppercase tracking-wider text-muted">{{ d: "days", h: "hrs", m: "min", s: "sec" }[k]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
