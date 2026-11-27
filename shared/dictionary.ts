import { z } from "zod";

export const DictionaryQuerySchema = z.string().trim().min(1).max(100);

export const DictionaryEntrySchema = z.object({
  arabic: z.string().min(1),
  transliteration: z.string().min(1),
  meaning: z.string().min(1),
  partOfSpeech: z.string().min(1),
  note: z.string().nullable(),
  lexiconVersion: z.number().int().positive(),
});

export const DictionaryResponseSchema = z
  .object({
    query: DictionaryQuerySchema,
    count: z.number().int().nonnegative(),
    entries: z.array(DictionaryEntrySchema).max(20),
  })
  .refine((value) => value.count === value.entries.length, {
    message: "count must equal entries.length",
    path: ["count"],
  });

export type DictionaryEntry = z.infer<typeof DictionaryEntrySchema>;
export type DictionaryResponse = z.infer<typeof DictionaryResponseSchema>;
