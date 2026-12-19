import "server-only";
import { askClaude } from "./claude";
import * as F from "./fallback";
import * as S from "./schemas";
import { formatMoney, getTheme } from "../themes";
import type { Wishlist } from "../types";

export type Source = "ai" | "quick";
export interface AIResult<T> {
  data: T;
  source: Source;
}

async function withFallback<T>(ai: Promise<T | null>, fallback: () => T, validate?: (t: T) => boolean): Promise<AIResult<T>> {
  const r = await ai;
  if (r && (!validate || validate(r))) return { data: r, source: "ai" };
  return { data: fallback(), source: "quick" };
}

export function giftIdeas(a: { occasion: string; budget: number; currency: string; mode: string; wishlist: Wishlist; city: string }) {
  const theme = getTheme(a.occasion);
  return withFallback(
    askClaude({
      schema: S.GiftIdeas,
      effort: "medium",
      task: `Suggest 4-6 thoughtful, specific gifts for a ${theme.label} office gift exchange.
Budget: ${formatMoney(a.budget, a.currency)} (every price must be <= budget; vary price points).
Mode: ${a.mode}${a.mode === "remote" ? " (recipient is remote: prefer digital gifts, e-vouchers, or items that ship easily to their city)" : ""}.
Ground every idea in the wishlist. NEVER suggest anything matching the "dontBuy" list, and respect allergies.
Avoid generic filler (plain mugs, random candles) unless they asked for it. Use generic store types, not brand names.`,
      input: { recipientCity: a.city, wishlist: a.wishlist },
    }),
    () => F.giftIdeasFallback(a),
    (r) => r.ideas.length > 0,
  ).then((res) => {
    res.data.ideas = res.data.ideas.map((i) => ({ ...i, price: Math.min(i.price, a.budget || i.price) }));
    return res;
  });
}

export async function hint(a: {
  occasion: string;
  santa: { name: string; team: string; city: string; funFact: string; likes: string[] };
  boldness: "subtle" | "medium" | "bold";
  previous: string[];
}) {
  const banned = a.santa.name.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const res = await withFallback(
    askClaude({
      schema: S.Hint,
      task: `Write ONE new riddle-style clue that the hidden ${getTheme(a.occasion).santa} can send to their giftee about THEMSELVES.
Boldness "${a.boldness}": subtle = vague and playful; medium = a real but indirect clue (letter counts, city initial, hobby); bold = strong clue (team, first initial).
Never write the name or any part of it. Don't repeat previous hints. Max 30 words, first person, fun.`,
      input: a,
    }),
    () => F.hintFallback({ ...a, seed: F.seedOf(a.santa.name + a.previous.length) }),
    (r) => !banned.some((w) => new RegExp(`\\b${w.replace(/[^a-z0-9]/g, "")}\\b`, "i").test(r.hint)),
  );
  return res;
}

export function detective(a: { occasion: string; hints: string[]; candidates: Array<{ name: string; team: string; city: string; funFact: string }> }) {
  return withFallback(
    askClaude({
      schema: S.Detective,
      task: `Play a dramatic but friendly detective. From the hints a hidden ${getTheme(a.occasion).santa} sent, rank the 3 most likely candidates.
Only use the given hints and public profiles; it's a game, so keep it light. Confidence values should sum to about 100.
Suspect names must exactly match candidate names.`,
      input: a,
    }),
    () => F.detectiveFallback(a),
    (r) => r.suspects.every((s) => a.candidates.some((c) => c.name === s.name)),
  );
}

export function disguise(a: { message: string; occasion: string }) {
  return withFallback(
    askClaude({
      schema: S.Disguise,
      task: `Rewrite the chat message so the sender's personal writing style can't identify them: neutral, clear, friendly; normalise slang,
emoji habits, punctuation quirks and capitalisation; remove names, team names or other self-identifying details. Keep the meaning and any question.
Optionally add a tiny ${getTheme(a.occasion).santa}-themed flourish.`,
      input: { message: a.message },
    }),
    () => F.disguiseFallback(a),
  );
}

export function wishlistDraft(a: { about: string; occasion: string }) {
  return withFallback(
    askClaude({
      schema: S.WishlistDraft,
      task: `Turn this person's short self-description into a starter wishlist for a ${getTheme(a.occasion).label} office gift exchange. Keep items affordable and concrete.`,
      input: a,
    }),
    () => F.wishlistFallback(a),
  );
}

export function eventCopy(a: { occasion: string; name: string; company: string; budget: number; currency: string; date: string }) {
  return withFallback(
    askClaude({
      schema: S.EventCopy,
      task: `Write a catchy tagline and a short invite message (for Slack/email/WhatsApp) for this ${getTheme(a.occasion).label} gift exchange. Mention the budget and date naturally. The giver is called "${getTheme(a.occasion).santa}". Include {link} exactly once.`,
      input: a,
    }),
    () => F.eventCopyFallback(a),
    (r) => r.inviteMessage.includes("{link}"),
  );
}
