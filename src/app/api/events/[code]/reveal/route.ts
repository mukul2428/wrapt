import type { NextRequest } from "next/server";
import { fail, loadCtx, route } from "@/lib/http";
import { loopsOf } from "@/lib/matching";
import { activityCounts, listParticipants, toPublicPerson } from "@/lib/repo";
import { getTheme } from "@/lib/themes";

export const GET = route(async (_req: NextRequest, ctx: RouteContext<"/api/events/[code]/reveal">) => {
  const { code } = await ctx.params;
  const { event, me, isAdmin } = await loadCtx(code);
  if (!me && !isAdmin) fail(401, "Join this event first.");
  if (event.status !== "revealed") fail(409, "The big reveal hasn't started yet. Patience, it's worth the wait 🎁");

  const people = await listParticipants(event.id);
  const pairs = new Map(people.filter((p) => p.giftee_id).map((p) => [p.id, p.giftee_id!]));
  const santaOf = new Map([...pairs].map(([s, g]) => [g, s]));
  const act = await activityCounts(event.id);

  const correct = people.filter((p) => p.guess_id && santaOf.get(p.id) === p.guess_id);
  const hintsBy = new Map(act.hints.map((h) => [h.santaId, h.n]));
  const msgsBy = new Map<string, number>();
  for (const m of act.messages) {
    // A thread is keyed by santa; giftee-sent messages belong to the giftee.
    const who = m.role === "santa" ? m.santaId : pairs.get(m.santaId);
    if (who) msgsBy.set(who, (msgsBy.get(who) ?? 0) + m.n);
  }
  const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1])[0];
  const riddler = top(hintsBy);
  const chatter = top(msgsBy);
  const earlyElf = people.filter((p) => p.wishlist_at).sort((a, b) => a.wishlist_at!.localeCompare(b.wishlist_at!))[0];

  const awards = [
    correct.length && { emoji: "🕵️", title: "Sherlock", people: correct.map((p) => p.id), note: `Guessed their ${getTheme(event.occasion).santa} correctly` },
    riddler && { emoji: "🧩", title: "The Riddler", people: [riddler[0]], note: `Dropped ${riddler[1]} hint${riddler[1] > 1 ? "s" : ""}` },
    chatter && { emoji: "💬", title: "Chatterbox", people: [chatter[0]], note: `${chatter[1]} anonymous messages` },
    earlyElf && { emoji: "🐦", title: "Early Bird", people: [earlyElf.id], note: "First to finish their wishlist" },
  ].filter(Boolean);

  return Response.json({
    people: people.map(toPublicPerson),
    pairs: [...pairs].map(([santa, giftee]) => ({ santa, giftee })),
    loops: loopsOf(pairs),
    me: me
      ? {
          id: me.id,
          santaId: santaOf.get(me.id) ?? null,
          gifteeId: me.giftee_id,
          guessId: me.guess_id,
          guessedRight: !!me.guess_id && santaOf.get(me.id) === me.guess_id,
        }
      : null,
    awards,
  });
});
