import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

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
  var __wraptDb: DatabaseSync | undefined;
}

function open(): DatabaseSync {
  const file = process.env.WRAPT_DB ?? path.join(process.cwd(), ".data", "wrapt.db");
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  migrate(db);
  return db;
}

/** Additive column migrations for databases created by earlier versions. */
function migrate(db: DatabaseSync) {
  const cols = (db.prepare("PRAGMA table_info(events)").all() as Array<{ name: string }>).map((c) => c.name);
  if (!cols.includes("owner_id")) db.exec("ALTER TABLE events ADD COLUMN owner_id TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS events_owner ON events (owner_id, created_at)");
}

/** One connection per server process (survives dev hot reloads). */
export function db(): DatabaseSync {
  globalThis.__wraptDb ??= open();
  return globalThis.__wraptDb;
}

export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN");
  try {
    const out = fn();
    d.exec("COMMIT");
    return out;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}
