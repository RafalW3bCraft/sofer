import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

test(
  "real plugin speaks native JSON-RPC; sampling response is an explicit test double",
  { timeout: 10000 },
  async () => {
    const child = spawn(
      process.execPath,
      [
        fileURLToPath(
          new URL(
            "../executas/sofer-sentence-coach/plugin.mjs",
            import.meta.url,
          ),
        ),
      ],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    const lines = createInterface({ input: child.stdout })[
      Symbol.asyncIterator
    ]();
    const send = (env) =>
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...env }) + "\n");
    const read = async () => JSON.parse((await lines.next()).value);
    try {
      send({ id: 1, method: "initialize" });
      assert.deepEqual((await read()).result.capabilities, { sampling: {} });
      send({
        id: 2,
        method: "invoke",
        params: {
          tool: "grade",
          arguments: {
            lessonId: "greetings-1",
            sentenceId: "g1-s1",
            answerIndex: 0,
          },
        },
      });
      assert.equal((await read()).result.data.correct, true);
      send({
        id: 3,
        method: "invoke",
        params: {
          tool: "coach",
          arguments: { lessonId: "greetings-1", sentenceId: "g1-s1" },
        },
      });
      const sample = await read();
      assert.equal(sample.method, "sampling/createMessage");
      assert.equal(sample.params.maxTokens, 450);
      assert.match(sample.params.messages[0].content.text, /g1-s1/);
      send({
        id: sample.id,
        result: {
          content: {
            type: "text",
            text: JSON.stringify({
              explanation: "TEST DOUBLE: A greeting.",
              nextStep: "Read the curated meaning.",
              references: ["g1-s1"],
            }),
          },
        },
      });
      const response = await read();
      assert.equal(response.id, 3);
      assert.equal(response.result.success, true);
      assert.match(response.result.data.explanation, /TEST DOUBLE/);
      send({
        id: 4,
        method: "invoke",
        params: {
          tool: "coach",
          arguments: { lessonId: "unknown", sentenceId: "unknown" },
        },
      });
      assert.equal((await read()).result.success, false);
    } finally {
      child.kill();
      await lines.return();
    }
  },
);
