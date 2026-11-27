import { z } from "zod";
z.config({ jitless: true });
export const MessageTextSchema = z
  .string()
  .trim()
  .min(1, "Write a message first.")
  .max(2000, "Keep messages under 2,000 characters.");
const ContactCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{1,128}$/, "Use a valid contact code.");
export function contactPair(
  own: string,
  other: string,
): { id: string; members: string[] } {
  const members = [
    ContactCodeSchema.parse(own),
    ContactCodeSchema.parse(other),
  ].sort();
  if (members[0] === members[1])
    throw new Error("Choose another learner’s contact code.");
  return { id: members.join("."), members };
}
// Adapted from the supplied anonymous-chat-room routes/api.js reply projection.
// Preserve its bounded preview, correct oldest-three to latest-three, and omit
// extra fields rather than carrying credentials or moderation data into the UI.
export function previewReplies<T>(
  replies: Array<{ id: string; text: string; createdAt: T }>,
) {
  return replies
    .slice(-3)
    .map((r) => ({ id: r.id, text: r.text, createdAt: r.createdAt }));
}
