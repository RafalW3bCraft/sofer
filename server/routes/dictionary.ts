/** App Check protected lookup against the reviewed, versioned starter lexicon. */
import { Router, type Request, type Response, type NextFunction } from "express";
import { sql } from "drizzle-orm";
import { getDb } from "../db/index.js";
import { lexiconEntries } from "../db/schema.js";
import { DictionaryQuerySchema, DictionaryResponseSchema } from "../../shared/dictionary.js";

const MAX_QUERY_LEN = 100;

// Simple Arabic/Latin sanitization: trim, cap length, strip control chars.
export function sanitizeQuery(raw: unknown): string | null {
  if (typeof raw !== "string" || /[\x00-\x1f\x7f]/u.test(raw)) return null;
  const parsed = DictionaryQuerySchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function createDictionaryRouter(): Router {
  const router = Router();
  const requests = new Map<string, { count: number; resetAt: number }>();
  router.use((req, res, next) => {
    const now = Date.now();
    for (const [key, value] of requests) if (value.resetAt <= now) requests.delete(key);
    const key = req.ip ?? "unknown";
    const current = requests.get(key) ?? { count: 0, resetAt: now + 60_000 };
    if (current.count >= 60 || (!requests.has(key) && requests.size >= 10_000)) {
      res.setHeader("Retry-After", Math.max(1, Math.ceil((current.resetAt - now) / 1000)));
      res.status(429).json({ error: "dictionary_failed", reason: "rate_limited" });
      return;
    }
    current.count += 1;
    requests.set(key, current);
    next();
  });

  router.get("/lookup", async (req: Request, res: Response, next: NextFunction) => {
    try {
    const db = getDb();
    if (!db) {
      res.status(503).json({
        error: "dictionary_failed",
        reason: "feature_unavailable",
        message: "The dictionary is not configured on this server.",
      });
      return;
    }
    const q = sanitizeQuery(req.query.q);
    if (!q) {
      res.status(400).json({
        error: "dictionary_failed",
        reason: "invalid_request",
        message: `Provide ?q= with 1–${MAX_QUERY_LEN} non-control characters.`,
      });
      return;
    }
    // Character normalization only; this is not morphological analysis.
    const DIACRITICS = "\\u064B\\u064C\\u064D\\u064E\\u064F\\u0650\\u0651\\u0652\\u0670";
    const stripDiacritics = (s: string) =>
      s.replace(new RegExp(`[${DIACRITICS}]`, "g"), "");
    const normalizeAlef = (s: string) =>
      s.replace(/[ٱآأإى]/g, "ا");
    const normalize = (s: string) => normalizeAlef(stripDiacritics(s));
    const pattern = `%${normalize(q).replace(/[%_]/g, (m) => `\\${m}`)}%`;
    const rows = await db
      .select({
        arabic: lexiconEntries.arabic,
        transliteration: lexiconEntries.transliteration,
        meaning: lexiconEntries.meaning,
        partOfSpeech: lexiconEntries.partOfSpeech,
        note: lexiconEntries.note,
        lexiconVersion: lexiconEntries.lexiconVersion,
      })
      .from(lexiconEntries)
      .where(
        sql`(
          translate(regexp_replace(${lexiconEntries.arabic}, '[ًٌٍَُِّْٰ]', '', 'g'), 'ٱآأإى', 'ااااا')
            ILIKE ${pattern} ESCAPE '\\'
          OR ${lexiconEntries.transliteration} ILIKE ${pattern} ESCAPE '\\'
          OR ${lexiconEntries.meaning} ILIKE ${pattern} ESCAPE '\\'
        )`
      )
      .limit(20);
    const response = DictionaryResponseSchema.parse({ query: q, count: rows.length, entries: rows });
    res.setHeader("Cache-Control", "private, no-store");
    res.json(response);
    } catch (error) { next(error); }
  });

  return router;
}
