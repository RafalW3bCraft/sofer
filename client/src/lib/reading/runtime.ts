import type { Lesson, Sentence, TutorRequest, Token } from "../../../../shared/schemas";
import { buildTutorContext } from "../ai/contextBuilder";

export type Focus = "meaning" | "grammar" | "compare";
const tasks = {
  meaning: "explain_word", grammar: "simplify_grammar", compare: "contextual_example",
} as const;

export async function loadReading(signal: AbortSignal) {
  const get = async (path: string) => {
    const response = await fetch(path, { signal, mode: "same-origin", credentials: "omit", redirect: "error" });
    if (!response.ok) throw Error("Reading network unavailable");
    return response.json();
  };
  const manifest = await get("/agent-manifest.json");
  if (manifest.networks?.length !== 1 || manifest.networks[0]?.name !== "reading" ||
      manifest.networks[0].hocon !== "./reading.network.json" || manifest.networks[0].front_man !== "guide" ||
      manifest.inference?.mode !== "only_on_device" || manifest.peer_policy?.mode !== "closed") {
    throw Error("Unsupported network");
  }
  return get("/reading.network.json") as Promise<Graph>;
}

interface Graph {
  tools: Array<{name: string; tools?: string[]; instructions?: string; toolbox?: string}>;
}

export function readWord(graph: Graph, lesson: Lesson, sentence: Sentence, token: Token, focus: Focus) {
  if (lesson.reviewStatus === "draft" || !lesson.sentences.includes(sentence) ||
      !sentence.tokens.includes(token) || !Object.hasOwn(tasks, focus)) throw Error("Invalid lesson context");
  const nodes = new Map(graph.tools.map(n => [n.name, n]));
  const agent = nodes.get(focus);
  if (nodes.size !== graph.tools.length || !nodes.get("guide")?.tools?.includes(focus) ||
      !agent?.instructions || typeof agent.instructions !== "string") throw Error("Invalid reading route");
  function allow(action: string) {
    if (!agent?.tools?.includes(action) || nodes.get(action)?.toolbox !== action) throw Error("Missing action");
  }
  allow("website_read_word");
  const evidence = focus === "grammar" ? token.grammarNote : token.meaning;
  let example: Token | undefined;
  if (focus === "compare") {
    allow("website_find_example");
    example = lesson.sentences.flatMap(s => s.tokens)
      .find(t => t.partOfSpeech === token.partOfSpeech && t.arabic !== token.arabic);
  }
  const instruction = agent.instructions + (example ? " Compare with " + example.arabic + " (" + example.meaning + ")." : "");
  // Use only authored context. No account data, progress, learner input or quiz keys.
  const context = buildTutorContext({lesson, sentence, token, submittedQuestion: instruction});
  delete context.quizQuestion;
  delete context.quizOptions;
  delete context.correctAnswer;
  const request: TutorRequest = {
    task: tasks[focus], inferenceMode: "only_on_device", requestId: crypto.randomUUID(), context,
  };
  return { evidence, example, request };
}
