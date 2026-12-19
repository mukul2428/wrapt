import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { OccasionIcon } from "@/components/OccasionIcon";
import { OCCASIONS, type Theme } from "./themes";

/**
 * Link-preview cards (WhatsApp, Slack, LinkedIn, iMessage...): 1200x630 PNGs drawn
 * from the occasion's colours, with the app's own fonts and hand-drawn icons.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const font = (f: string) => readFile(join(process.cwd(), "assets/fonts", f));
const fontsP = Promise.all([
  font("bricolage-grotesque-latin-800-normal.woff"),
  font("dm-sans-latin-500-normal.woff"),
  font("dm-sans-latin-700-normal.woff"),
  font("dm-sans-latin-ext-700-normal.woff"), // ₹ and other currency signs
]);

function Mark({ theme, size }: { theme: Theme; size: number }) {
  const { primary, accent } = theme.colors;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(140deg, ${primary}, ${accent})`,
        boxShadow: `0 14px 36px -10px ${primary}`,
      }}
    >
      <svg viewBox="0 0 48 48" width={size * 0.8} height={size * 0.8}>
        <path
          d="M24 2 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"
          fill="#fff"
        />
        <circle cx="13" cy="9" r="1.6" fill="#fff" />
        <circle cx="36" cy="8" r="1.3" fill="#fff" />
        <rect x="9" y="25" width="30" height="19" rx="3.5" fill="#fff" />
        <rect
          x="21.5"
          y="25"
          width="5"
          height="19"
          fill={primary}
          opacity=".85"
        />
        <g transform="rotate(-14 8 22)">
          <rect x="6" y="17" width="36" height="8" rx="3" fill="#fff" />
          <rect
            x="21.5"
            y="17"
            width="5"
            height="8"
            fill={primary}
            opacity=".85"
          />
          <path
            d="M24 17 C18 8 10 11 14 15.5 C16 17.5 21 17.5 24 17Z M24 17 C30 8 38 11 34 15.5 C32 17.5 27 17.5 24 17Z"
            fill="#fff"
          />
        </g>
      </svg>
    </div>
  );
}

function Arrow({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" width={30} height={30}>
      <path
        d="M4 12h15M13 6l6 6-6 6"
        stroke={color}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface OgCard {
  theme: Theme;
  /** Small pill above the title, e.g. "You're invited · Diwali". */
  kicker: string;
  title: string;
  /** One line under the title (budget, date...). */
  detail?: string;
  /** Button-like call to action at the bottom. */
  cta: string;
  /** "Acme × Wrapt" for branded events. */
  brandName?: string | null;
  /** Show the row of every occasion (home page card). */
  allOccasions?: boolean;
}

export async function ogImage(card: OgCard) {
  const [display, body, bodyBold, bodyExt] = await fontsP;
  const { theme } = card;
  const c = theme.colors;
  const titleSize =
    card.title.length > 42 ? 58 : card.title.length > 26 ? 68 : 80;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        position: "relative",
        background: `linear-gradient(135deg, ${c.bg1} 0%, ${c.bg2} 100%)`,
        color: c.ink,
        fontFamily: "DM Sans, DM Sans Ext",
        overflow: "hidden",
      }}
    >
      {/* soft glows (radial gradients: smooth edges, no blur artefacts) */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          right: -260,
          top: -300,
          width: 900,
          height: 900,
          background: `radial-gradient(circle, ${c.primary}55 0%, ${c.primary}00 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          display: "flex",
          left: -300,
          bottom: -420,
          width: 860,
          height: 860,
          background: `radial-gradient(circle, ${c.accent}4d 0%, ${c.accent}00 65%)`,
        }}
      />
      {/* confetti dots */}
      {theme.confetti.slice(0, 6).map((col, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            display: "flex",
            left: [640, 1110, 700, 1040, 590, 1150][i],
            top: [70, 330, 540, 560, 300, 120][i],
            width: [14, 18, 12, 16, 10, 12][i],
            height: [14, 18, 12, 16, 10, 12][i],
            borderRadius: i % 2 ? 4 : 9999,
            background: col,
            opacity: 0.85,
          }}
        />
      ))}

      {/* left column */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 0 56px 64px",
          width: 760,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Mark theme={theme} size={64} />
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "Bricolage",
              fontSize: 44,
            }}
          >
            {card.brandName ? (
              <>
                <span>{card.brandName}</span>
                <span
                  style={{
                    fontFamily: "DM Sans, DM Sans Ext",
                    fontSize: 28,
                    opacity: 0.6,
                    margin: "0 10px",
                  }}
                >
                  ×
                </span>
                <span style={{ fontSize: 34, opacity: 0.8 }}>Wrapt</span>
              </>
            ) : (
              <span>Wrapt</span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 9999,
                background: c.surfaceStrong,
                border: `1.5px solid ${c.border}`,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {card.kicker}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontFamily: "Bricolage",
              fontSize: titleSize,
              lineHeight: 1.04,
              letterSpacing: -1.5,
              maxHeight: titleSize * 1.04 * 3,
              overflow: "hidden",
            }}
          >
            {card.title}
          </div>
          {card.detail && (
            <div
              style={{
                display: "flex",
                marginTop: 20,
                fontSize: 30,
                color: c.muted,
              }}
            >
              {card.detail}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {card.allOccasions && (
            <div style={{ display: "flex", gap: 14 }}>
              {OCCASIONS.map((o) => (
                <div
                  key={o}
                  style={{
                    display: "flex",
                    padding: 8,
                    borderRadius: 16,
                    background: c.surface,
                    border: `1.5px solid ${c.border}`,
                  }}
                >
                  <OccasionIcon occasion={o} size={40} tint={c} />
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "16px 30px",
                borderRadius: 22,
                background: c.primary,
                color: c.primaryInk,
                fontSize: 30,
                fontWeight: 700,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {card.cta}
              <Arrow color={c.primaryInk} />
            </div>
          </div>
        </div>
      </div>

      {/* right: the occasion's artwork */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
          paddingRight: 30,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 360,
            height: 360,
            borderRadius: 9999,
            background: c.surface,
            border: `2px solid ${c.border}`,
            boxShadow: `0 0 120px 10px ${c.primary}55`,
          }}
        >
          <OccasionIcon occasion={theme.id} size={250} tint={c} />
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Bricolage", data: display, weight: 800, style: "normal" },
        { name: "DM Sans", data: body, weight: 500, style: "normal" },
        { name: "DM Sans", data: bodyBold, weight: 700, style: "normal" },
        { name: "DM Sans Ext", data: bodyExt, weight: 700, style: "normal" },
        { name: "DM Sans Ext", data: bodyExt, weight: 500, style: "normal" },
      ],
      headers: {
        "cache-control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
