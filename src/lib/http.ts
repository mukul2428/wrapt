import "server-only";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { currentUser, type User } from "./auth";
import { dbTiming } from "./db";
import { findParticipantByEmail, getEventByCode, getParticipantByToken } from "./repo";
import type { EventRow, ParticipantRow } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function fail(status: number, message: string): never {
  throw new ApiError(status, message);
}

export async function body<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    fail(400, "Expected a JSON body.");
  }
  const r = schema.safeParse(raw);
  if (!r.success) {
    const issue = r.error.issues[0];
    fail(400, `${issue.path.join(".") || "body"}: ${issue.message}`);
  }
  return (r as { data: z.infer<T> }).data;
}

/** Wraps a route handler with uniform JSON error handling. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    const t = { n: 0, ms: 0 };
    const start = performance.now();
    const res = await dbTiming.run(t, () => handle(...args));
    // Visible in the browser's Network tab: how long the server and the database took.
    try {
      res.headers.set(
        "Server-Timing",
        `db;dur=${t.ms.toFixed(1)};desc="${t.n} queries", app;dur=${(performance.now() - start).toFixed(1)}`,
      );
    } catch {
      // immutable headers (e.g. redirects): skip timing
    }
    return res;
  };

  async function handle(...args: A): Promise<Response> {
    try {
      return await fn(...args);
    } catch (e) {
      unstable_rethrow(e); // let Next.js handle its own control-flow signals (e.g. prerender bail-outs)
      if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e);
      return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  }
}

// ---------- identity cookies ----------

const COOKIE = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 180 };
export const participantCookie = (code: string) => `wp_${code}`;
export const adminCookie = (code: string) => `wa_${code}`;

export async function setParticipantCookie(code: string, token: string) {
  (await cookies()).set(participantCookie(code), token, COOKIE);
}
export async function setAdminCookie(code: string, token: string) {
  (await cookies()).set(adminCookie(code), token, COOKIE);
}

export interface Ctx {
  event: EventRow;
  me: ParticipantRow | null;
  isAdmin: boolean;
  user: User | null;
}

export async function loadCtx(code: string): Promise<Ctx> {
  // Independent lookups run together: each one is a network round trip to the database.
  const [event, user, jar] = await Promise.all([getEventByCode(code), currentUser(), cookies()]);
  if (!event) fail(404, "We couldn't find that event. Check the link?");
  const pt = jar.get(participantCookie(code))?.value;
  const at = jar.get(adminCookie(code))?.value;
  // Owned events: only the signed-in owner manages them. Events made before
  // accounts existed have no owner and still use the organizer-link cookie.
  const isAdmin = event!.owner_id ? user?.id === event!.owner_id : !!at && at === event!.admin_token;
  let me = pt ? await getParticipantByToken(event!.id, pt) : null;
  // An owner who joined their own event gets their participant view on any signed-in device.
  if (!me && isAdmin && user) me = await findParticipantByEmail(event!.id, user.email);
  return { event: event!, me, isAdmin, user };
}

export async function requireMe(code: string) {
  const ctx = await loadCtx(code);
  if (!ctx.me) fail(401, "Join this event first.");
  return ctx as Ctx & { me: ParticipantRow };
}

export async function requireAdmin(code: string) {
  const ctx = await loadCtx(code);
  if (!ctx.isAdmin) fail(403, "Only the organizer can do that.");
  return ctx;
}
