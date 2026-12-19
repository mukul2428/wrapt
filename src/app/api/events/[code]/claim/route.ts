import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, route, setAdminCookie, setParticipantCookie } from "@/lib/http";
import { getEventByCode, getParticipantByToken } from "@/lib/repo";

const Input = z.object({ t: z.string().max(64).optional(), k: z.string().max(64).optional() });

/** Exchanges a personal (?t=) or organizer (?k=) link for a cookie on this device. */
export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/claim">) => {
  const { code } = await ctx.params;
  const { t, k } = await body(req, Input);
  const event = await getEventByCode(code) ?? fail(404, "Event not found.");
  let claimed = false;
  if (t && await getParticipantByToken(event.id, t)) {
    await setParticipantCookie(code, t);
    claimed = true;
  }
  if (k && !event.owner_id && k === event.admin_token) {
    await setAdminCookie(code, k);
    claimed = true;
  }
  if (!claimed) fail(403, "That link isn't valid for this event.");
  return Response.json({ ok: true });
});
