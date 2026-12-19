import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, requireMe, route } from "@/lib/http";
import { getParticipant, setGuess } from "@/lib/repo";
import { getTheme } from "@/lib/themes";

const Input = z.object({ guessId: z.string().max(40).nullable() });

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/guess">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  if (event.status !== "drawn") fail(409, "Guessing is open between the draw and the reveal.");
  const { guessId } = await body(req, Input);
  if (guessId) {
    if (guessId === me.id) fail(400, `You can't be your own ${getTheme(event.occasion).santa} 😄`);
    const g = await getParticipant(guessId);
    if (!g || g.event_id !== event.id) fail(400, "That person isn't in this event.");
  }
  await setGuess(me.id, guessId);
  return Response.json({ ok: true });
});
