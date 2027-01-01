import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let _db: ReturnType<typeof drizzle> | null = null;
let _sql: NeonQueryFunction<false, false> | null = null;
let _schemaReady = false;

function connect() {
  if (_db && _sql) return { db: _db, sql: _sql };
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  const sql = neon(url);
  const db = drizzle(sql, { schema });
  _sql = sql;
  _db = db;
  return { db, sql };
}

export function getDb() {
  return connect()?.db ?? null;
}

/** For several statements in one transaction: `sql.transaction([...])`. */
export function getSql() {
  return connect()?.sql ?? null;
}

// Idempotent runtime migration. Runs on first DB use per cold start, so a new
// Neon database "just works" without a manual `db:push`.
//
// Only the finished result is remembered, never the promise: on Cloudflare
// Workers a request must not wait on a database call another request started.
// The statements go to Neon as one transaction, so a cold start costs a single
// round trip.
export async function ensureSchema(): Promise<void> {
  const conn = connect();
  if (!conn) throw new Error("DATABASE_URL not set");
  if (_schemaReady) return;
  const { sql } = conn;
  await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS "roadmap" (
      "id" serial PRIMARY KEY NOT NULL,
      "year" text NOT NULL,
      "title_ar" text NOT NULL,
      "title_en" text NOT NULL,
      "desc_ar" text NOT NULL,
      "desc_en" text NOT NULL,
      "sort_order" integer DEFAULT 0 NOT NULL
    )`,
    sql`CREATE TABLE IF NOT EXISTS "achievements" (
      "id" serial PRIMARY KEY NOT NULL,
      "year" text NOT NULL,
      "title_ar" text NOT NULL,
      "title_en" text NOT NULL,
      "desc_ar" text NOT NULL,
      "desc_en" text NOT NULL,
      "icon" text DEFAULT 'spark' NOT NULL,
      "sort_order" integer DEFAULT 0 NOT NULL
    )`,
    sql`CREATE TABLE IF NOT EXISTS "site_settings" (
      "key" text PRIMARY KEY NOT NULL,
      "value" text NOT NULL
    )`,
    sql`ALTER TABLE "achievements" ADD COLUMN IF NOT EXISTS "image_url" text NOT NULL DEFAULT ''`,
    sql`ALTER TABLE "achievements" ADD COLUMN IF NOT EXISTS "video_url" text NOT NULL DEFAULT ''`,
    sql`ALTER TABLE "achievements" ADD COLUMN IF NOT EXISTS "media" text NOT NULL DEFAULT '[]'`,
    sql`CREATE TABLE IF NOT EXISTS "projects" (
      "id" serial PRIMARY KEY NOT NULL,
      "year" text DEFAULT '' NOT NULL,
      "title_ar" text NOT NULL,
      "title_en" text NOT NULL,
      "desc_ar" text DEFAULT '' NOT NULL,
      "desc_en" text DEFAULT '' NOT NULL,
      "field" text DEFAULT '' NOT NULL,
      "media" text DEFAULT '[]' NOT NULL,
      "sort_order" integer DEFAULT 0 NOT NULL
    )`,
  ]);
  _schemaReady = true;
}
