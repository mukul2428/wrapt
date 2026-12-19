import type { NextRequest } from "next/server";
import { z } from "zod";
import { body, fail, requireAdmin, route, setAdminCookie } from "@/lib/http";
import { drawNames } from "@/lib/matching";
import * as repo from "@/lib/repo";
import { OCCASIONS } from "@/lib/themes";

/** Organizer dashboard. Privacy invariant: never returns who gifts whom. */
export const GET = route(async (_req: NextRequest, ctx: RouteContext<"/api/events/[code]/admin">) => {
  const { code } = await ctx.params;
  const { event } = await requireAdmin(code);
  const [people, activity, publicEvent, invites, exclusions] = await Promise.all([
    repo.listParticipants(event.id),
    repo.activityCounts(event.id),
    repo.toPublicEvent(event),
    repo.listInvites(event.id),
    repo.listExclusions(event.id),
  ]);
  const emails = new Set(people.map((p) => p.email));
  return Response.json({
    event: publicEvent,
    owned: !!event.owner_id,
    adminLink: event.owner_id ? null : `/e/${event.code}/admin?k=${event.admin_token}`,
    avoidSameTeam: event.avoid_same_team === 1,
    hasParent: !!event.parent_event_id,
    participants: people.map((p) => ({
      ...repo.toPublicPerson(p),
      email: p.email,
      wishlistFilled: !!p.wishlist_at,
      giftStatus: p.gift_status,
      guessed: !!p.guess_id,
    })),
    invites: invites.map((email) => ({ email, joined: emails.has(email) })),
    exclusions: exclusions.filter((x) => !x.oneWay),
    activity: {
      messages: activity.messages.reduce((s, m) => s + m.n, 0),
      hints: activity.hints.reduce((s, h) => s + h.n, 0),
    },
  });
});

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("draw") }),
  z.object({ action: z.literal("reset") }),
  z.object({ action: z.literal("reveal") }),
  z.object({ action: z.literal("invite"), emails: z.array(z.string().trim().toLowerCase().email()).min(1).max(500) }),
  z.object({ action: z.literal("uninvite"), email: z.string().email() }),
  z.object({ action: z.literal("exclude"), a: z.string(), b: z.string() }),
  z.object({ action: z.literal("unexclude"), a: z.string(), b: z.string() }),
  z.object({ action: z.literal("remove"), id: z.string() }),
  z.object({ action: z.literal("settings"), settings: repo.EventSettings }),
  z.object({
    action: z.literal("duplicate"),
    occasion: z.enum(OCCASIONS),
    name: z.string().trim().min(2).max(80),
    exchangeDate: z.string().min(8),
    joinDeadline: z.string().min(8),
    budget: z.number().int().min(0),
  }),
]);

export const POST = route(async (req: NextRequest, ctx: RouteContext<"/api/events/[code]/admin">) => {
  const { code } = await ctx.params;
  const { event } = await requireAdmin(code);
  const a = await body(req, Action);

  switch (a.action) {
    case "draw": {
      if (event.status !== "open") fail(409, "Names are already drawn.");
      const people = await repo.listParticipants(event.id);
      const byEmail = new Map(people.map((p) => [p.email, p.id]));
      const rules = await repo.listExclusions(event.id);
      const lastTime = (await repo.parentPairsByEmail(event))
        .map(([s, g]) => [byEmail.get(s), byEmail.get(g)])
        .filter((x): x is [string, string] => !!x[0] && !!x[1]);
      const opts = {
        avoidSameTeam: event.avoid_same_team === 1,
        exclusions: rules.filter((r) => !r.oneWay).map((r) => [r.a, r.b] as [string, string]),
        oneWay: [...rules.filter((r) => r.oneWay).map((r) => [r.a, r.b] as [string, string]), ...lastTime],
      };
      let result = drawNames(people.map((p) => ({ id: p.id, name: p.name, team: p.team })), opts);
      // Last event's pairs are a soft preference: drop them if they make the draw impossible.
      if (!result.ok && lastTime.length) result = drawNames(people.map((p) => ({ id: p.id, name: p.name, team: p.team })), { ...opts, oneWay: opts.oneWay.slice(0, opts.oneWay.length - lastTime.length) });
      if (!result.ok) fail(422, result.reason);
      await repo.saveAssignments(event.id, result.pairs);
      return Response.json({ ok: true, strategy: result.strategy, count: result.pairs.size });
    }
    case "reset":
      if (event.status === "revealed") fail(409, "The reveal already happened.");
      await repo.clearAssignments(event.id);
      return Response.json({ ok: true });
    case "reveal":
      if (event.status !== "drawn") fail(409, "Draw names before the reveal.");
      await repo.setEventStatus(event.id, "revealed");
      return Response.json({ ok: true });
    case "invite":
      await repo.addInvites(event.id, a.emails);
      return Response.json({ ok: true });
    case "uninvite":
      await repo.removeInvite(event.id, a.email);
      return Response.json({ ok: true });
    case "exclude":
      if (a.a === a.b) fail(400, "Pick two different people.");
      await repo.addExclusion(event.id, a.a, a.b);
      return Response.json({ ok: true });
    case "unexclude":
      await repo.removeExclusion(event.id, a.a, a.b);
      return Response.json({ ok: true });
    case "remove":
      if (event.status !== "open") fail(409, "Reset the draw before removing people.");
      await repo.removeParticipant(event.id, a.id);
      return Response.json({ ok: true });
    case "settings":
      await repo.updateEvent(event.id, a.settings);
      return Response.json({ ok: true });
    case "duplicate": {
      const next = await repo.duplicateEvent(event, a);
      if (!next.owner_id) await setAdminCookie(next.code, next.admin_token);
      return Response.json({ ok: true, code: next.code });
    }
  }
});
