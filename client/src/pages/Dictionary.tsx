import { type FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { DictionaryEntry } from "../../../shared/dictionary";
import { lookupDictionary } from "../lib/dictionary";

export default function Dictionary() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function search(value: string) {
    setLoading(true);
    setError("");
    try {
      const result = await lookupDictionary(value);
      setEntries(result.entries);
      setSearched(true);
      setParams({ q: result.query }, { replace: true });
    } catch (cause) {
      setEntries([]);
      setSearched(true);
      setError(cause instanceof Error ? cause.message : "Dictionary lookup failed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initial) void search(initial);
    // Run once for a deep-linked query. Subsequent searches update the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) void search(query);
  }

  return (
    <section className="page dictionary-page">
      <p className="eyebrow">Reviewed starter lexicon</p>
      <h1>Dictionary</h1>
      <p>
        Search Arabic, transliteration, or English. Results come only from Sofer’s
        reviewed beginner lessons; this is not a complete Arabic dictionary.
      </p>
      <form className="dictionary-search" onSubmit={submit}>
        <label htmlFor="dictionary-query">Word or meaning</label>
        <div className="dictionary-search__row">
          <input
            id="dictionary-query"
            value={query}
            maxLength={100}
            autoComplete="off"
            placeholder="سلام, as-salamu, or peace"
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="btn btn--primary" disabled={loading || !query.trim()}>
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </form>
      {loading && <p role="status">Searching the reviewed lexicon…</p>}
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {!loading && searched && !error && entries.length === 0 && (
        <p className="social-empty">No reviewed entry matched this search.</p>
      )}
      <div className="dictionary-results" aria-live="polite">
        {entries.map((entry) => (
          <article className="settings-card dictionary-entry" key={`${entry.lexiconVersion}:${entry.arabic}`}>
            <div>
              <h2 lang="ar" dir="rtl">{entry.arabic}</h2>
              <p className="token-panel__translit">{entry.transliteration}</p>
            </div>
            <div>
              <strong>{entry.meaning}</strong>
              <p>{entry.partOfSpeech}</p>
              {entry.note && <small>{entry.note}</small>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
