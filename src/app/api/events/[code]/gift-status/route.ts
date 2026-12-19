import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, requireMe, route } from "@/lib/http";
import { setGiftStatus } from "@/lib/repo";
import { GIFT_STATUSES } from "@/lib/types";

const Input = z.object({ status: z.enum(GIFT_STATUSES) });

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/gift-status">) => {
  const { code } = await ctx.params;
  const { me } = await requireMe(code);
  if (!me.giftee_id) fail(409, "You don't have a giftee yet.");
  const { status } = await body(req, Input);
  await setGiftStatus(me.id, status);
  return Response.json({ ok: true });
});
