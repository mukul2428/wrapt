import "server-only";
import { customAlphabet, nanoid } from "nanoid";
import { all, batch, get, run } from "./db";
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

// ---------- events ----------

export async function createEvent(input: CreateEventInput, ownerId: string | null, parentId: string | null = null) {
  {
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
    const stmts: Array<[string, ...(string | number | null)[]]> = [
      [
        `INSERT INTO events (id, code, admin_token, name, occasion, budget, currency, exchange_date,
          join_deadline, mode, status, avoid_same_team, brand_name, brand_logo, brand_color, tagline,
          parent_event_id, owner_id, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        ev.id, ev.code, ev.admin_token, ev.name, ev.occasion, ev.budget, ev.currency,
        ev.exchange_date, ev.join_deadline, ev.mode, ev.status, ev.avoid_same_team,
        ev.brand_name, ev.brand_logo, ev.brand_color, ev.tagline, ev.parent_event_id, ev.owner_id, ev.created_at,
      ],
    ];
    let organizer: ParticipantRow | null = null;
    if (input.organizer?.join) {
      organizer = newParticipant(ev.id, {
        name: input.organizer.name,
        email: input.organizer.email,
        team: "",
        city: "",
        funFact: "",
        avatar: "🦉",
      });
      stmts.push(insertParticipantSql(organizer));
    }
    await batch(stmts);
    return { event: ev, organizer };
  }
}

export function getEventByCode(c: string): Promise<EventRow | null> {
  return get<EventRow>("SELECT * FROM events WHERE code = ?", c);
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

export async function listEventsByOwner(ownerId: string): Promise<OwnedEventSummary[]> {
  return (
    await all<Row>(
      `SELECT e.*, COUNT(p.id) AS participants, COUNT(p.wishlist_at) AS wishlists
       FROM events e LEFT JOIN participants p ON p.event_id = e.id
       WHERE e.owner_id = ? GROUP BY e.id ORDER BY e.created_at DESC`,
      ownerId,
    )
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

export function getEventById(id: string): Promise<EventRow | null> {
  return get<EventRow>("SELECT * FROM events WHERE id = ?", id);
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

export async function updateEvent(id: string, s: z.infer<typeof EventSettings>) {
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
  await run(`UPDATE events SET ${sets.map(([c]) => `${c} = ?`).join(", ")} WHERE id = ?`, ...(sets.map(([, v]) => v) as (string | number)[]), id);
}

export function setEventStatus(id: string, status: EventRow["status"]) {
  return run("UPDATE events SET status = ? WHERE id = ?", status, id);
}

export async function countParticipants(eventId: string): Promise<number> {
  return Number((await get<Row>("SELECT COUNT(*) n FROM participants WHERE event_id = ?", eventId))?.n ?? 0);
}

export async function toPublicEvent(e: EventRow): Promise<PublicEvent> {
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
    participantCount: await countParticipants(e.id),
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

function newParticipant(eventId: string, p: NewParticipant): ParticipantRow {
  return {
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
}

function insertParticipantSql(row: ParticipantRow): [string, ...(string | number | null)[]] {
  return [
    `INSERT INTO participants (id, event_id, token, name, email, team, city, fun_fact, avatar, wishlist, gift_status, joined_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    row.id, row.event_id, row.token, row.name, row.email, row.team, row.city, row.fun_fact,
    row.avatar, row.wishlist, row.gift_status, row.joined_at,
  ];
}

export async function insertParticipant(eventId: string, p: NewParticipant): Promise<ParticipantRow> {
  const row = newParticipant(eventId, p);
  const [sql, ...args] = insertParticipantSql(row);
  await run(sql, ...args);
  return row;
}

export function findParticipantByEmail(eventId: string, email: string): Promise<ParticipantRow | null> {
  return get<ParticipantRow>("SELECT * FROM participants WHERE event_id = ? AND email = ?", eventId, email.toLowerCase());
}

export function getParticipantByToken(eventId: string, token: string): Promise<ParticipantRow | null> {
  return get<ParticipantRow>("SELECT * FROM participants WHERE event_id = ? AND token = ?", eventId, token);
}

export function getParticipant(id: string): Promise<ParticipantRow | null> {
  return get<ParticipantRow>("SELECT * FROM participants WHERE id = ?", id);
}

export function listParticipants(eventId: string): Promise<ParticipantRow[]> {
  return all<ParticipantRow>("SELECT * FROM participants WHERE event_id = ? ORDER BY joined_at", eventId);
}

export function removeParticipant(eventId: string, id: string) {
  return batch([
    ["DELETE FROM participants WHERE event_id = ? AND id = ?", eventId, id],
    ["DELETE FROM exclusions WHERE event_id = ? AND (a_id = ? OR b_id = ?)", eventId, id, id],
  ]);
}

export async function updateProfile(id: string, p: Partial<NewParticipant>) {
  const cur = await getParticipant(id);
  if (!cur) return;
  await run("UPDATE participants SET name=?, team=?, city=?, fun_fact=?, avatar=? WHERE id=?", p.name ?? cur.name, p.team ?? cur.team, p.city ?? cur.city, p.funFact ?? cur.fun_fact, p.avatar ?? cur.avatar, id);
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
  return run("UPDATE participants SET wishlist = ?, wishlist_at = COALESCE(wishlist_at, ?) WHERE id = ?", JSON.stringify(w), wishlistFilled(w) ? now() : null, id);
}

export function toPublicPerson(p: ParticipantRow): PublicPerson {
  return { id: p.id, name: p.name, team: p.team, city: p.city, funFact: p.fun_fact, avatar: p.avatar };
}

export function saveAssignments(eventId: string, pairs: Map<string, string>) {
  return batch([
    ...[...pairs].map(([s, g]): [string, ...string[]] => ["UPDATE participants SET giftee_id = ? WHERE id = ? AND event_id = ?", g, s, eventId]),
    ["UPDATE events SET status = 'drawn' WHERE id = ?", eventId],
  ]);
}

export function clearAssignments(eventId: string) {
  return batch([
    ["UPDATE participants SET giftee_id = NULL, guess_id = NULL, gift_status = 'none' WHERE event_id = ?", eventId],
    ["DELETE FROM messages WHERE event_id = ?", eventId],
    ["DELETE FROM hints WHERE event_id = ?", eventId],
    ["UPDATE events SET status = 'open' WHERE id = ?", eventId],
  ]);
}

/** The Santa of a participant (server-side only, never sent to the giftee before reveal). */
export function findSanta(eventId: string, gifteeId: string): Promise<ParticipantRow | null> {
  return get<ParticipantRow>("SELECT * FROM participants WHERE event_id = ? AND giftee_id = ?", eventId, gifteeId);
}

export function setGuess(id: string, guessId: string | null) {
  return run("UPDATE participants SET guess_id = ? WHERE id = ?", guessId, id);
}

export function setGiftStatus(id: string, s: GiftStatus) {
  return run("UPDATE participants SET gift_status = ? WHERE id = ?", s, id);
}

// ---------- exclusions ----------

export interface Exclusion {
  a: string;
  b: string;
  oneWay: boolean;
}

export async function listExclusions(eventId: string): Promise<Exclusion[]> {
  return (await all<Row>("SELECT a_id, b_id, one_way FROM exclusions WHERE event_id = ?", eventId)).map(
    (r) => ({ a: String(r.a_id), b: String(r.b_id), oneWay: Number(r.one_way) === 1 }),
  );
}

export function addExclusion(eventId: string, a: string, b: string, oneWay = false) {
  return run("INSERT OR IGNORE INTO exclusions (event_id, a_id, b_id, one_way) VALUES (?,?,?,?)", eventId, a, b, oneWay ? 1 : 0);
}

export function removeExclusion(eventId: string, a: string, b: string) {
  return run("DELETE FROM exclusions WHERE event_id = ? AND a_id = ? AND b_id = ?", eventId, a, b);
}

// ---------- invites ----------

export function addInvites(eventId: string, emails: string[]) {
  return batch(emails.map((e): [string, ...string[]] => ["INSERT OR IGNORE INTO invites (event_id, email, created_at) VALUES (?,?,?)", eventId, e.toLowerCase(), now()]));
}

export async function listInvites(eventId: string): Promise<string[]> {
  return (await all<Row>("SELECT email FROM invites WHERE event_id = ? ORDER BY created_at", eventId)).map(
    (r) => String(r.email),
  );
}

export function removeInvite(eventId: string, email: string) {
  return run("DELETE FROM invites WHERE event_id = ? AND email = ?", eventId, email.toLowerCase());
}

// ---------- chat & hints ----------

export interface MessageRow {
  id: string;
  santa_id: string;
  from_role: "santa" | "giftee";
  body: string;
  created_at: string;
}

export function listMessages(eventId: string, santaId: string, since?: string): Promise<MessageRow[]> {
  return all<MessageRow>(
    "SELECT id, santa_id, from_role, body, created_at FROM messages WHERE event_id = ? AND santa_id = ? AND created_at > ? ORDER BY created_at",
    eventId, santaId, since ?? "",
  );
}

export async function addMessage(eventId: string, santaId: string, fromRole: "santa" | "giftee", body: string): Promise<MessageRow> {
  const m: MessageRow = { id: nanoid(), santa_id: santaId, from_role: fromRole, body, created_at: now() };
  await run("INSERT INTO messages (id, event_id, santa_id, from_role, body, created_at) VALUES (?,?,?,?,?,?)", m.id, eventId, santaId, fromRole, body, m.created_at);
  return m;
}

export interface HintRow {
  id: string;
  body: string;
  ai: number;
  created_at: string;
}

export function listHints(eventId: string, santaId: string): Promise<HintRow[]> {
  return all<HintRow>("SELECT id, body, ai, created_at FROM hints WHERE event_id = ? AND santa_id = ? ORDER BY created_at", eventId, santaId);
}

export async function addHint(eventId: string, santaId: string, body: string, ai: boolean): Promise<HintRow> {
  const h: HintRow = { id: nanoid(), body, ai: ai ? 1 : 0, created_at: now() };
  await run("INSERT INTO hints (id, event_id, santa_id, body, ai, created_at) VALUES (?,?,?,?,?,?)", h.id, eventId, santaId, body, h.ai, h.created_at);
  return h;
}

export async function activityCounts(eventId: string) {
  const msgs = await all<Row>("SELECT santa_id, from_role, COUNT(*) n FROM messages WHERE event_id = ? GROUP BY santa_id, from_role", eventId);
  const hints = await all<Row>("SELECT santa_id, COUNT(*) n FROM hints WHERE event_id = ? GROUP BY santa_id", eventId);
  return {
    messages: msgs.map((r) => ({ santaId: String(r.santa_id), role: String(r.from_role), n: Number(r.n) })),
    hints: hints.map((r) => ({ santaId: String(r.santa_id), n: Number(r.n) })),
  };
}

// ---------- reuse ----------

/** Copy an event for the next occasion: same invitees, last pairs become one-way avoid rules. */
export async function duplicateEvent(src: EventRow, overrides: Partial<CreateEventInput>) {
  const people = await listParticipants(src.id);
  const { event } = await createEvent(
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
  await addInvites(event.id, [...new Set([...people.map((p) => p.email), ...(await listInvites(src.id))])]);
  return event;
}

/** Pairs from the parent event, by email, so they can be avoided once people rejoin. */
export async function parentPairsByEmail(ev: EventRow): Promise<Array<[string, string]>> {
  if (!ev.parent_event_id) return [];
  const prev = await listParticipants(ev.parent_event_id);
  const byId = new Map(prev.map((p) => [p.id, p.email]));
  return prev
    .filter((p) => p.giftee_id && byId.has(p.giftee_id))
    .map((p) => [p.email, byId.get(p.giftee_id!)!] as [string, string]);
}
