import { sql } from "drizzle-orm";
import lessonsData from "../../client/src/content/lessons.json" with { type: "json" };
import { closeDb, getDb } from "./index.js";
import { lexiconEntries } from "./schema.js";

export const LEXICON_VERSION = 1;
export const REVIEWED_LESSON_IDS = new Set(["greetings-1", "numbers-1", "directions-1"]);

export async function seedLexicon(): Promise<number> {
  const db = getDb();
  if (!db) throw new Error("Database configuration is missing.");

  const seen = new Map<string, { transliteration: string; meaning: string; partOfSpeech: string }>();
  for (const lesson of lessonsData.lessons) {
    if (!REVIEWED_LESSON_IDS.has(lesson.id)) continue;
    for (const sentence of lesson.sentences) {
      for (const token of sentence.tokens) {
        if (token.partOfSpeech === "punct" || seen.has(token.arabic)) continue;
        seen.set(token.arabic, {
          transliteration: token.transliteration,
          meaning: token.meaning,
          partOfSpeech: token.partOfSpeech,
        });
      }
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(lexiconEntries).where(sql`${lexiconEntries.lexiconVersion} = ${LEXICON_VERSION}`);
    const values = [...seen].map(([arabic, entry], index) => ({
      id: `v${LEXICON_VERSION}:${index}`,
      lexiconVersion: LEXICON_VERSION,
      arabic,
      ...entry,
      note: "From Sofer's three reviewed beginner lessons (lexicon v1).",
    }));
    if (values.length > 0) await tx.insert(lexiconEntries).values(values);
  });

  return seen.size;
}

const isDirect = (process.argv[1] ?? "").endsWith("seed-lexicon.ts") ||
  (process.argv[1] ?? "").endsWith("seed-lexicon.js");
if (isDirect) {
  seedLexicon()
    .then((count) => console.log(`seeded ${count} lexicon entries (version ${LEXICON_VERSION})`))
    .finally(closeDb);
}
