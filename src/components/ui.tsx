"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import Link from "next/link";
import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { apiForHref, prefetchApi } from "@/lib/client";

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

type Variant = "primary" | "ghost" | "soft" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-ink shadow-[0_10px_30px_-10px_var(--t-primary)] hover:brightness-110 font-semibold",
  ghost: "text-ink hover:bg-surface",
  soft: "glass text-ink hover:bg-surface-strong",
  danger: "bg-red-500/90 text-white hover:bg-red-500",
};

export const Button = forwardRef<
  HTMLButtonElement,
  HTMLMotionProps<"button"> & { variant?: Variant; size?: "sm" | "md" | "lg"; loading?: boolean }
>(function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }, ref) {
  const sizes = { sm: "h-9 px-3.5 text-sm rounded-xl", md: "h-11 px-5 rounded-2xl", lg: "h-14 px-7 text-lg rounded-2xl" };
  return (
    <motion.button
      ref={ref}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      disabled={disabled || loading}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center gap-2 transition disabled:cursor-not-allowed disabled:opacity-50",
        sizes[size],
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      {children as ReactNode}
    </motion.button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: { href: string; variant?: Variant; size?: "sm" | "md" | "lg"; className?: string; children: ReactNode }) {
  const sizes = { sm: "h-9 px-3.5 text-sm rounded-xl", md: "h-11 px-5 rounded-2xl", lg: "h-14 px-7 text-lg rounded-2xl" };
  return (
    <Link
      href={href}
      {...warmProps(href)}
      className={cx("inline-flex items-center justify-center gap-2 transition hover:-translate-y-px", sizes[size], VARIANTS[variant], className)}
    >
      {children}
    </Link>
  );
}

/** Start loading a page's data as soon as the pointer or finger lands on its link. */
export function warmProps(href: string) {
  const warm = () => apiForHref(href).forEach(prefetchApi);
  return { onMouseEnter: warm, onTouchStart: warm, onFocus: warm };
}

export function Spinner() {
  return <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />;
}

export function Card({ className, children, strong, ...rest }: ComponentProps<"div"> & { strong?: boolean }) {
  return (
    <div className={cx(strong ? "glass-strong" : "glass", "rounded-3xl p-5 sm:p-6", className)} {...rest}>
      {children}
    </div>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

const inputCls =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 outline-none transition focus:border-accent focus:bg-surface-strong focus:ring-4 focus:ring-[color-mix(in_srgb,var(--t-accent)_25%,transparent)]";

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cx(inputCls, "h-12", className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cx(inputCls, "min-h-24 resize-y", className)} {...p} />;
});

export function Select({ className, ...p }: ComponentProps<"select">) {
  return <select className={cx(inputCls, "h-12 appearance-none [&>option]:text-black", className)} {...p} />;
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 rounded-2xl p-2 text-left transition hover:bg-surface"
    >
      <span className={cx("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-primary" : "bg-surface-strong")}>
        <motion.span
          layout
          className="absolute top-0.5 size-5 rounded-full bg-white shadow"
          style={{ left: checked ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </span>
      <span>
        <span className="block font-medium">{label}</span>
        {hint ? <span className="block text-sm text-muted">{hint}</span> : null}
      </span>
    </button>
  );
}

export function Chip({ children, onRemove, tone = "default" }: { children: ReactNode; onRemove?: () => void; tone?: "default" | "warn" | "accent" }) {
  const tones = {
    default: "bg-surface-strong",
    warn: "bg-red-500/20 text-ink ring-1 ring-red-400/40",
    accent: "bg-primary/20 ring-1 ring-primary/40",
  };
  return (
    <motion.span
      layout
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.6, opacity: 0 }}
      className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm", tones[tone])}
    >
      {children}
      {onRemove ? (
        <button type="button" onClick={onRemove} className="-mr-1 rounded-full px-1 text-muted hover:text-ink" aria-label="Remove">
          ×
        </button>
      ) : null}
    </motion.span>
  );
}

export function SourceBadge({ source }: { source: "ai" | "quick" }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        source === "ai" ? "bg-primary text-primary-ink" : "bg-surface-strong text-muted",
      )}
      title={source === "ai" ? "Generated by Claude" : "Offline quick picks (AI not configured)"}
    >
      {source === "ai" ? "✨ AI" : "🎲 Quick picks"}
    </span>
  );
}

export function Empty({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, -4, 4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="mb-3 text-6xl"
      >
        {emoji}
      </motion.div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      {children ? <div className="mt-2 max-w-sm text-muted">{children}</div> : null}
    </div>
  );
}

export function Avatar({ emoji, size = "md", ring }: { emoji: string; size?: "sm" | "md" | "lg" | "xl"; ring?: boolean }) {
  const s = { sm: "size-8 text-lg", md: "size-11 text-2xl", lg: "size-16 text-4xl", xl: "size-28 text-7xl" }[size];
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-full bg-surface-strong", s, ring && "ring-2 ring-primary")}>
      {emoji}
    </span>
  );
}
