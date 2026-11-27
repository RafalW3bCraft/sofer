import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-sofer",
    firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
});
afterAll(async () => {
  await env?.cleanup();
});
const db = (uid: string) => env.authenticatedContext(uid).firestore();
const post = (uid: string) => ({
  authorId: uid,
  authorLabel: "Learner",
  text: "Hello",
  createdAt: serverTimestamp(),
  deleted: false,
});
async function send(uid: string, path: string, extra = {}) {
  const store = db(uid),
    batch = writeBatch(store);
  batch.set(doc(store, path), { ...post(uid), ...extra });
  batch.set(doc(store, "socialRateLimits", uid), {
    sentAt: serverTimestamp(),
    target: path,
  });
  return batch.commit();
}
async function room() {
  const store = db("bob"),
    batch = writeBatch(store);
  batch.set(doc(store, "conversations/alice.bob"), {
    members: ["alice", "bob"],
    createdAt: serverTimestamp(),
  });
  batch.set(doc(store, "socialRateLimits/bob"), {
    sentAt: serverTimestamp(),
    target: "conversations/alice.bob",
  });
  await assertSucceeds(batch.commit());
}
describe("social security boundaries", () => {
  it("allows public thread reads and authenticated owner posts; denies guest/spoofing", async () => {
    await assertSucceeds(send("alice", "communityThreads/thread1"));
    await assertSucceeds(
      getDoc(
        doc(
          env.unauthenticatedContext().firestore(),
          "communityThreads/thread1",
        ),
      ),
    );
    await assertFails(
      setDoc(
        doc(env.unauthenticatedContext().firestore(), "communityThreads/guest"),
        post("guest"),
      ),
    );
    await assertFails(
      send("bob", "communityThreads/spoof", { authorId: "alice" }),
    );
  });
  it("enforces content bounds, immutable authorship and owner-only tombstone deletion", async () => {
    await assertFails(
      send("alice", "communityThreads/long", { text: "x".repeat(2001) }),
    );
    await assertSucceeds(send("alice", "communityThreads/thread1"));
    await assertFails(
      updateDoc(doc(db("bob"), "communityThreads/thread1"), {
        text: "[deleted]",
        deleted: true,
      }),
    );
    await assertFails(
      updateDoc(doc(db("alice"), "communityThreads/thread1"), {
        authorId: "bob",
      }),
    );
    await assertSucceeds(
      updateDoc(doc(db("alice"), "communityThreads/thread1"), {
        text: "[deleted]",
        deleted: true,
      }),
    );
  });
  it("denies rapid repeat posts and replies to missing or deleted threads", async () => {
    await assertSucceeds(send("alice", "communityThreads/thread1"));
    await assertFails(send("alice", "communityThreads/thread2"));
    await assertFails(send("bob", "communityThreads/missing/replies/reply1"));
    await assertSucceeds(
      send("bob", "communityThreads/thread1/replies/reply1"),
    );
    await assertSucceeds(
      updateDoc(doc(db("alice"), "communityThreads/thread1"), {
        text: "[deleted]",
        deleted: true,
      }),
    );
    await assertFails(send("carol", "communityThreads/thread1/replies/reply2"));
  });
  it("restricts conversations and messages to members including queries", async () => {
    await room();
    await assertSucceeds(
      send("alice", "conversations/alice.bob/messages/message1"),
    );
    await assertSucceeds(
      getDoc(doc(db("bob"), "conversations/alice.bob/messages/message1")),
    );
    await assertFails(
      getDoc(doc(db("carol"), "conversations/alice.bob/messages/message1")),
    );
    await assertFails(
      send("carol", "conversations/alice.bob/messages/message2"),
    );
    await assertFails(getDocs(collection(db("alice"), "conversations")));
    await assertSucceeds(
      getDocs(
        query(
          collection(db("alice"), "conversations"),
          where("members", "array-contains", "alice"),
          limit(30),
        ),
      ),
    );
    await assertFails(
      updateDoc(doc(db("alice"), "conversations/alice.bob"), {
        members: ["alice", "carol"],
      }),
    );
  });
  it("blocks both directions until the blocker unblocks; protects block ownership", async () => {
    await room();
    await assertSucceeds(
      setDoc(doc(db("bob"), "conversations/alice.bob/blocks/bob"), {
        createdAt: serverTimestamp(),
      }),
    );
    await assertFails(
      send("alice", "conversations/alice.bob/messages/blocked"),
    );
    const store = db("alice"),
      reverse = writeBatch(store);
    reverse.set(doc(store, "conversations/bob.alice"), {
      members: ["bob", "alice"],
      createdAt: serverTimestamp(),
    });
    reverse.set(doc(store, "socialRateLimits/alice"), {
      sentAt: serverTimestamp(),
      target: "conversations/bob.alice",
    });
    await assertFails(reverse.commit());
    await assertFails(
      deleteDoc(doc(db("alice"), "conversations/alice.bob/blocks/bob")),
    );
    await assertSucceeds(
      deleteDoc(doc(db("bob"), "conversations/alice.bob/blocks/bob")),
    );
    await assertSucceeds(
      send("alice", "conversations/alice.bob/messages/allowed"),
    );
  });
  it("keeps reports private and denies membership escalation", async () => {
    await assertSucceeds(send("alice", "communityThreads/thread1"));
    const ref = doc(db("bob"), "communityThreads/thread1/reports/bob");
    await assertSucceeds(
      setDoc(ref, { reason: "Please review", createdAt: serverTimestamp() }),
    );
    await assertFails(
      getDoc(doc(db("alice"), "communityThreads/thread1/reports/bob")),
    );
    await assertFails(
      setDoc(doc(db("alice"), "conversations/alice.bob"), {
        members: ["bob", "carol"],
        createdAt: serverTimestamp(),
      }),
    );
  });
});
