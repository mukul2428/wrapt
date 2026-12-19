import type { NextRequest } from "next/server";
import { body, fail, loadCtx, route, setParticipantCookie } from "@/lib/http";
import { findParticipantByEmail, insertParticipant } from "@/lib/repo";
import { JoinInput } from "@/lib/types";

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/join">) => {
  const { code } = await ctx.params;
  const { event, me } = await loadCtx(code);
  if (me) return Response.json({ ok: true, already: true });
  if (event.status !== "open") fail(409, "Names have already been drawn, so joining is closed. Ask the organizer to redraw.");
  if (new Date(event.join_deadline + "T23:59:59") < new Date()) fail(409, "The join deadline has passed.");

  const input = await body(req, JoinInput);
  if (await findParticipantByEmail(event.id, input.email))
    fail(409, "This email has already joined. Open your personal link from when you joined, or ask the organizer to remove you so you can rejoin.");

  const p = await insertParticipant(event.id, input);
  await setParticipantCookie(code, p.token);
  return Response.json({ ok: true, personalLink: `/e/${code}?t=${p.token}` }, { status: 201 });
});
