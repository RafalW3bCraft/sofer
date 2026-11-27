/** PostgreSQL connection for the read-only, versioned dictionary lexicon. */
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { sql as drizzleSql } from "drizzle-orm";
import postgres from "postgres";
import * as schema from "./schema.js";

export type Db = PostgresJsDatabase<typeof schema>;

let client: postgres.Sql | null = null;
let db: Db | null = null;

export function getDb(): Db | null {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  const socket = process.env.INSTANCE_UNIX_SOCKET;
  const database = process.env.DB_NAME;
  const username = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  if (!url && !(socket && database && username && password)) return null;
  const options = {
    max: 5,
    connect_timeout: 10,
    idle_timeout: 30,
    onnotice: () => {},
  } as const;
  client = url
    ? postgres(url, options)
    : postgres({
        path: `${socket!}/.s.PGSQL.5432`,
        database: database!,
        user: username!,
        password: password!,
        ...options,
      });
  db = drizzle(client, { schema });
  return db;
}

export async function checkDb(): Promise<boolean> {
  const database = getDb();
  if (!database) return false;
  try {
    await database.execute(drizzleSql`select 1`);
    return true;
  } catch {
    return false;
  }
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.end({ timeout: 5 });
    client = null;
    db = null;
  }
}

/** Test helper: build a Db against an explicit URL (ephemeral Postgres). */
export function createDb(url: string): { db: Db; close: () => Promise<void> } {
  const sql = postgres(url, { max: 2, connect_timeout: 10 });
  const d = drizzle(sql, { schema });
  return { db: d, close: () => sql.end({ timeout: 5 }) };
}
