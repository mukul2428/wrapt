import type { NextRequest } from "next/server";
import { z } from "zod";
import * as ai from "@/lib/ai";
import { body, fail, requireMe, route } from "@/lib/http";
import { findSanta, getParticipant, listHints, listParticipants, parseWishlist } from "@/lib/repo";

const Input = z.discriminatedUnion("task", [
  z.object({ task: z.literal("ideas") }),
  z.object({ task: z.literal("hint"), boldness: z.enum(["subtle", "medium", "bold"]).default("subtle") }),
  z.object({ task: z.literal("detective") }),
  z.object({ task: z.literal("disguise"), message: z.string().trim().min(1).max(1000) }),
  z.object({ task: z.literal("wishlist"), about: z.string().trim().min(3).max(500) }),
]);

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/ai">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  const input = await body(req, Input);
  const occasion = event.occasion;

  switch (input.task) {
    case "ideas": {
      const giftee = (me.giftee_id && await getParticipant(me.giftee_id)) || fail(409, "You don't have a giftee yet.");
      return Response.json(
        await ai.giftIdeas({
          occasion,
          budget: event.budget,
          currency: event.currency,
          mode: event.mode,
          wishlist: parseWishlist(giftee.wishlist),
          city: giftee.city,
        }),
      );
    }
    case "hint": {
      if (!me.giftee_id) fail(409, "You don't have a giftee yet.");
      const w = parseWishlist(me.wishlist);
      return Response.json(
        await ai.hint({
          occasion,
          boldness: input.boldness,
          santa: { name: me.name, team: me.team, city: me.city, funFact: me.fun_fact, likes: w.likes },
          previous: (await listHints(event.id, me.id)).map((h) => h.body),
        }),
      );
    }
    case "detective": {
      const santa = await findSanta(event.id, me.id) ?? fail(409, "No Santa assigned yet.");
      const hints = (await listHints(event.id, santa.id)).map((h) => h.body);
      // Only public profile fields; never anything that encodes the answer.
      const candidates = (await listParticipants(event.id))
        .filter((p) => p.id !== me.id)
        .map((p) => ({ name: p.name, team: p.team, city: p.city, funFact: p.fun_fact }));
      const res = await ai.detective({ occasion, hints, candidates });
      const byName = new Map((await listParticipants(event.id)).map((p) => [p.name, p.id]));
      return Response.json({
        ...res,
        data: { ...res.data, suspects: res.data.suspects.map((s) => ({ ...s, id: byName.get(s.name) ?? null })) },
      });
    }
    case "disguise":
      return Response.json(await ai.disguise({ message: input.message, occasion }));
    case "wishlist":
      return Response.json(await ai.wishlistDraft({ about: input.about, occasion }));
  }
});
