import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, requireMe, route } from "@/lib/http";
import { saveWishlist, updateProfile } from "@/lib/repo";
import { Wishlist } from "@/lib/types";

const Input = z.object({
  wishlist: Wishlist,
  profile: z
    .object({
      team: z.string().trim().max(60),
      city: z.string().trim().max(60),
      funFact: z.string().trim().max(160),
      avatar: z.string().trim().max(8),
    })
    .partial()
    .optional(),
});

export const PUT = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/wishlist">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  const input = await body(req, Input);
  await saveWishlist(me.id, input.wishlist);
  // Team changes after the draw could invalidate rules, so lock team once drawn.
  if (input.profile) await updateProfile(me.id, event.status === "open" ? input.profile : { ...input.profile, team: undefined });
  return Response.json({ ok: true });
});
