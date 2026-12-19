import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, requireMe, route } from "@/lib/http";
import { addHint, listHints } from "@/lib/repo";

const Input = z.object({ body: z.string().trim().min(3).max(240), ai: z.boolean().default(false) });

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/hints">) => {
  const { code } = await ctx.params;
  const { me, event } = await requireMe(code);
  if (event.status !== "drawn") fail(409, "Hints can only be dropped after the draw and before the reveal.");
  if (!me.giftee_id) fail(409, "You don't have a giftee yet.");
  if ((await listHints(event.id, me.id)).length >= 10) fail(429, "That's 10 hints. Keep a little mystery! 🤫");
  const input = await body(req, Input);
  const firstName = me.name.split(/\s+/)[0].toLowerCase();
  if (firstName.length > 1 && input.body.toLowerCase().includes(firstName)) fail(400, "Whoa, that hint contains your name! 🙈");
  const h = await addHint(event.id, me.id, input.body, input.ai);
  return Response.json({ hint: { id: h.id, body: h.body, createdAt: h.created_at } }, { status: 201 });
});
