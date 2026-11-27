import test from "node:test";
import assert from "node:assert/strict";
import {
  coach,
  grade,
  validateOutput,
} from "../executas/sofer-sentence-coach/coach.mjs";

test("rejects draft/unknown context before sampling", async () => {
  await assert.rejects(
    coach({ lessonId: "draft", sentenceId: "nope" }, () => {
      throw Error("must not sample");
    }),
    /trusted/,
  );
});
test("bounds learner input and keeps canonical Arabic in the prompt", async () => {
  let prompt = "";
  const result = await coach(
    {
      lessonId: "greetings-1",
      sentenceId: "g1-s1",
      question: "Explain the greeting",
    },
    async (p) => {
      prompt = p;
      return JSON.stringify({
        explanation: "The supplied sentence is a greeting.",
        nextStep: "Read the supplied translation.",
        references: ["g1-s1"],
      });
    },
  );
  assert.match(prompt, /ٱلسَّلَامُ عَلَيْكُمْ/);
  assert.equal(result.source, "anna-host-sampling");
  await assert.rejects(
    coach(
      {
        lessonId: "greetings-1",
        sentenceId: "g1-s1",
        question: "x".repeat(501),
      },
      () => {},
    ),
    /500/,
  );
});
test("rejects invented curriculum references and unexpected fields", () => {
  const good = {
    explanation: "A greeting.",
    nextStep: "Read it aloud.",
    references: ["g1-s1"],
  };
  assert.throws(
    () =>
      validateOutput(
        { ...good, references: ["invented"] },
        "greetings-1",
        "g1-s1",
      ),
    /references/,
  );
  assert.throws(
    () => validateOutput({ ...good, answerKey: 3 }, "greetings-1", "g1-s1"),
    /fields/,
  );
});
test("grades only canonical answers, never sampled text", () => {
  assert.equal(
    grade({ lessonId: "greetings-1", sentenceId: "g1-s1", answerIndex: 0 })
      .correct,
    true,
  );
  assert.equal(
    grade({ lessonId: "greetings-1", sentenceId: "g1-s1", answerIndex: 1 })
      .correct,
    false,
  );
  assert.throws(
    () =>
      grade({ lessonId: "greetings-1", sentenceId: "g1-s1", answerIndex: 99 }),
    /answer/,
  );
});
test("sampling failures are failures, not invented tutor responses", async () => {
  await assert.rejects(
    coach({ lessonId: "greetings-1", sentenceId: "g1-s1" }, async () => {
      throw Error("Host unavailable");
    }),
    /Host unavailable/,
  );
});
