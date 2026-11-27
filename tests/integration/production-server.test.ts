/**
 * Production server smoke: build the app with NODE_ENV=production and verify
 * static SPA serving + API 404 behavior end to end. Uses a temporary
 * client/dist fixture so we don't depend on a real build being in place.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";


describe("createApp — production mode", () => {
  let distDir = "";
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(async () => {
    originalEnv = { ...process.env };
    // Reset module cache so we re-import createApp with the new NODE_ENV
    // and the right client/dist path.
    vi.resetModules();
  });

  afterEach(() => {
    process.env = originalEnv;
    if (distDir) {
      rmSync(distDir, { recursive: true, force: true });
      distDir = "";
    }
  });

  async function setupApp() {
    distDir = mkdtempSync(join(tmpdir(), "sofer-prod-"));
    mkdirSync(join(distDir, "assets"), { recursive: true });
    writeFileSync(
      join(distDir, "index.html"),
      "<!doctype html><html><head><title>sofer test</title></head><body><div id=root></div></body></html>"
    );
    writeFileSync(
      join(distDir, "assets", "index-test.js"),
      "/* fake bundle */"
    );

    process.env.NODE_ENV = "production";
    process.env.REQUIRE_APP_CHECK = "true";
    process.env.DATABASE_URL = "";
    const { createApp } = await import("../../server/index");
    const app = createApp({ clientDist: distDir });
    return app;
  }

  it("serves index.html for GET / in production mode", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((r) => server.once("listening", () => r()));
    const port = (server.address() as { port: number }).port;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/text\/html/);
      const html = await res.text();
      expect(html).toContain("sofer test");
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });

  it("serves index.html for SPA deep links", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((r) => server.once("listening", () => r()));
    const port = (server.address() as { port: number }).port;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/lessons/greetings-1`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain("sofer test");
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });

  it("serves assets from the dist directory with the correct content type", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((r) => server.once("listening", () => r()));
    const port = (server.address() as { port: number }).port;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/assets/index-test.js`);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/javascript/);
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });

  it("returns JSON 404 for unknown API routes", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((r) => server.once("listening", () => r()));
    const port = (server.address() as { port: number }).port;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/nonexistent`);
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toMatch(/json/);
      const body = (await res.json()) as { error?: string };
      expect(body.error).toBe("not_found");
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });

  it("reports liveness separately from database readiness", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const port = (server.address() as { port: number }).port;
    try {
      expect((await fetch(`http://127.0.0.1:${port}/api/health`)).status).toBe(200);
      expect((await fetch(`http://127.0.0.1:${port}/api/ready`)).status).toBe(503);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it("requires App Check before dictionary access", async () => {
    const app = await setupApp();
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const port = (server.address() as { port: number }).port;
    try {
      expect((await fetch(`http://127.0.0.1:${port}/api/dictionary/lookup?q=peace`)).status).toBe(401);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});

// vi is imported for the resetModules call above.
import { vi } from "vitest";
