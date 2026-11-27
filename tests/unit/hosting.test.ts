import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const config = JSON.parse(readFileSync("firebase/firebase.json", "utf8"));
const policy = config.hosting.headers
  .flatMap(
    (entry: { headers: { key: string; value: string }[] }) => entry.headers,
  )
  .find((header: { key: string }) => header.key === "Content-Security-Policy")
  .value as string;

describe("production Content Security Policy", () => {
  it("permits the App Check endpoint shipped by the installed SDK", () => {
    const sdk = readFileSync(
      "client/node_modules/@firebase/app-check/dist/esm/index.esm.js",
      "utf8",
    );
    const endpoint = sdk.match(/const BASE_ENDPOINT = ['"]([^'"]+)/)?.[1];
    expect(endpoint).toBeDefined();
    const connect = policy
      .split(";")
      .find((value) => value.trim().startsWith("connect-src "))!
      .trim()
      .split(/\s+/);
    expect(connect).toContain(new URL(endpoint!).origin);
    expect(connect).toContain("https://firebasevertexai.googleapis.com");
    expect(connect).not.toContain("*");
  });
  it("keeps scripts constrained and disallows inline/eval execution", () => {
    expect(policy).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
  });
});

describe("Firebase Hosting routing", () => {
  it("routes the API to Cloud Run before SPA rewrites", () => {
    expect(config.hosting.rewrites[0]).toEqual({
      source: "/api/**",
      run: { serviceId: "sofer-api", region: "us-central1" },
    });
  });

  it("serves the Dictionary route through the SPA", () => {
    expect(config.hosting.rewrites).toContainEqual({
      source: "/dictionary",
      destination: "/index.html",
    });
  });
});
