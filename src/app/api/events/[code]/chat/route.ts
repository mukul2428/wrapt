import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, requireMe, route } from "@/lib/http";
import { addMessage, findSanta, listMessages } from "@/lib/repo";
import type { EventRow, ParticipantRow } from "@/lib/types";

const Role = z.enum(["santa", "giftee"]);

/** as=santa → I'm the Santa talking to my giftee. as=giftee → I'm talking to my (hidden) Santa. */
async function threadOf(event: EventRow, me: ParticipantRow, as: "santa" | "giftee"): Promise<string> {
  if (event.status === "open") fail(409, "Chat opens once names are drawn.");
  if (as === "santa") {
    if (!me.giftee_id) fail(409, "You don't have a giftee yet.");
    return me.id;
  }
  const santa = await findSanta(event.id, me.id) ?? fail(409, "You don't have a Santa yet.");
  return santa.id;
}

export const GET = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/chat">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  const as = Role.parse(req.nextUrl.searchParams.get("as"));
  const since = req.nextUrl.searchParams.get("since") ?? undefined;
  const thread = await threadOf(event, me, as);
  const messages = (await listMessages(event.id, thread, since)).map((m) => ({
    id: m.id,
    body: m.body,
    mine: m.from_role === as,
    createdAt: m.created_at,
  }));
  return Response.json({ messages });
});

const Post = z.object({ as: Role, body: z.string().trim().min(1).max(1000) });

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/chat">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  const input = await body(req, Post);
  const thread = await threadOf(event, me, input.as);
  const m = await addMessage(event.id, thread, input.as, input.body);
  return Response.json({ message: { id: m.id, body: m.body, mine: true, createdAt: m.created_at } }, { status: 201 });
});
