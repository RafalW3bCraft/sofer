import { describe, expect, it } from "vitest";
import {
  MessageTextSchema,
  contactPair,
  previewReplies,
} from "../../shared/social";

describe("community and messenger input", () => {
  it("trims messages and rejects blank or oversized text", () => {
    expect(MessageTextSchema.parse(" hello ")).toBe("hello");
    expect(MessageTextSchema.safeParse(" \n ").success).toBe(false);
    expect(MessageTextSchema.safeParse("x".repeat(2001)).success).toBe(false);
  });
  it("makes a stable two-person contact pair and rejects self/path input", () => {
    expect(contactPair("bob", "alice")).toEqual({
      id: "alice.bob",
      members: ["alice", "bob"],
    });
    expect(() => contactPair("alice", "alice")).toThrow();
    expect(() => contactPair("alice", "../users")).toThrow();
  });
  it("adapts the archive reply preview to the latest three without exposing extra fields", () => {
    const replies = Array.from({ length: 5 }, (_, i) => ({
      id: String(i),
      text: "reply",
      createdAt: i,
      secret: "private",
    }));
    expect(previewReplies(replies)).toEqual(
      replies
        .slice(-3)
        .map(({ id, text, createdAt }) => ({ id, text, createdAt })),
    );
  });
});
