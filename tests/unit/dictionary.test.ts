import express from "express";
import { describe, expect, it, vi } from "vitest";
import { DictionaryQuerySchema, DictionaryResponseSchema } from "../../shared/dictionary";
import { requireAppCheck } from "../../server/lib/appCheck";
import { sanitizeQuery } from "../../server/routes/dictionary";

describe("dictionary contracts", () => {
  it("bounds and trims lookup queries", () => {
    expect(DictionaryQuerySchema.parse("  سلام ")).toBe("سلام");
    expect(() => DictionaryQuerySchema.parse("x".repeat(101))).toThrow();
    expect(sanitizeQuery("hello\u0000world")).toBeNull();
  });

  it("rejects malformed API responses", () => {
    expect(() => DictionaryResponseSchema.parse({ query: "سلام", count: 1, entries: [] })).toThrow();
    expect(() => DictionaryResponseSchema.parse({ query: "سلام", count: 0, entries: [] })).not.toThrow();
    expect(() => DictionaryResponseSchema.parse({ query: "سلام", count: -1, entries: [] })).toThrow();
  });
});

describe("dictionary App Check boundary", () => {
  async function request(token?: string, verifier = vi.fn(async () => ({}))) {
    const previous = process.env.REQUIRE_APP_CHECK;
    process.env.REQUIRE_APP_CHECK = "true";
    const app = express();
    app.get("/protected", requireAppCheck(verifier), (_req, res) => res.json({ ok: true }));
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const port = (server.address() as { port: number }).port;
    try {
      return await fetch(`http://127.0.0.1:${port}/protected`, {
        headers: token ? { "X-Firebase-AppCheck": token } : {},
      });
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      if (previous === undefined) delete process.env.REQUIRE_APP_CHECK;
      else process.env.REQUIRE_APP_CHECK = previous;
    }
  }

  it("rejects a missing token before the handler", async () => {
    expect((await request()).status).toBe(401);
  });

  it("rejects an invalid token", async () => {
    const verifier = vi.fn(async () => { throw new Error("invalid"); });
    expect((await request("bad", verifier)).status).toBe(403);
  });

  it("accepts a verified token", async () => {
    expect((await request("valid")).status).toBe(200);
  });
});
