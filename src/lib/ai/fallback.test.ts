import { describe, expect, it } from "vitest";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as S from "./schemas";
import { detectiveFallback, disguiseFallback, eventCopyFallback, giftIdeasFallback, hintFallback, wishlistFallback } from "./fallback";
import { EMPTY_WISHLIST } from "../types";

describe("AI schemas", () => {
  it("convert to Claude structured-output formats", () => {
    for (const schema of [S.GiftIdeas, S.Hint, S.Detective, S.Disguise, S.WishlistDraft, S.EventCopy]) {
      expect(() => betaZodOutputFormat(schema)).not.toThrow();
    }
  });
});

describe("offline fallbacks", () => {
  it("gift ideas stay in budget and respect the don't-buy list", () => {
    const r = giftIdeasFallback({
      occasion: "diwali",
      budget: 800,
      currency: "INR",
      mode: "in_person",
      wishlist: { ...EMPTY_WISHLIST, likes: ["coffee", "books"], dontBuy: ["coffee sampler", "mithai"] },
    });
    expect(r.ideas.length).toBeGreaterThanOrEqual(3);
    for (const i of r.ideas) {
      expect(i.price).toBeLessThanOrEqual(800);
      expect(i.title.toLowerCase()).not.toContain("coffee sampler");
      expect(i.title.toLowerCase()).not.toContain("mithai");
    }
    expect(S.GiftIdeas.safeParse(r).success).toBe(true);
  });

  it("remote mode suggests digital gifts first", () => {
    const r = giftIdeasFallback({ occasion: "santa", budget: 1000, currency: "INR", mode: "remote", wishlist: EMPTY_WISHLIST });
    expect(r.ideas.some((i) => i.category === "Digital gift")).toBe(true);
  });

  it("hints never contain the santa's name", () => {
    for (const boldness of ["subtle", "medium", "bold"] as const)
      for (let seed = 0; seed < 20; seed++) {
        const { hint } = hintFallback({ santa: { name: "Rahul Mehta", team: "Engineering", city: "Pune", funFact: "I cycle to work", likes: ["cricket"] }, boldness, previous: [], seed });
        expect(hint.toLowerCase()).not.toContain("rahul");
        expect(hint.toLowerCase()).not.toContain("mehta");
      }
  });

  it("detective ranks the candidate matching the clues first", () => {
    const r = detectiveFallback({
      hints: ["You'll find me in Engineering.", "My first name has 5 letters."],
      candidates: [
        { name: "Ananya Rao", team: "Design", city: "Bengaluru", funFact: "" },
        { name: "Rahul Mehta", team: "Engineering", city: "Pune", funFact: "" },
        { name: "Vikram Iyer", team: "Engineering", city: "Chennai", funFact: "" },
      ],
    });
    expect(r.suspects[0].name).toBe("Rahul Mehta");
  });

  it("disguise normalises texting quirks", () => {
    const { rewritten } = disguiseFallback({ message: "omg u r gonna LOVE it hahaha!!! 😂😂", occasion: "santa" });
    expect(rewritten).toMatch(/^Wow, you are going to love it!/);
    expect(rewritten).not.toMatch(/haha|😂|!!/);
  });

  it("wishlist draft extracts short interest tags", () => {
    const r = wishlistFallback({ about: "I love photography, travel and filter coffee" });
    expect(r.likes).toEqual(expect.arrayContaining(["photography", "travel", "filter coffee"]));
    expect(r.likes.every((l) => l.length <= 28)).toBe(true);
  });

  it("event copy includes the link placeholder", () => {
    expect(eventCopyFallback({ occasion: "eid", name: "Eid Exchange", company: "Acme", budget: 500, currency: "INR" }).inviteMessage).toContain("{link}");
  });
});
