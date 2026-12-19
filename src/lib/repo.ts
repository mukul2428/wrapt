import "server-only";
import { customAlphabet, nanoid } from "nanoid";
import { db, tx } from "./db";
import {
  EMPTY_WISHLIST,
  Wishlist,
  type CreateEventInput,
  type EventRow,
  type GiftStatus,
  type ParticipantRow,
  type PublicEvent,
  type PublicPerson,
  type Wishlist as WishlistT,
} from "./types";
import { z } from "zod";

const code = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 7);
const now = () => new Date().toISOString();

type Row = Record<string, unknown>;
const as = <T>(r: unknown) => r as T;

// ---------- events ----------

export function createEvent(input: CreateEventInput, ownerId: string | null, parentId: string | null = null) {
  return tx(() => {
    const ev: EventRow = {
      id: nanoid(),
      code: code(),
      admin_token: nanoid(24),
      name: input.name,
      occasion: input.occasion,
      budget: input.budget,
      currency: input.currency.toUpperCase(),
      exchange_date: input.exchangeDate,
      join_deadline: input.joinDeadline,
      mode: input.mode,
      status: "open",
      avoid_same_team: input.avoidSameTeam ? 1 : 0,
      brand_name: input.brandName ?? "",
      brand_logo: input.brandLogo ?? "",
      brand_color: input.brandColor ?? "",
      tagline: input.tagline ?? "",
      parent_event_id: parentId,
      owner_id: ownerId,
      created_at: now(),
    };
    db()
      .prepare(
        `INSERT INTO events (id, code, admin_token, name, occasion, budget, currency, exchange_date,
          join_deadline, mode, status, avoid_same_team, brand_name, brand_logo, brand_color, tagline,
          parent_event_id, owner_id, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      )
      .run(
        ev.id, ev.code, ev.admin_token, ev.name, ev.occasion, ev.budget, ev.currency,
        ev.exchange_date, ev.join_deadline, ev.mode, ev.status, ev.avoid_same_team,
        ev.brand_name, ev.brand_logo, ev.brand_color, ev.tagline, ev.parent_event_id, ev.owner_id, ev.created_at,
      );
    let organizer: ParticipantRow | null = null;
    if (input.organizer?.join) {
      organizer = insertParticipant(ev.id, {
        name: input.organizer.name,
        email: input.organizer.email,
        team: "",
        city: "",
        funFact: "",
        avatar: "🦉",
      });
    }
    return { event: ev, organizer };
  });
}

export function getEventByCode(c: string): EventRow | null {
  return as<EventRow | undefined>(db().prepare("SELECT * FROM events WHERE code = ?").get(c)) ?? null;
}

export interface OwnedEventSummary {
  code: string;
  name: string;
  occasion: string;
  status: EventRow["status"];
  budget: number;
  currency: string;
  exchangeDate: string;
  joinDeadline: string;
  createdAt: string;
  participants: number;
  wishlists: number;
}

export function listEventsByOwner(ownerId: string): OwnedEventSummary[] {
  return as<Row[]>(
    db()
      .prepare(
        `SELECT e.*, COUNT(p.id) AS participants, COUNT(p.wishlist_at) AS wishlists
         FROM events e LEFT JOIN participants p ON p.event_id = e.id
         WHERE e.owner_id = ? GROUP BY e.id ORDER BY e.created_at DESC`,
      )
      .all(ownerId),
  ).map((r) => ({
    code: String(r.code),
    name: String(r.name),
    occasion: String(r.occasion),
    status: r.status as EventRow["status"],
    budget: Number(r.budget),
    currency: String(r.currency),
    exchangeDate: String(r.exchange_date),
    joinDeadline: String(r.join_deadline),
    createdAt: String(r.created_at),
    participants: Number(r.participants),
    wishlists: Number(r.wishlists),
  }));
}

export function getEventById(id: string): EventRow | null {
  return as<EventRow | undefined>(db().prepare("SELECT * FROM events WHERE id = ?").get(id)) ?? null;
}

export const EventSettings = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  budget: z.number().int().min(0).max(1_000_000).optional(),
  exchangeDate: z.string().min(8).optional(),
  joinDeadline: z.string().min(8).optional(),
  avoidSameTeam: z.boolean().optional(),
  brandName: z.string().trim().max(60).optional(),
  brandLogo: z.string().trim().max(500).optional(),
  brandColor: z.string().trim().regex(/^(#[0-9a-fA-F]{6})?$/).optional(),
  tagline: z.string().trim().max(160).optional(),
});

export function updateEvent(id: string, s: z.infer<typeof EventSettings>) {
  const map: Record<string, [string, unknown]> = {
    name: ["name", s.name],
    budget: ["budget", s.budget],
    exchangeDate: ["exchange_date", s.exchangeDate],
    joinDeadline: ["join_deadline", s.joinDeadline],
    avoidSameTeam: ["avoid_same_team", s.avoidSameTeam === undefined ? undefined : s.avoidSameTeam ? 1 : 0],
    brandName: ["brand_name", s.brandName],
    brandLogo: ["brand_logo", s.brandLogo],
    brandColor: ["brand_color", s.brandColor],
    tagline: ["tagline", s.tagline],
  };
  const sets = Object.values(map).filter(([, v]) => v !== undefined);
  if (!sets.length) return;
  db()
    .prepare(`UPDATE events SET ${sets.map(([c]) => `${c} = ?`).join(", ")} WHERE id = ?`)
    .run(...(sets.map(([, v]) => v) as (string | number)[]), id);
}

export function setEventStatus(id: string, status: EventRow["status"]) {
  db().prepare("UPDATE events SET status = ? WHERE id = ?").run(status, id);
}

export function countParticipants(eventId: string): number {
  return Number(as<Row>(db().prepare("SELECT COUNT(*) n FROM participants WHERE event_id = ?").get(eventId)).n);
}

export function toPublicEvent(e: EventRow): PublicEvent {
  return {
    code: e.code,
    name: e.name,
    occasion: e.occasion,
    budget: e.budget,
    currency: e.currency,
    exchangeDate: e.exchange_date,
    joinDeadline: e.join_deadline,
    mode: e.mode,
    status: e.status,
    brandName: e.brand_name,
    brandLogo: e.brand_logo,
    brandColor: e.brand_color,
    tagline: e.tagline,
    participantCount: countParticipants(e.id),
  };
}

// ---------- participants ----------

interface NewParticipant {
  name: string;
  email: string;
  team: string;
  city: string;
  funFact: string;
  avatar: string;
}

export function insertParticipant(eventId: string, p: NewParticipant): ParticipantRow {
  const row: ParticipantRow = {
    id: nanoid(),
    event_id: eventId,
    token: nanoid(24),
    name: p.name,
    email: p.email.toLowerCase(),
    team: p.team,
    city: p.city,
    fun_fact: p.funFact,
    avatar: p.avatar,
    wishlist: JSON.stringify(EMPTY_WISHLIST),
    giftee_id: null,
    guess_id: null,
    gift_status: "none",
    joined_at: now(),
    wishlist_at: null,
  };
  db()
    .prepare(
      `INSERT INTO participants (id, event_id, token, name, email, team, city, fun_fact, avatar, wishlist, gift_status, joined_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(row.id, row.event_id, row.token, row.name, row.email, row.team, row.city, row.fun_fact,
      row.avatar, row.wishlist, row.gift_status, row.joined_at);
  return row;
}

export function findParticipantByEmail(eventId: string, email: string): ParticipantRow | null {
  return (
    as<ParticipantRow | undefined>(
      db().prepare("SELECT * FROM participants WHERE event_id = ? AND email = ?").get(eventId, email.toLowerCase()),
    ) ?? null
  );
}

export function getParticipantByToken(eventId: string, token: string): ParticipantRow | null {
  return (
    as<ParticipantRow | undefined>(
      db().prepare("SELECT * FROM participants WHERE event_id = ? AND token = ?").get(eventId, token),
    ) ?? null
  );
}

export function getParticipant(id: string): ParticipantRow | null {
  return as<ParticipantRow | undefined>(db().prepare("SELECT * FROM participants WHERE id = ?").get(id)) ?? null;
}

export function listParticipants(eventId: string): ParticipantRow[] {
  return as<ParticipantRow[]>(
    db().prepare("SELECT * FROM participants WHERE event_id = ? ORDER BY joined_at").all(eventId),
  );
}

export function removeParticipant(eventId: string, id: string) {
  tx(() => {
    db().prepare("DELETE FROM participants WHERE event_id = ? AND id = ?").run(eventId, id);
    db().prepare("DELETE FROM exclusions WHERE event_id = ? AND (a_id = ? OR b_id = ?)").run(eventId, id, id);
  });
}

export function updateProfile(id: string, p: Partial<NewParticipant>) {
  const cur = getParticipant(id);
  if (!cur) return;
  db()
    .prepare("UPDATE participants SET name=?, team=?, city=?, fun_fact=?, avatar=? WHERE id=?")
    .run(p.name ?? cur.name, p.team ?? cur.team, p.city ?? cur.city, p.funFact ?? cur.fun_fact, p.avatar ?? cur.avatar, id);
}

export function parseWishlist(raw: string): WishlistT {
  try {
    const r = Wishlist.safeParse(JSON.parse(raw));
    return r.success ? r.data : EMPTY_WISHLIST;
  } catch {
    return EMPTY_WISHLIST;
  }
}

export function wishlistFilled(w: WishlistT): boolean {
  return w.likes.length + w.items.length > 0 || w.notes.length > 10;
}

export function saveWishlist(id: string, w: WishlistT) {
  db()
    .prepare("UPDATE participants SET wishlist = ?, wishlist_at = COALESCE(wishlist_at, ?) WHERE id = ?")
    .run(JSON.stringify(w), wishlistFilled(w) ? now() : null, id);
}

export function toPublicPerson(p: ParticipantRow): PublicPerson {
  return { id: p.id, name: p.name, team: p.team, city: p.city, funFact: p.fun_fact, avatar: p.avatar };
}

export function saveAssignments(eventId: string, pairs: Map<string, string>) {
  tx(() => {
    const st = db().prepare("UPDATE participants SET giftee_id = ? WHERE id = ? AND event_id = ?");
    for (const [s, g] of pairs) st.run(g, s, eventId);
    db().prepare("UPDATE events SET status = 'drawn' WHERE id = ?").run(eventId);
  });
}

export function clearAssignments(eventId: string) {
  tx(() => {
    db().prepare("UPDATE participants SET giftee_id = NULL, guess_id = NULL, gift_status = 'none' WHERE event_id = ?").run(eventId);
    db().prepare("DELETE FROM messages WHERE event_id = ?").run(eventId);
    db().prepare("DELETE FROM hints WHERE event_id = ?").run(eventId);
    db().prepare("UPDATE events SET status = 'open' WHERE id = ?").run(eventId);
  });
}

/** The Santa of a participant (server-side only, never sent to the giftee before reveal). */
export function findSanta(eventId: string, gifteeId: string): ParticipantRow | null {
  return (
    as<ParticipantRow | undefined>(
      db().prepare("SELECT * FROM participants WHERE event_id = ? AND giftee_id = ?").get(eventId, gifteeId),
    ) ?? null
  );
}

export function setGuess(id: string, guessId: string | null) {
  db().prepare("UPDATE participants SET guess_id = ? WHERE id = ?").run(guessId, id);
}

export function setGiftStatus(id: string, s: GiftStatus) {
  db().prepare("UPDATE participants SET gift_status = ? WHERE id = ?").run(s, id);
}

// ---------- exclusions ----------

export interface Exclusion {
  a: string;
  b: string;
  oneWay: boolean;
}

export function listExclusions(eventId: string): Exclusion[] {
  return as<Row[]>(db().prepare("SELECT a_id, b_id, one_way FROM exclusions WHERE event_id = ?").all(eventId)).map(
    (r) => ({ a: String(r.a_id), b: String(r.b_id), oneWay: Number(r.one_way) === 1 }),
  );
}

export function addExclusion(eventId: string, a: string, b: string, oneWay = false) {
  db().prepare("INSERT OR IGNORE INTO exclusions (event_id, a_id, b_id, one_way) VALUES (?,?,?,?)").run(eventId, a, b, oneWay ? 1 : 0);
}

export function removeExclusion(eventId: string, a: string, b: string) {
  db().prepare("DELETE FROM exclusions WHERE event_id = ? AND a_id = ? AND b_id = ?").run(eventId, a, b);
}

// ---------- invites ----------

export function addInvites(eventId: string, emails: string[]) {
  const st = db().prepare("INSERT OR IGNORE INTO invites (event_id, email, created_at) VALUES (?,?,?)");
  tx(() => emails.forEach((e) => st.run(eventId, e.toLowerCase(), now())));
}

export function listInvites(eventId: string): string[] {
  return as<Row[]>(db().prepare("SELECT email FROM invites WHERE event_id = ? ORDER BY created_at").all(eventId)).map(
    (r) => String(r.email),
  );
}

export function removeInvite(eventId: string, email: string) {
  db().prepare("DELETE FROM invites WHERE event_id = ? AND email = ?").run(eventId, email.toLowerCase());
}

// ---------- chat & hints ----------

export interface MessageRow {
  id: string;
  santa_id: string;
  from_role: "santa" | "giftee";
  body: string;
  created_at: string;
}

export function listMessages(eventId: string, santaId: string, since?: string): MessageRow[] {
  return as<MessageRow[]>(
    db()
      .prepare(
        "SELECT id, santa_id, from_role, body, created_at FROM messages WHERE event_id = ? AND santa_id = ? AND created_at > ? ORDER BY created_at",
      )
      .all(eventId, santaId, since ?? ""),
  );
}

export function addMessage(eventId: string, santaId: string, fromRole: "santa" | "giftee", body: string): MessageRow {
  const m: MessageRow = { id: nanoid(), santa_id: santaId, from_role: fromRole, body, created_at: now() };
  db()
    .prepare("INSERT INTO messages (id, event_id, santa_id, from_role, body, created_at) VALUES (?,?,?,?,?,?)")
    .run(m.id, eventId, santaId, fromRole, body, m.created_at);
  return m;
}

export interface HintRow {
  id: string;
  body: string;
  ai: number;
  created_at: string;
}

export function listHints(eventId: string, santaId: string): HintRow[] {
  return as<HintRow[]>(
    db()
      .prepare("SELECT id, body, ai, created_at FROM hints WHERE event_id = ? AND santa_id = ? ORDER BY created_at")
      .all(eventId, santaId),
  );
}

export function addHint(eventId: string, santaId: string, body: string, ai: boolean): HintRow {
  const h: HintRow = { id: nanoid(), body, ai: ai ? 1 : 0, created_at: now() };
  db()
    .prepare("INSERT INTO hints (id, event_id, santa_id, body, ai, created_at) VALUES (?,?,?,?,?,?)")
    .run(h.id, eventId, santaId, body, h.ai, h.created_at);
  return h;
}

export function activityCounts(eventId: string) {
  const msgs = as<Row[]>(
    db()
      .prepare("SELECT santa_id, from_role, COUNT(*) n FROM messages WHERE event_id = ? GROUP BY santa_id, from_role")
      .all(eventId),
  );
  const hints = as<Row[]>(
    db().prepare("SELECT santa_id, COUNT(*) n FROM hints WHERE event_id = ? GROUP BY santa_id").all(eventId),
  );
  return {
    messages: msgs.map((r) => ({ santaId: String(r.santa_id), role: String(r.from_role), n: Number(r.n) })),
    hints: hints.map((r) => ({ santaId: String(r.santa_id), n: Number(r.n) })),
  };
}

// ---------- reuse ----------

/** Copy an event for the next occasion: same invitees, last pairs become one-way avoid rules. */
export function duplicateEvent(src: EventRow, overrides: Partial<CreateEventInput>) {
  const people = listParticipants(src.id);
  const { event } = createEvent(
    {
      occasion: (overrides.occasion ?? src.occasion) as CreateEventInput["occasion"],
      name: overrides.name ?? `${src.name} (next round)`,
      budget: overrides.budget ?? src.budget,
      currency: src.currency,
      exchangeDate: overrides.exchangeDate ?? src.exchange_date,
      joinDeadline: overrides.joinDeadline ?? src.join_deadline,
      mode: src.mode,
      avoidSameTeam: src.avoid_same_team === 1,
      brandName: src.brand_name,
      brandLogo: src.brand_logo,
      brandColor: src.brand_color,
      tagline: "",
    },
    src.owner_id,
    src.id,
  );
  addInvites(event.id, [...new Set([...people.map((p) => p.email), ...listInvites(src.id)])]);
  return event;
}

/** Pairs from the parent event, by email, so they can be avoided once people rejoin. */
export function parentPairsByEmail(ev: EventRow): Array<[string, string]> {
  if (!ev.parent_event_id) return [];
  const prev = listParticipants(ev.parent_event_id);
  const byId = new Map(prev.map((p) => [p.id, p.email]));
  return prev
    .filter((p) => p.giftee_id && byId.has(p.giftee_id))
    .map((p) => [p.email, byId.get(p.giftee_id!)!] as [string, string]);
}
