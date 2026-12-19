import { z } from "zod";

export const GiftIdeas = z.object({
  ideas: z
    .array(
      z.object({
        title: z.string().describe("Specific gift, e.g. 'Hand-painted ceramic pour-over set'"),
        why: z.string().describe("One sentence tying it to the person's wishlist"),
        price: z.number().describe("Estimated price in the event currency, within budget"),
        category: z.string().describe("Short category label like 'Coffee', 'Books', 'Experience'"),
        where: z.string().describe("Generic place to find it: 'local bakery', 'online marketplace', etc. No brand promotion."),
        personalTouch: z.string().describe("A small way to personalise it"),
      }),
    )
    .describe("4 to 6 ideas"),
  wrapTip: z.string().describe("A fun wrapping or presentation tip matching the occasion"),
});
export type GiftIdeas = z.infer<typeof GiftIdeas>;

export const Hint = z.object({
  hint: z.string().describe("One riddle-style clue, max 30 words, that never states the name"),
});
export type Hint = z.infer<typeof Hint>;

export const Detective = z.object({
  suspects: z
    .array(
      z.object({
        name: z.string(),
        confidence: z.number().describe("0 to 100"),
        reasoning: z.string().describe("One playful sentence linking clues to this person"),
      }),
    )
    .describe("Top 3 suspects, most likely first"),
  verdict: z.string().describe("A one-line dramatic detective verdict"),
});
export type Detective = z.infer<typeof Detective>;

export const Disguise = z.object({
  rewritten: z.string().describe("The message rewritten in a neutral voice, same meaning"),
});
export type Disguise = z.infer<typeof Disguise>;

export const WishlistDraft = z.object({
  likes: z.array(z.string()).describe("5 to 8 short interest tags"),
  items: z
    .array(z.object({ title: z.string(), note: z.string() }))
    .describe("3 to 5 concrete gift wishes"),
  dontBuy: z.array(z.string()).describe("2 to 4 things to avoid"),
});
export type WishlistDraft = z.infer<typeof WishlistDraft>;

export const EventCopy = z.object({
  tagline: z.string().describe("Catchy tagline under 12 words"),
  inviteMessage: z.string().describe("Warm, fun invite message under 70 words; include the placeholder {link}"),
});
export type EventCopy = z.infer<typeof EventCopy>;
