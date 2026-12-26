import { afterEach, expect, it, vi } from "vitest";
import { LessonsFileSchema, TutorRequestSchema } from "../../shared/schemas";
import lessons from "../../client/src/content/lessons.json";
import graph from "../../client/public/reading.network.json";
import manifest from "../../client/public/agent-manifest.json";
import { readWord, loadReading } from "../../client/src/lib/reading/runtime";

const file = LessonsFileSchema.parse(lessons);
const first = file.lessons[0]!;
const sentence = first.sentences[0]!;
const token = sentence.tokens[0]!;
afterEach(() => vi.unstubAllGlobals());

for (const lesson of file.lessons) {
  it("checks every word in " + lesson.id, () => {
    for (const s of lesson.sentences) for (const t of s.tokens) {
      for (const task of ["meaning", "grammar", "compare"] as const) {
        if (lesson.reviewStatus === "draft") {
          expect(() => readWord(graph, lesson, s, t, task)).toThrow();
          continue;
        }
        const result = readWord(graph, lesson, s, t, task);
        const request = TutorRequestSchema.parse(result.request);
        expect(request.inferenceMode).toBe("only_on_device");
        expect(request.context).not.toHaveProperty("correctAnswer");
        expect(request.context).not.toHaveProperty("quizOptions");
        expect(request.context).not.toHaveProperty("quizQuestion");
        expect(request.context.selectedArabic).toBe(t.arabic);
        expect(result.evidence).toBe(task === "grammar" ? t.grammarNote : t.meaning);
        if (result.example) {
          expect(result.example.partOfSpeech).toBe(t.partOfSpeech);
          expect(result.example.arabic).not.toBe(t.arabic);
        }
      }
    }
  });
}
it("never reads an unrelated token", () => {
  expect(() => readWord(graph, first, sentence, {...token}, "meaning")).toThrow();
});
it("refuses an unbound read action", () => {
  const modified = {...graph, tools: graph.tools.filter(t => t.name !== "website_read_word")};
  expect(() => readWord(modified, first, sentence, token, "grammar")).toThrow();
});
it("refuses duplicate agents", () => {
  const modified = {tools: [...graph.tools, graph.tools[0]!]};
  expect(() => readWord(modified, first, sentence, token, "compare")).toThrow();
});
it("allows only the configured static resources without credentials", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(manifest)).mockResolvedValueOnce(Response.json(graph));
  vi.stubGlobal("fetch", fetcher);
  expect(await loadReading(new AbortController().signal)).toEqual(graph);
  expect(fetcher.mock.calls.map(([path]) => path)).toEqual(["/agent-manifest.json", "/reading.network.json"]);
  for (const [,init] of fetcher.mock.calls) {
    expect(init).toMatchObject({mode: "same-origin", credentials: "omit", redirect: "error"});
  }
});
it("refuses a substituted graph instead of contacting it", async () => {
  const other = {...manifest, networks: [{...manifest.networks[0], hocon: "https://example.org/x"}]};
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(other));
  vi.stubGlobal("fetch", fetcher);
  await expect(loadReading(new AbortController().signal)).rejects.toThrow();
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it("stops on a missing manifest", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response(null, {status: 404})));
  await expect(loadReading(new AbortController().signal)).rejects.toThrow();
});
