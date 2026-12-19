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

  const [giftee, santa, everyone, sent] = await Promise.all([
    me.giftee_id ? getParticipant(me.giftee_id) : null,
    event.status !== "open" ? findSanta(event.id, me.id) : null,
    listParticipants(event.id),
    me.giftee_id ? listHints(event.id, me.id) : [],
  ]);
  const received = santa ? await listHints(event.id, santa.id) : [];

  return Response.json({
    giftee: giftee
      ? { ...toPublicPerson(giftee), wishlist: parseWishlist(giftee.wishlist), wishlistFilled: !!giftee.wishlist_at }
      : null,
    giftStatus: me.gift_status,
    sentHints: sent.map(({ id, body, created_at }) => ({ id, body, createdAt: created_at })),
    receivedHints: received.map(({ id, body, created_at }) => ({ id, body, createdAt: created_at })),
    santaGiftStatus: santa?.gift_status ?? "none",
    guessId: me.guess_id,
    candidates: everyone.filter((p) => p.id !== me.id).map(toPublicPerson),
    stats: {
      total: everyone.length,
      wishlists: everyone.filter((p) => p.wishlist_at).length,
    },
  });
});
