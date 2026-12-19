import { connection } from "next/server";
import { currentUser } from "@/lib/auth";
import { fail, route } from "@/lib/http";
import { listEventsByOwner } from "@/lib/repo";

/** The signed-in organizer's own events. Nobody else's events are ever listed. */
export const GET = route(async () => {
  await connection(); // per-request: depends on the session cookie
  const user = (await currentUser()) ?? fail(401, "Sign in to see your events.");
  return Response.json({ events: await listEventsByOwner(user.id) });
});
