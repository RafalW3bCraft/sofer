import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentSnapshot,
} from "firebase/firestore";
import { MessageTextSchema, contactPair } from "../../../../shared/social";
import { firebaseAuth } from "./auth";
import { getFirebaseDb } from "./db";
export interface SocialPost {
  id: string;
  text: string;
  authorId: string;
  authorLabel: string;
  createdAt: number;
  deleted: boolean;
}
export interface Conversation {
  id: string;
  members: string[];
}
export function socialError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  if (code.includes("permission-denied"))
    return "This action is unavailable. Check sign-in, wait five seconds between messages, or check whether the conversation is blocked.";
  if (code.includes("unavailable"))
    return "Connection unavailable. Your draft is still here; try again when online.";
  return error instanceof Error && !code
    ? error.message
    : "Could not complete this action. Please try again.";
}
function user() {
  const u = firebaseAuth?.currentUser;
  if (!u) throw new Error("Sign in to participate.");
  return u;
}
function post(snapshot: DocumentSnapshot): SocialPost {
  const d = snapshot.data()!;
  return {
    id: snapshot.id,
    text: String(d.text ?? ""),
    authorId: String(d.authorId ?? ""),
    authorLabel: `Learner ${String(d.authorId ?? "").slice(0, 6)}`,
    createdAt: d.createdAt?.toMillis?.() ?? 0,
    deleted: d.deleted === true,
  };
}
export function watchPosts(
  path: string,
  count: number,
  next: (posts: SocialPost[]) => void,
  fail: (e: unknown) => void,
) {
  return onSnapshot(
    query(
      collection(getFirebaseDb(), path),
      orderBy("createdAt", "desc"),
      limit(count),
    ),
    (s) => next(s.docs.map(post)),
    fail,
  );
}
export function watchThread(
  id: string,
  next: (p: SocialPost | null) => void,
  fail: (e: unknown) => void,
) {
  return onSnapshot(
    doc(getFirebaseDb(), "communityThreads", id),
    (s) => next(s.exists() ? post(s) : null),
    fail,
  );
}
export async function sendPost(path: string, text: string) {
  const u = user(),
    db = getFirebaseDb(),
    ref = doc(collection(db, path));
  const batch = writeBatch(db);
  batch.set(ref, {
    authorId: u.uid,
    authorLabel: `Learner ${u.uid.slice(0, 6)}`,
    text: MessageTextSchema.parse(text),
    createdAt: serverTimestamp(),
    deleted: false,
  });
  batch.set(doc(db, "socialRateLimits", u.uid), {
    sentAt: serverTimestamp(),
    target: ref.path,
  });
  await batch.commit();
  return ref.id;
}
export async function deletePost(path: string) {
  user();
  await updateDoc(doc(getFirebaseDb(), path), {
    text: "[deleted]",
    deleted: true,
  });
}
export async function reportPost(path: string) {
  const uid = user().uid,
    ref = doc(getFirebaseDb(), path, "reports", uid);
  // One immutable report per account/content pair; duplicate sends are denied.
  await setDoc(ref, {
    reason: "Please review this content",
    createdAt: serverTimestamp(),
  });
}
export function watchConversations(
  next: (items: Conversation[]) => void,
  fail: (e: unknown) => void,
) {
  const uid = user().uid;
  return onSnapshot(
    query(
      collection(getFirebaseDb(), "conversations"),
      where("members", "array-contains", uid),
      limit(30),
    ),
    (s) => next(s.docs.map((d) => ({ id: d.id, members: d.data().members }))),
    fail,
  );
}
export async function startConversation(contact: string) {
  const pair = contactPair(user().uid, contact),
    ref = doc(getFirebaseDb(), "conversations", pair.id);
  // A missing conversation cannot be read under membership rules. Create once;
  // if another client already created it, verify membership through a read.
  try {
    const batch = writeBatch(getFirebaseDb());
    batch.set(ref, { members: pair.members, createdAt: serverTimestamp() });
    batch.set(doc(getFirebaseDb(), "socialRateLimits", user().uid), {
      sentAt: serverTimestamp(),
      target: ref.path,
    });
    await batch.commit();
  } catch (error) {
    const existing = await getDoc(ref).catch(() => null);
    if (!existing?.exists() || !existing.data().members.includes(user().uid))
      throw error;
  }
  return pair.id;
}
export function watchBlocked(
  id: string,
  next: (blocked: boolean) => void,
  fail: (e: unknown) => void,
) {
  return onSnapshot(
    doc(getFirebaseDb(), "conversations", id, "blocks", user().uid),
    (s) => next(s.exists()),
    fail,
  );
}
export async function setBlocked(id: string, blocked: boolean) {
  const ref = doc(getFirebaseDb(), "conversations", id, "blocks", user().uid);
  if (blocked) await setDoc(ref, { createdAt: serverTimestamp() });
  else await deleteDoc(ref);
}
