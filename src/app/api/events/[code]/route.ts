import type { NextRequest } from "next/server";
import { aiEnabled } from "@/lib/ai/claude";
import { loadCtx, route } from "@/lib/http";
import { parseWishlist, toPublicEvent, toPublicPerson } from "@/lib/repo";

export const GET = route(async (_req: NextRequest, ctx: RouteContext<"/api/events/[code]">) => {
  const { code } = await ctx.params;
  const { event, me, isAdmin, user } = await loadCtx(code);
  return Response.json({
    event: await toPublicEvent(event),
    isAdmin,
    user: user ? { name: user.name } : null,
    ai: aiEnabled(),
    me: me
      ? {
          ...toPublicPerson(me),
          email: me.email,
          wishlist: parseWishlist(me.wishlist),
          giftStatus: me.gift_status,
          hasGiftee: !!me.giftee_id,
          guessId: me.guess_id,
          personalLink: `/e/${event.code}?t=${me.token}`,
        }
      : null,
  });
});
