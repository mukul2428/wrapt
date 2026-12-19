import type { Occasion } from "@/lib/themes";

/**
 * Hand-drawn icon for each occasion, used instead of emoji so every platform shows the
 * same artwork. `animated` adds a little life (flame flicker, twinkle) for hero spots.
 */
export function OccasionIcon({
  occasion,
  size = 24,
  animated = false,
  className = "",
  tint,
}: {
  occasion: Occasion | string;
  size?: number;
  animated?: boolean;
  className?: string;
  /** Explicit colours where CSS variables aren't available (e.g. link-preview images). */
  tint?: { primary: string; accent: string };
}) {
  const a = (cls: string) => (animated ? cls : undefined);
  const common = { width: size, height: size, viewBox: "0 0 48 48", className: `inline-block shrink-0 overflow-visible ${className}`, "aria-hidden": true } as const;
  switch (occasion) {
    case "santa":
      return (
        <svg {...common}>
          <path d="M9 33 Q10 12 26 9 Q39 7 43 22 Q37 16 32 19 Q35 26 35 33Z" fill="#e11d2e" />
          <path d="M14 30 Q15 17 25 14" stroke="#ffffff" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="6" y="31" width="32" height="10" rx="5" fill="#ffffff" />
          <circle cx="43" cy="24" r="5.5" fill="#ffffff" className={a("fx-twinkle")} />
        </svg>
      );
    case "diwali":
      return (
        <svg {...common}>
          <circle cx="24" cy="17" r="11" fill="#ffd56b" opacity=".35" className={a("fx-glow")} />
          <g className={a("fx-flame")}>
            <path d="M24 5 C29 12 30 17 24 22 C18 17 19 12 24 5Z" fill="#ff8a1f" />
            <path d="M24 11 C26.5 14 27 17 24 20 C21 17 21.5 14 24 11Z" fill="#fff3b0" />
          </g>
          <path d="M4 25 Q24 50 44 25 Q34 30 24 30 Q14 30 4 25Z" fill="#c2410c" />
          <ellipse cx="24" cy="25.5" rx="20" ry="4.2" fill="#9a3412" />
          <ellipse cx="24" cy="25.5" rx="14" ry="2.4" fill="#fbbf24" />
          <path d="M12 32 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0" stroke="#fde68a" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case "newyear":
      return (
        <svg {...common}>
          {/* two glasses clinking with a starburst above */}
          <g transform="rotate(-14 16 30)">
            <path d="M10 14 H22 Q22 30 16 32 Q10 30 10 14Z" fill="#fde68a" stroke="#fff" strokeWidth="1.2" />
            <path d="M11 20 H21 Q20.5 29 16 30.5 Q11.5 29 11 20Z" fill="#f5b91f" />
            <path d="M16 32 V42 M11 43 H21" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="rotate(14 32 30)">
            <path d="M26 14 H38 Q38 30 32 32 Q26 30 26 14Z" fill="#fde68a" stroke="#fff" strokeWidth="1.2" />
            <path d="M27 20 H37 Q36.5 29 32 30.5 Q27.5 29 27 20Z" fill="#f5b91f" />
            <path d="M32 32 V42 M27 43 H37" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className={a("fx-twinkle")}>
            <path d="M24 1 l1.8 4.6 4.6 1.8 -4.6 1.8 -1.8 4.6 -1.8 -4.6 -4.6 -1.8 4.6 -1.8z" fill="#ffffff" />
            <circle cx="14" cy="6" r="1.8" fill="#f472b6" />
            <circle cx="35" cy="5" r="1.8" fill="#60a5fa" />
            <circle cx="40" cy="12" r="1.3" fill="#34d399" />
            <circle cx="8" cy="12" r="1.3" fill="#a78bfa" />
          </g>
        </svg>
      );
    case "holi":
      return (
        <svg {...common}>
          <g opacity=".95">
            <circle cx="17" cy="19" r="11" fill="#ff2d95" />
            <circle cx="9" cy="10" r="3" fill="#ff2d95" />
            <circle cx="31" cy="17" r="9" fill="#ffd400" />
            <circle cx="40" cy="9" r="2.6" fill="#ffd400" />
            <circle cx="25" cy="31" r="11" fill="#3b82f6" />
            <circle cx="12" cy="37" r="3.2" fill="#3b82f6" />
            <circle cx="37" cy="33" r="5" fill="#22c55e" />
            <circle cx="43" cy="40" r="2.2" fill="#22c55e" />
          </g>
          <circle cx="22" cy="23" r="3" fill="#ffffff" opacity=".5" className={a("fx-twinkle")} />
        </svg>
      );
    case "eid":
      return (
        <svg {...common}>
          <mask id="oi-eid">
            <rect width="48" height="48" fill="#fff" />
            <circle cx="30" cy="18" r="15" fill="#000" />
          </mask>
          <circle cx="22" cy="24" r="18" fill="#fde68a" mask="url(#oi-eid)" />
          <path d="M37 26 l2 4.6 5 .6 -3.8 3.3 1.1 4.9 -4.3 -2.6 -4.3 2.6 1.1 -4.9 -3.8 -3.3 5 -.6z" fill="#fde68a" className={a("fx-twinkle")} />
        </svg>
      );
    case "birthday":
      return (
        <svg {...common}>
          <rect x="22.5" y="6" width="3" height="10" rx="1" fill="#60a5fa" />
          <path d="M24 -1 C27 3 27 6 24 8 C21 6 21 3 24 -1Z" fill="#ff8a1f" className={a("fx-flame")} />
          <rect x="11" y="16" width="26" height="12" rx="3" fill="#f472b6" />
          <path d="M11 19 q4.3 5 8.6 0 q4.3 5 8.6 0 q4.3 5 8.6 0 V18 Q37 16 35 16 H13 Q11 16 11 18Z" fill="#ffffff" />
          <rect x="6" y="28" width="36" height="14" rx="3.5" fill="#fbcfe8" />
          <path d="M6 31 q5 5 10 0 q5 5 10 0 q5 5 10 0 q3 3 6 0 V30 Q42 28 39 28 H9 Q6 28 6 30Z" fill="#ffffff" />
          <ellipse cx="24" cy="43" rx="22" ry="3" fill="#f5c451" />
        </svg>
      );
    case "farewell":
      return (
        <svg {...common}>
          <path d="M4 40 Q14 34 18 28" stroke="#99f6e4" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" fill="none" />
          <g className={a("fx-bob")}>
            <path d="M44 6 L8 22 L22 26 Z" fill="#ffffff" />
            <path d="M44 6 L22 26 L26 40 Z" fill="#ccfbf1" />
            <path d="M22 26 L26 40 L29 30Z" fill="#5eead4" />
          </g>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="7" y="20" width="34" height="23" rx="4" fill={tint?.primary ?? "var(--t-primary, #a78bfa)"} />
          <rect x="5" y="14" width="38" height="9" rx="3" fill={tint?.accent ?? "var(--t-accent, #f472b6)"} />
          <rect x="21" y="14" width="6" height="29" fill="#ffffff" />
          <path d="M24 14 C18 4 9 7 13 12 C15 14.5 20 14.5 24 14Z M24 14 C30 4 39 7 35 12 C33 14.5 28 14.5 24 14Z" fill="#ffffff" className={a("fx-twinkle")} />
        </svg>
      );
  }
}
