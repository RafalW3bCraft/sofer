import { index, integer, pgTable, text } from "drizzle-orm/pg-core";

/** Versioned starter lexicon seeded only from the three reviewed lessons. */
export const lexiconEntries = pgTable(
  "lexicon_entries",
  {
    id: text("id").primaryKey(),
    lexiconVersion: integer("lexicon_version").notNull(),
    arabic: text("arabic").notNull(),
    transliteration: text("transliteration").notNull(),
    meaning: text("meaning").notNull(),
    partOfSpeech: text("part_of_speech").notNull(),
    note: text("note"),
  },
  (table) => [
    index("lexicon_arabic").on(table.arabic),
    index("lexicon_transliteration").on(table.transliteration),
    index("lexicon_meaning").on(table.meaning),
  ],
);
