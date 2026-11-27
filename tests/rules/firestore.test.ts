import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";

let env: RulesTestEnvironment;
const state = {
  schemaVersion: 1,
  progress: { schemaVersion: 2, lessons: {}, totalQuestionsAnswered: 0, totalQuestionsCorrect: 0, lastActivityAt: "2026-11-26T00:00:00.000Z" },
  trickyTokens: { schemaVersion: 1, tricky: {} },
  updatedAt: "2026-11-26T00:00:00.000Z",
};
beforeAll(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error("Run npm run test:rules against the isolated demo-sofer emulator.");
  env = await initializeTestEnvironment({ projectId: "demo-sofer", firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") } });
});
beforeEach(async () => { await env.clearFirestore(); });
afterAll(async () => { await env?.cleanup(); });
describe("Firestore ownership and validation", () => {
  it("allows the owner to write, read, update and delete their state", async () => {
    const ref = doc(env.authenticatedContext("alice").firestore(), "users/alice/state/current");
    await assertSucceeds(setDoc(ref, state));
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(updateDoc(ref, { updatedAt: "2026-11-26T01:00:00.000Z" }));
    await assertSucceeds(deleteDoc(ref));
  });
  it("denies guests and other users all access to an owner's state", async () => {
    await env.withSecurityRulesDisabled(async (context) => { await setDoc(doc(context.firestore(), "users/alice/state/current"), state); });
    for (const context of [env.unauthenticatedContext(), env.authenticatedContext("bob")]) {
      const ref = doc(context.firestore(), "users/alice/state/current");
      await assertFails(getDoc(ref));
      await assertFails(setDoc(ref, state));
      await assertFails(deleteDoc(ref));
    }
  });
  it("denies other documents and extra privilege fields", async () => {
    const db = env.authenticatedContext("alice").firestore();
    await assertFails(setDoc(doc(db, "users/alice/state/other"), state));
    await assertFails(setDoc(doc(db, "users/alice/state/current"), { ...state, admin: true }));
    await assertFails(setDoc(doc(db, "users/alice"), { role: "admin" }));
  });
  it("rejects malformed progress on create and update", async () => {
    const ref = doc(env.authenticatedContext("alice").firestore(), "users/alice/state/current");
    await assertFails(setDoc(ref, { ...state, progress: {} }));
    await assertFails(setDoc(ref, { ...state, progress: { ...state.progress, totalQuestionsCorrect: -1 } }));
    await assertSucceeds(setDoc(ref, state));
    await assertFails(updateDoc(ref, { "progress.totalQuestionsAnswered": "untrusted" }));
  });
});
