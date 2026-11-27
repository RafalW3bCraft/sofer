#!/usr/bin/env node
/**
 * Minimal stdio Executa plugin scaffold (Node.js).
 *
 * Reads one JSON-RPC envelope per line on stdin, writes responses on
 * stdout. Implements the v2 `initialize` handshake declaring sampling
 * capability so the host can forward reverse-RPC calls.
 */

import { createInterface } from "node:readline";
import { randomUUID } from "node:crypto";
import process from "node:process";
import { coach, grade } from "./coach.mjs";

const MANIFEST = {
  // The manifest no longer declares a top-level `name`; the plugin's
  // identity is the server-assigned tool_id (resolved from the on-disk
  // shim name), not a self-declared manifest name.
  display_name: "Sofer Sentence Coach",
  version: "0.1.0",
  description:
    "Grounded Arabic coaching through Anna host sampling, with deterministic comprehension checks.",
  host_capabilities: ["llm.sample"],
  tools: [
    {
      name: "coach",
      description: "Explain a trusted sentence using host AI.",
      parameters: [
        {
          name: "lessonId",
          type: "string",
          required: true,
          description: "Canonical lesson ID",
        },
        {
          name: "sentenceId",
          type: "string",
          required: true,
          description: "Canonical sentence ID",
        },
        {
          name: "question",
          type: "string",
          required: false,
          description: "Learner question, at most 500 characters",
        },
      ],
    },
    {
      name: "grade",
      description: "Check a canonical comprehension answer without AI grading.",
      parameters: [
        {
          name: "lessonId",
          type: "string",
          required: true,
          description: "Canonical lesson ID",
        },
        {
          name: "sentenceId",
          type: "string",
          required: true,
          description: "Canonical sentence ID",
        },
        {
          name: "answerIndex",
          type: "integer",
          required: true,
          description: "Zero-based answer choice",
        },
      ],
    },
  ],
};

const pending = new Map(); // reverse-RPC id -> {resolve, reject}

function write(env) {
  process.stdout.write(`${JSON.stringify(env)}\n`);
}

function requestSampling(prompt) {
  return new Promise((resolve, reject) => {
    const id = randomUUID();
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("Host sampling timed out."));
    }, 45000);
    pending.set(id, {
      resolve: (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    });
    write({
      jsonrpc: "2.0",
      id,
      method: "sampling/createMessage",
      params: {
        messages: [{ role: "user", content: { type: "text", text: prompt } }],
        maxTokens: 450,
      },
    });
  });
}

async function invoke(method, args) {
  try {
    if (method === "coach")
      return {
        success: true,
        data: await coach(
          args,
          async (prompt) => (await requestSampling(prompt))?.content?.text,
        ),
      };
    if (method === "grade") return { success: true, data: grade(args) };
    return { success: false, error: "Unknown tool method." };
  } catch {
    return {
      success: false,
      error:
        "The coach could not complete this request. Check your selection and try again; curated learning remains available.",
    };
  }
}

async function dispatch(env) {
  const { method, id, params = {} } = env;
  try {
    let result;
    if (method === "initialize") {
      result = {
        protocolVersion: "2.0",
        server_info: { name: MANIFEST.display_name, version: MANIFEST.version },
        capabilities: { sampling: {} },
      };
    } else if (method === "describe") {
      result = MANIFEST;
    } else if (method === "health") {
      result = { status: "ready" };
    } else if (method === "invoke") {
      result = await invoke(params.tool, params.arguments ?? {});
    } else {
      throw Object.assign(new Error(`unknown rpc: ${method}`), {
        code: -32601,
      });
    }
    write({ jsonrpc: "2.0", id, result });
  } catch (e) {
    write({
      jsonrpc: "2.0",
      id,
      error: { code: e.code ?? -32000, message: e.message },
    });
  }
}

function handleLine(line) {
  const env = JSON.parse(line);
  // Response to one of our reverse-RPC requests?
  if (env.method == null && pending.has(env.id)) {
    const { resolve, reject } = pending.get(env.id);
    pending.delete(env.id);
    if (env.error) reject(new Error(env.error.message));
    else resolve(env.result);
    return;
  }
  // Host → plugin request.
  if (env.method) {
    void dispatch(env);
  }
}

createInterface({ input: process.stdin }).on("line", (raw) => {
  const line = raw.trim();
  if (!line) return;
  try {
    handleLine(line);
  } catch (e) {
    process.stderr.write("Invalid JSON-RPC input.\n");
  }
});
