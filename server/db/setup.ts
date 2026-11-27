import { sql } from "drizzle-orm";
import { closeDb, getDb } from "./index.js";
import { seedLexicon } from "./seed-lexicon.js";

export async function setupDictionary(): Promise<number> {
  const db = getDb();
  if (!db) throw new Error("Database configuration is missing.");
  await db.execute(sql`
    create table if not exists lexicon_entries (
      id text primary key,
      lexicon_version integer not null,
      arabic text not null,
      transliteration text not null,
      meaning text not null,
      part_of_speech text not null,
      note text
    )
  `);
  await db.execute(sql`create index if not exists lexicon_arabic on lexicon_entries (arabic)`);
  await db.execute(sql`create index if not exists lexicon_transliteration on lexicon_entries (transliteration)`);
  await db.execute(sql`create index if not exists lexicon_meaning on lexicon_entries (meaning)`);
  const count = await seedLexicon();
  const runtimeUser = process.env.RUNTIME_DB_USER;
  if (runtimeUser) {
    if (!/^[a-z_][a-z0-9_]{0,62}$/u.test(runtimeUser)) {
      throw new Error("RUNTIME_DB_USER is not a valid PostgreSQL identifier.");
    }
    await db.execute(sql.raw(`grant usage on schema public to ${runtimeUser}`));
    await db.execute(sql.raw(`revoke all on lexicon_entries from ${runtimeUser}`));
    await db.execute(sql.raw(`grant select on lexicon_entries to ${runtimeUser}`));
  }
  return count;
}

const isDirect = (process.argv[1] ?? "").endsWith("setup.ts") ||
  (process.argv[1] ?? "").endsWith("setup.js");
if (isDirect) {
  setupDictionary()
    .then((count) => console.log(`dictionary schema ready; seeded ${count} reviewed entries`))
    .finally(closeDb);
}
