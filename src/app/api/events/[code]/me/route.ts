import type { NextRequest } from "next/server";
import { requireMe, route } from "@/lib/http";
import {
  findSanta,
  getParticipant,
  listHints,
  listParticipants,
  parseWishlist,
  toPublicPerson,
} from "@/lib/repo";

/**
 * Everything the participant hub needs. Privacy invariant: nothing here identifies
 * the viewer's own Santa: only hint text and counts leave the server.
 */
export const GET = route(async (_req: NextRequest, ctx: RouteContext<"/api/events/[code]/me">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);

  const giftee = me.giftee_id ? await getParticipant(me.giftee_id) : null;
  const santa = event.status !== "open" ? await findSanta(event.id, me.id) : null;
  const everyone = await listParticipants(event.id);

  return Response.json({
    giftee: giftee
      ? { ...toPublicPerson(giftee), wishlist: parseWishlist(giftee.wishlist), wishlistFilled: !!giftee.wishlist_at }
      : null,
    giftStatus: me.gift_status,
    sentHints: me.giftee_id ? (await listHints(event.id, me.id)).map(({ id, body, created_at }) => ({ id, body, createdAt: created_at })) : [],
    receivedHints: santa ? (await listHints(event.id, santa.id)).map(({ id, body, created_at }) => ({ id, body, createdAt: created_at })) : [],
    santaGiftStatus: santa?.gift_status ?? "none",
    guessId: me.guess_id,
    candidates: everyone.filter((p) => p.id !== me.id).map(toPublicPerson),
    stats: {
      total: everyone.length,
      wishlists: everyone.filter((p) => p.wishlist_at).length,
    },
  });
});
