import "server-only";
import { createClient, type Client, type InArgs, type InStatement } from "@libsql/client";
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";

/**
 * Storage is SQLite through libSQL: a local file in development, and a hosted Turso
 * database in production (set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN).
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  admin_token TEXT NOT NULL,
  name TEXT NOT NULL,
  occasion TEXT NOT NULL,
  budget INTEGER NOT NULL,
  currency TEXT NOT NULL,
  exchange_date TEXT NOT NULL,
  join_deadline TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'in_person',
  status TEXT NOT NULL DEFAULT 'open',
  avoid_same_team INTEGER NOT NULL DEFAULT 1,
  brand_name TEXT NOT NULL DEFAULT '',
  brand_logo TEXT NOT NULL DEFAULT '',
  brand_color TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  parent_event_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  team TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  fun_fact TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '🦊',
  wishlist TEXT NOT NULL DEFAULT '{}',
  giftee_id TEXT,
  guess_id TEXT,
  gift_status TEXT NOT NULL DEFAULT 'none',
  joined_at TEXT NOT NULL,
  wishlist_at TEXT,
  UNIQUE (event_id, email)
);

CREATE TABLE IF NOT EXISTS exclusions (
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  a_id TEXT NOT NULL,
  b_id TEXT NOT NULL,
  one_way INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (event_id, a_id, b_id)
);

CREATE TABLE IF NOT EXISTS invites (
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (event_id, email)
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  santa_id TEXT NOT NULL,
  from_role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_thread ON messages (event_id, santa_id, created_at);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hints (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  santa_id TEXT NOT NULL,
  body TEXT NOT NULL,
  ai INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
`;

declare global {
  var __wraptDb: { client: Client; ready: Promise<void> } | undefined;
}

function connect() {
  const remote = process.env.TURSO_DATABASE_URL;
  let url = remote;
  if (!url) {
    const file = process.env.WRAPT_DB ?? path.join(process.cwd(), ".data", "wrapt.db");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    url = `file:${file}`;
  }
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  const ready = (async () => {
    if (!remote) await client.execute("PRAGMA journal_mode = WAL");
    await client.executeMultiple(SCHEMA);
    await migrate(client);
  })();
  return { client, ready };
}

/** Additive column migrations for databases created by earlier versions. */
async function migrate(c: Client) {
  const cols = (await c.execute("PRAGMA table_info(events)")).rows.map((r) => String(r.name));
  if (!cols.includes("owner_id")) await c.execute("ALTER TABLE events ADD COLUMN owner_id TEXT");
  await c.execute("CREATE INDEX IF NOT EXISTS events_owner ON events (owner_id, created_at)");
}

/** One client per server process (survives dev hot reloads); the schema is applied once. */
async function client(): Promise<Client> {
  globalThis.__wraptDb ??= connect();
  try {
    await globalThis.__wraptDb.ready;
  } catch (e) {
    globalThis.__wraptDb = undefined; // retry the connection on the next request
    throw e;
  }
  return globalThis.__wraptDb.client;
}

type Arg = string | number | null;

/** Per-request database timing, reported in the Server-Timing response header. */
export const dbTiming = new AsyncLocalStorage<{ n: number; ms: number }>();

async function timed<T>(work: () => Promise<T>): Promise<T> {
  const t = dbTiming.getStore();
  const start = performance.now();
  try {
    return await work();
  } finally {
    if (t) {
      t.n += 1;
      t.ms += performance.now() - start;
    }
  }
}

/** Turns libSQL rows into plain objects keyed by column name. */
function plain<T>(rs: { columns: string[]; rows: ArrayLike<unknown>[] }): T[] {
  return rs.rows.map((r) => Object.fromEntries(rs.columns.map((c, i) => [c, r[i]])) as T);
}

export async function all<T>(sql: string, ...args: Arg[]): Promise<T[]> {
  const c = await client();
  return plain<T>(await timed(() => c.execute({ sql, args: args as InArgs })));
}

export async function get<T>(sql: string, ...args: Arg[]): Promise<T | null> {
  return (await all<T>(sql, ...args))[0] ?? null;
}

export async function run(sql: string, ...args: Arg[]): Promise<void> {
  const c = await client();
  await timed(() => c.execute({ sql, args: args as InArgs }));
}

/** Runs statements together in one write transaction: all succeed or none do. */
export async function batch(stmts: Array<[string, ...Arg[]]>): Promise<void> {
  if (!stmts.length) return;
  const c = await client();
  await timed(() =>
    c.batch(
      stmts.map(([sql, ...args]) => ({ sql, args: args as InArgs }) satisfies InStatement),
      "write",
    ),
  );
}
