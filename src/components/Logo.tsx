import Link from "next/link";

/**
 * The wrapt mark: a gift whose lid has just popped open, with sparkles escaping.
 * It takes the occasion's colours, and on hover the lid lifts higher and the sparkles burst.
 */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-[30%] shadow-[0_10px_28px_-8px_var(--t-primary)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
      style={{ width: size, height: size, background: "linear-gradient(140deg, var(--t-primary), var(--t-accent))" }}
    >
      <svg viewBox="0 0 48 48" width={size * 0.8} height={size * 0.8} aria-hidden className="overflow-visible">
        {/* sparkles */}
        <g className="origin-[24px_20px] transition-transform duration-300 group-hover:scale-125" fill="#fff">
          <path d="M24 2 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" className="fx-twinkle" />
          <circle cx="13" cy="9" r="1.6" className="fx-twinkle" style={{ animationDelay: ".6s" }} />
          <circle cx="36" cy="8" r="1.3" className="fx-twinkle" style={{ animationDelay: "1.1s" }} />
        </g>
        {/* box */}
        <rect x="9" y="25" width="30" height="19" rx="3.5" fill="#fff" />
        <rect x="21.5" y="25" width="5" height="19" fill="var(--t-primary)" opacity=".85" />
        {/* lid, popped open */}
        <g className="origin-[8px_22px] -rotate-[14deg] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[24deg]">
          <rect x="6" y="17" width="36" height="8" rx="3" fill="#fff" />
          <rect x="21.5" y="17" width="5" height="8" fill="var(--t-primary)" opacity=".85" />
          <path d="M24 17 C18 8 10 11 14 15.5 C16 17.5 21 17.5 24 17Z M24 17 C30 8 38 11 34 15.5 C32 17.5 27 17.5 24 17Z" fill="#fff" />
        </g>
      </svg>
    </span>
  );
}

export function Logo({ brandName, brandLogo, href = "/" }: { brandName?: string; brandLogo?: string; href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label={brandName ? `${brandName} × Wrapt` : "Wrapt home"}>
      {brandLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brandLogo} alt={brandName || "Company logo"} className="h-10 max-w-32 rounded-lg object-contain" />
      ) : (
        <LogoMark />
      )}
      {brandName ? (
        <span className="font-display text-2xl font-extrabold tracking-tight">
          {brandName} <span className="text-lg font-semibold text-muted">× Wrapt</span>
        </span>
      ) : (
        <Wordmark />
      )}
    </Link>
  );
}

/** "Wrapt" with a ribbon swoosh underneath and a twinkling sparkle on the t. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-block pb-1.5 font-display text-[30px] font-extrabold leading-none tracking-[-0.04em] ${className}`}>
      <span className="text-gradient">Wrapt</span>
      <span className="fx-twinkle absolute -right-3 -top-1 text-sm text-primary" aria-hidden>
        ✦
      </span>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-0.5 h-2 w-full" aria-hidden>
        <path
          d="M2 6 Q25 1 50 5 T98 3"
          stroke="var(--t-primary)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </span>
  );
}
