import { useEffect, useRef, useState } from "react";
import type { Lesson, Sentence, Token } from "../../../shared/schemas";
import { explainWithAi, getDeviceModelStatus } from "../lib/ai";
import type { Focus } from "../lib/reading/runtime";

export default function ReadingCoach({ lesson, sentence, token }: {
  lesson: Lesson; sentence: Sentence; token: Token;
}) {
  const current = useRef<AbortController | null>(null);
  const [output, setOutput] = useState<{source: string; text: string; example?: Token} | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  async function run(focus: Focus) {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const signal = controller.signal;
    setOutput({ source: "", text: "Reading the lesson…" });
    try {
      const { loadReading, readWord } = await import("../lib/reading/runtime");
      const graph = await loadReading(signal);
      const { evidence, example, request } = readWord(graph, lesson, sentence, token, focus);
      if (signal.aborted) return;
      if (focus === "compare" && !example) {
        setOutput({ source: evidence, text: "No other word of this type appears in this lesson." });
        return;
      }
      const fallback = "Showing lesson notes. The on-device model is unavailable.";
      setOutput({ source: evidence, example, text: "Checking the on-device tutor…" });
      try {
        const status = await getDeviceModelStatus();
        if (signal.aborted) return;
        const result = status.kind === "ready" ? await explainWithAi(request, signal) : null;
        if (!signal.aborted) setOutput({ source: evidence, example,
          text: result?.kind === "ok" && result.response.inferenceSource === "on_device"
            ? "On-device AI · " + result.response.explanation : fallback });
      } catch {
        if (!signal.aborted) setOutput({ source: evidence, example, text: fallback });
      }
    } catch {
      if (!signal.aborted) setOutput({ source: "", text: "Reading coach unavailable. Word notes are still available below." });
    }
  }
  return <details className="question">
    <summary>Reading coach · <bdi lang="ar" dir="rtl">{token.arabic}</bdi></summary>
    <p>Check a word against this lesson. AI explanations use an installed device model only.</p>
    <button className="btn" type="button" onClick={() => void run("meaning")}>Meaning</button>{" "}
    <button className="btn" type="button" onClick={() => void run("grammar")}>Grammar</button>{" "}
    <button className="btn" type="button" onClick={() => void run("compare")}>Compare words</button>
    <div role="status" aria-live="polite">
      {output?.source && <p><strong>Lesson note</strong> · {output.source}</p>}
      {output?.example && <p><bdi lang="ar" dir="rtl">{output.example.arabic}</bdi> · {output.example.meaning}</p>}
      {output && <p>{output.text}</p>}
    </div>
  </details>;
}
