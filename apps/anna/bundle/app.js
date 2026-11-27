const el = (id) => document.getElementById(id);
const TOOL_ID = "tool-dev-sofer-sentence-coach";
const STORAGE_KEY = "sofer:practice:v1";
let anna,
  lessons = [],
  progress = {},
  busy = false,
  graded = false;
const current = () => ({
  lessonId: el("lesson").value,
  sentenceId: el("sentence").value,
});
const selected = () =>
  lessons
    .find((l) => l.id === el("lesson").value)
    ?.sentences.find((s) => s.id === el("sentence").value);
function option(value, text) {
  const n = document.createElement("option");
  n.value = value;
  n.textContent = text;
  return n;
}
function renderProgress() {
  const items = Object.values(progress);
  el("progress").textContent = items.length
    ? `${items.length} sentence${items.length === 1 ? "" : "s"} practised; ${items.filter((x) => x.correct === true).length} most recent answers correct.`
    : "No saved practice yet.";
}
function lock(value) {
  busy = value;
  for (const id of [
    "ask",
    "check",
    "clear",
    "confirm-clear",
    "cancel-clear",
    "lesson",
    "sentence",
  ])
    el(id).disabled =
      value || (!anna && ["ask", "check", "clear"].includes(id));
  if (graded) el("check").disabled = true;
}
function renderSentence() {
  const s = selected();
  if (!s) return;
  graded = false;
  lock(false);
  el("arabic").textContent = s.arabic;
  el("translation").textContent = s.english;
  el("coach-output").hidden = true;
  el("coach-error").textContent = "";
  el("feedback").textContent = "";
  el("question").value = "";
  const tokens = el("tokens");
  tokens.replaceChildren();
  for (const t of s.tokens) {
    const term = document.createElement("dt"),
      meaning = document.createElement("dd");
    term.lang = "ar";
    term.dir = "rtl";
    term.textContent = t.arabic;
    meaning.textContent = t.meaning;
    tokens.append(term, meaning);
  }
  el("prompt").textContent = s.question.prompt;
  el("answers")
    .querySelectorAll("label")
    .forEach((n) => n.remove());
  s.question.options.forEach((text, index) => {
    const label = document.createElement("label"),
      radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = String(index);
    radio.required = true;
    label.append(radio, document.createTextNode(text));
    el("answers").append(label);
  });
}
function renderLesson() {
  el("sentence").replaceChildren(
    ...lessons
      .find((l) => l.id === el("lesson").value)
      .sentences.map((s, i) => option(s.id, `Sentence ${i + 1}`)),
  );
  renderSentence();
}
async function invoke(method, args) {
  const result = await anna.tools.invoke({ tool_id: TOOL_ID, method, args });
  if (result?.success === false)
    throw Error("The coach could not complete this request.");
  return result?.data ?? result;
}
function validProgress(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const ids = new Set(lessons.flatMap((l) => l.sentences.map((s) => s.id)));
  return Object.fromEntries(
    Object.entries(value)
      .filter(
        ([id, v]) =>
          ids.has(id) &&
          v &&
          typeof v.correct === "boolean" &&
          typeof v.at === "string",
      )
      .map(([id, v]) => [id, { correct: v.correct, at: v.at }]),
  );
}
async function save() {
  await anna.storage.set({ key: STORAGE_KEY, value: progress });
}
el("lesson").addEventListener("change", renderLesson);
el("sentence").addEventListener("change", renderSentence);
el("coach-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!anna || busy) return;
  lock(true);
  el("coach-error").textContent = "";
  el("coach-output").hidden = true;
  el("status").textContent = "Asking Anna AI…";
  try {
    const response = await invoke("coach", {
      ...current(),
      question: el("question").value,
    });
    if (
      response?.source !== "anna-host-sampling" ||
      typeof response.explanation !== "string" ||
      typeof response.nextStep !== "string"
    )
      throw Error("Invalid coach response.");
    el("explanation").textContent = response.explanation;
    el("next-step").textContent = response.nextStep;
    el("source").textContent =
      "Generated through Anna host sampling · Check against the supplied curriculum";
    el("coach-output").hidden = false;
    el("status").textContent = "Explanation ready.";
  } catch {
    el("coach-error").textContent =
      "The AI explanation is unavailable or could not be validated. Try again, or use the curated sentence and word meanings.";
    el("status").textContent = "Curated learning remains available.";
  } finally {
    lock(false);
  }
});
el("answer-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!anna || busy || graded) return;
  const checked = document.querySelector("input[name=answer]:checked");
  if (!checked) return;
  lock(true);
  try {
    const result = await invoke("grade", {
      ...current(),
      answerIndex: Number(checked.value),
    });
    if (
      typeof result?.correct !== "boolean" ||
      typeof result.explanation !== "string"
    )
      throw Error("Invalid result.");
    el("feedback").textContent =
      `${result.correct ? "Correct." : "Not quite."} ${result.explanation}`;
    progress[current().sentenceId] = {
      correct: result.correct,
      at: new Date().toISOString(),
    };
    graded = true;
    renderProgress();
    try {
      await save();
    } catch {
      el("status").textContent =
        "Answer checked, but history could not be saved. Keep this window open and retry later.";
    }
  } catch {
    el("feedback").textContent =
      "Could not check this answer. Please try again.";
  } finally {
    lock(false);
  }
});
el("clear").addEventListener("click", () => {
  el("clear-confirm").hidden = false;
});
el("cancel-clear").addEventListener("click", () => {
  el("clear-confirm").hidden = true;
});
el("confirm-clear").addEventListener("click", async () => {
  if (!anna || busy) return;
  el("clear-confirm").hidden = true;
  lock(true);
  const previous = progress;
  progress = {};
  try {
    await save();
    renderProgress();
    el("status").textContent = "Anna practice history cleared.";
  } catch {
    progress = previous;
    el("status").textContent = "History was not cleared. Please retry.";
  } finally {
    lock(false);
  }
});
async function main() {
  try {
    const response = await fetch("./curriculum.json");
    if (!response.ok) throw Error();
    ({ lessons } = await response.json());
    el("lesson").replaceChildren(...lessons.map((l) => option(l.id, l.title)));
    renderLesson();
  } catch {
    el("status").textContent =
      "The curriculum could not be loaded. Reopen the app.";
    return;
  }
  try {
    const { AnnaAppRuntime } = await import(
      "/static/anna-apps/_sdk/latest/index.js"
    );
    anna = await AnnaAppRuntime.connect();
    await anna.window.set_title({ title: "Sofer Sentence Coach" });
    try {
      const stored = await anna.storage.get({ key: STORAGE_KEY });
      progress = validProgress(stored?.value ?? stored);
      renderProgress();
      el("status").textContent =
        "Connected to Anna. Choose a sentence and ask for help.";
    } catch {
      el("status").textContent = "Connected, but saved history is unavailable.";
    }
    lock(false);
  } catch {
    anna = null;
    lock(false);
    el("status").textContent =
      "Open inside Anna to use AI and save practice. This standalone view shows curated curriculum only.";
  }
}
void main();
