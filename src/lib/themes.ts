export const OCCASIONS = [
  "santa",
  "diwali",
  "newyear",
  "holi",
  "eid",
  "birthday",
  "farewell",
  "anyday",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export type ParticleKind =
  | "snow"
  | "embers"
  | "fireworks"
  | "powder"
  | "stars"
  | "confetti"
  | "planes"
  | "sparkle";

export interface Theme {
  id: Occasion;
  label: string;
  emoji: string;
  /** What the giver is called in this occasion */
  santa: string;
  /** What the receiver is called */
  giftee: string;
  headline: string;
  blurb: string;
  defaultName: string;
  budgets: number[];
  light: boolean;
  particles: ParticleKind;
  colors: {
    bg1: string;
    bg2: string;
    bg3: string;
    primary: string;
    primaryInk: string;
    accent: string;
    ink: string;
    muted: string;
    surface: string;
    surfaceStrong: string;
    border: string;
  };
  confetti: string[];
}

const dark = {
  ink: "#fff8ef",
  muted: "rgba(255,248,239,0.68)",
  surface: "rgba(255,255,255,0.08)",
  surfaceStrong: "rgba(255,255,255,0.14)",
  border: "rgba(255,255,255,0.16)",
};

const light = {
  ink: "#2a1740",
  muted: "rgba(42,23,64,0.64)",
  surface: "rgba(255,255,255,0.55)",
  surfaceStrong: "rgba(255,255,255,0.78)",
  border: "rgba(42,23,64,0.12)",
};

export const THEMES: Record<Occasion, Theme> = {
  santa: {
    id: "santa",
    label: "Secret Santa",
    emoji: "🎅",
    santa: "Secret Santa",
    giftee: "Giftee",
    headline: "Ho-ho-hold the secret.",
    blurb: "Snowy, sneaky, and spreadsheet-free.",
    defaultName: "Office Secret Santa",
    budgets: [300, 500, 1000, 2000],
    light: false,
    particles: "snow",
    colors: {
      bg1: "#0b3a2c",
      bg2: "#6b0f22",
      bg3: "#15241f",
      primary: "#f5c451",
      primaryInk: "#2b1a00",
      accent: "#ff6b6b",
      ...dark,
    },
    confetti: ["#f5c451", "#e63946", "#2a9d8f", "#ffffff"],
  },
  diwali: {
    id: "diwali",
    label: "Diwali",
    emoji: "🪔",
    santa: "Diwali Genie",
    giftee: "Lucky Star",
    headline: "Light up their Diwali.",
    blurb: "Mithai-level sweetness, zero chits in a bowl.",
    defaultName: "Diwali Gift Exchange",
    budgets: [500, 1000, 1500, 2500],
    light: false,
    particles: "embers",
    colors: {
      bg1: "#1b0b3a",
      bg2: "#5a0f3c",
      bg3: "#2a0a1f",
      primary: "#ff9f1c",
      primaryInk: "#2a1200",
      accent: "#ffd166",
      ...dark,
    },
    confetti: ["#ff9f1c", "#ffd166", "#e63980", "#9b5de5"],
  },
  newyear: {
    id: "newyear",
    label: "New Year",
    emoji: "🥂",
    santa: "Midnight Messenger",
    giftee: "Lucky Recipient",
    headline: "New year, new mystery.",
    blurb: "Countdown to the best surprise of the year.",
    defaultName: "New Year Gift Swap",
    budgets: [500, 1000, 2000, 3000],
    light: false,
    particles: "fireworks",
    colors: {
      bg1: "#0b1026",
      bg2: "#2a1a5e",
      bg3: "#120b2e",
      primary: "#f7e7b4",
      primaryInk: "#1a1433",
      accent: "#8b7bff",
      ...dark,
    },
    confetti: ["#f7e7b4", "#8b7bff", "#46d9ff", "#ff7ac6"],
  },
  holi: {
    id: "holi",
    label: "Holi",
    emoji: "🎨",
    santa: "Rang Ranger",
    giftee: "Rang Receiver",
    headline: "Bura na mano, gift hai!",
    blurb: "A splash of colour, a splash of surprise.",
    defaultName: "Holi Rang Exchange",
    budgets: [300, 500, 800, 1200],
    light: true,
    particles: "powder",
    colors: {
      bg1: "#ffd1e6",
      bg2: "#fff1b8",
      bg3: "#c9f3ff",
      primary: "#e5197a",
      primaryInk: "#ffffff",
      accent: "#00a6c8",
      ...light,
    },
    confetti: ["#e5197a", "#ffb400", "#00a6c8", "#7ac943", "#8e44ad"],
  },
  eid: {
    id: "eid",
    label: "Eid",
    emoji: "🌙",
    santa: "Eidi Angel",
    giftee: "Eidi Receiver",
    headline: "Eidi, with a secret.",
    blurb: "Eidi with a twist: someone's thinking of you.",
    defaultName: "Eid Gift Exchange",
    budgets: [500, 1000, 1500, 2500],
    light: false,
    particles: "stars",
    colors: {
      bg1: "#062e3f",
      bg2: "#0b4f4a",
      bg3: "#04202c",
      primary: "#e9c46a",
      primaryInk: "#1f1600",
      accent: "#2ec4a6",
      ...dark,
    },
    confetti: ["#e9c46a", "#2ec4a6", "#ffffff", "#a8dadc"],
  },
  birthday: {
    id: "birthday",
    label: "Birthday",
    emoji: "🎂",
    santa: "Party Phantom",
    giftee: "Birthday Star",
    headline: "Wish big. Gift secretly.",
    blurb: "Secret birthday buddies for the whole squad.",
    defaultName: "Birthday Buddies",
    budgets: [300, 500, 1000, 1500],
    light: true,
    particles: "confetti",
    colors: {
      bg1: "#ffe3f1",
      bg2: "#e0ecff",
      bg3: "#fff4d6",
      primary: "#ff4f8b",
      primaryInk: "#ffffff",
      accent: "#5b6cff",
      ...light,
    },
    confetti: ["#ff4f8b", "#5b6cff", "#ffc93c", "#2ec4b6"],
  },
  farewell: {
    id: "farewell",
    label: "Farewell",
    emoji: "✈️",
    santa: "Farewell Fairy",
    giftee: "Voyager",
    headline: "Send them off in style.",
    blurb: "Goodbye gifts that say 'we'll miss you'.",
    defaultName: "Farewell Gift Circle",
    budgets: [500, 1000, 2000, 3000],
    light: false,
    particles: "planes",
    colors: {
      bg1: "#ff8a65",
      bg2: "#6a4c93",
      bg3: "#3d2c5e",
      primary: "#ffe08a",
      primaryInk: "#2b1d00",
      accent: "#ffb4a2",
      ...dark,
    },
    confetti: ["#ffe08a", "#ffb4a2", "#cdb4db", "#ffffff"],
  },
  anyday: {
    id: "anyday",
    label: "Any occasion",
    emoji: "🎁",
    santa: "Secret Gifter",
    giftee: "Lucky One",
    headline: "Any day is a gift day.",
    blurb: "Team wins, onboarding, Friday, just because.",
    defaultName: "Team Gift Swap",
    budgets: [300, 500, 1000, 2000],
    light: false,
    particles: "sparkle",
    colors: {
      bg1: "#111827",
      bg2: "#312e81",
      bg3: "#0f172a",
      primary: "#a78bfa",
      primaryInk: "#140b2e",
      accent: "#34d399",
      ...dark,
    },
    confetti: ["#a78bfa", "#34d399", "#f472b6", "#fbbf24"],
  },
};

export function getTheme(o: string | null | undefined): Theme {
  return THEMES[(o as Occasion) ?? "santa"] ?? THEMES.santa;
}

/** CSS custom properties for a theme, optionally overridden by brand color. */
export function themeVars(theme: Theme, brandColor?: string | null): Record<string, string> {
  const c = theme.colors;
  const primary = brandColor && /^#[0-9a-f]{6}$/i.test(brandColor) ? brandColor : c.primary;
  return {
    "--t-bg1": c.bg1,
    "--t-bg2": c.bg2,
    "--t-bg3": c.bg3,
    "--t-primary": primary,
    "--t-primary-ink": brandColor ? readableInk(primary) : c.primaryInk,
    "--t-accent": c.accent,
    "--t-ink": c.ink,
    "--t-muted": c.muted,
    "--t-surface": c.surface,
    "--t-surface-strong": c.surfaceStrong,
    "--t-border": c.border,
  };
}

function readableInk(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#1a1320" : "#ffffff";
}

export const AVATARS = [
  "🦊", "🐼", "🦁", "🐯", "🐨", "🐸", "🐙", "🦄", "🐧", "🦉",
  "🐳", "🦖", "🐝", "🦋", "🌵", "🍩", "🌻", "🚀", "🎸", "🧁",
];

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}
