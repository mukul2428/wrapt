import { currentUser } from "@/lib/auth";
import { body, fail, route, setParticipantCookie } from "@/lib/http";
import { createEvent, toPublicEvent } from "@/lib/repo";
import { CreateEventInput } from "@/lib/types";

/** Only signed-in organizers can create events; the event belongs to them. */
export const POST = route(async (req: Request) => {
  const user = (await currentUser()) ?? fail(401, "Sign in as an organizer to create an event.");
  const input = await body(req, CreateEventInput);
  const { event, organizer } = await createEvent(input, user.id);
  if (organizer) await setParticipantCookie(event.code, organizer.token);
  return Response.json({ event: await toPublicEvent(event) }, { status: 201 });
});
