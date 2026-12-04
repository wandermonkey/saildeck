import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "@/lib/admin/password";

/**
 * Booking database.
 *
 * libSQL is SQLite with a network mode, so the same code runs against a
 * local file in development (`.data/booking.db`, created automatically,
 * gitignored) and against Turso in production. Vercel's filesystem is
 * read-only and per-request, so production MUST have TURSO_DATABASE_URL set
 * — without it, bookings and the availability calendar would vanish, and we
 * refuse rather than pretend to save.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS bookings (
  id                   TEXT PRIMARY KEY,
  yacht_slug           TEXT NOT NULL,
  yacht_name           TEXT NOT NULL,
  booking_date         TEXT NOT NULL,
  slot_id              TEXT NOT NULL,
  slot_start           TEXT NOT NULL,
  slot_end             TEXT NOT NULL,
  base_price           INTEGER NOT NULL,
  slot_price           INTEGER NOT NULL,
  addons_json          TEXT NOT NULL DEFAULT '[]',
  addons_total         INTEGER NOT NULL DEFAULT 0,
  comment              TEXT NOT NULL DEFAULT '',
  total_price          INTEGER NOT NULL,
  deposit_amount       INTEGER NOT NULL DEFAULT 0,
  balance_amount       INTEGER NOT NULL DEFAULT 0,
  customer_name        TEXT NOT NULL DEFAULT '',
  customer_phone       TEXT NOT NULL DEFAULT '',
  customer_email       TEXT NOT NULL DEFAULT '',
  status               TEXT NOT NULL,
  hold_expires_at      INTEGER,
  razorpay_order_id    TEXT NOT NULL DEFAULT '',
  razorpay_payment_id  TEXT NOT NULL DEFAULT '',
  source               TEXT NOT NULL DEFAULT 'website',
  created_by_admin_id  TEXT NOT NULL DEFAULT '',
  block_reason         TEXT NOT NULL DEFAULT '',
  created_at           INTEGER NOT NULL,
  updated_at           INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bookings_yacht_date ON bookings (yacht_slug, booking_date);
CREATE INDEX IF NOT EXISTS bookings_status ON bookings (status);

CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);

-- Yachts and experiences ("products"), edited from /admin/catalog and served
-- to the website and the mobile app. Each row's full record lives in data
-- as JSON, in the same shape as the Yacht / Product types in src/data.
CREATE TABLE IF NOT EXISTS catalog_items (
  kind        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  hidden      INTEGER NOT NULL DEFAULT 0,
  data        TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  updated_by  TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (kind, slug)
);

-- One row per kind once it has been filled from the src/data seed files, so
-- the seed runs exactly once and never brings back something an admin hid.
CREATE TABLE IF NOT EXISTS catalog_seed (
  kind       TEXT PRIMARY KEY,
  seeded_at  INTEGER NOT NULL
);
`;

let ready: Promise<Client> | null = null;

function connect(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  if (url) return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

  if (process.env.VERCEL) {
    throw new Error(
      "TURSO_DATABASE_URL is not set. Bookings cannot be stored on Vercel's filesystem — see .env.example → Booking system."
    );
  }

  const dir = path.join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  return createClient({ url: `file:${path.join(dir, "booking.db")}` });
}

/** Connects once per server instance and makes sure the tables exist. */
export function db(): Promise<Client> {
  if (!ready) {
    ready = (async () => {
      const client = connect();
      if (!process.env.TURSO_DATABASE_URL) {
        // A local SQLite file is shared by every process on the machine —
        // `next build` alone runs several page-data workers at once, all
        // creating and seeding a fresh file together. Without a busy
        // timeout SQLite fails the losers with SQLITE_BUSY instead of making
        // them wait; WAL lets readers carry on while one of them writes.
        await client.execute("PRAGMA busy_timeout = 15000");
        await client.execute("PRAGMA journal_mode = WAL");
      }
      await client.executeMultiple(SCHEMA);
      // A failure here must never take the site (or the build) down with it.
      await ensureEnvAdmin(client).catch((err) => console.error("Could not set the admin login from ADMIN_USERNAME / ADMIN_PASSWORD:", err));
      return client;
    })();
    // A failed connect should be retried on the next request, not cached.
    ready.catch(() => (ready = null));
  }
  return ready;
}

/**
 * Creates or resets one admin login from the ADMIN_USERNAME and
 * ADMIN_PASSWORD settings, so a host with no terminal (Hostinger's web-app
 * plan) can still get its first admin, or recover a forgotten password,
 * by editing two settings in its control panel. Runs once per server start;
 * does nothing when either setting is missing.
 *
 * While both are set, that account's password always matches ADMIN_PASSWORD
 * — a password changed any other way is reset on the next restart. Remove
 * the settings to stop that.
 */
async function ensureEnvAdmin(client: Client) {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return;
  if (password.length < 8) {
    console.warn("ADMIN_PASSWORD is shorter than 8 characters, so the admin login was not created or reset.");
    return;
  }

  const res = await client.execute({
    sql: `SELECT password_hash, password_salt FROM admin_users WHERE username = ?`,
    args: [username],
  });
  const row = res.rows[0];
  if (row && verifyPassword(password, String(row.password_hash), String(row.password_salt))) return;

  // One upsert rather than check-then-insert: `next build` runs several
  // workers at once, and each of them gets here at the same moment.
  const { hash, salt } = hashPassword(password);
  await client.execute({
    sql: `INSERT INTO admin_users (id, username, password_hash, password_salt, created_at) VALUES (?,?,?,?,?)
          ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash, password_salt = excluded.password_salt`,
    args: [randomUUID(), username, hash, salt, Date.now()],
  });
  console.log(`Admin login "${username}" set from ADMIN_USERNAME / ADMIN_PASSWORD.`);
}
