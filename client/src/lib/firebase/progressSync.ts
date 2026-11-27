import { deleteDoc, doc, runTransaction } from "firebase/firestore";
import {
  LearnerSyncStateSchema,
  type LearnerSyncState,
} from "../../../../shared/schemas";
import {
  emptyProgress,
  emptyTrickyTokens,
  readProgress,
  readTrickyTokens,
  writeProgress,
  writeTrickyTokens,
} from "../storage";
import { getFirebaseDb } from './db';
import { mergeLearnerSyncState } from './syncDomain';

export async function syncLocalProgress(uid: string, confirmed: boolean): Promise<LearnerSyncState> {
  if (!confirmed) throw new Error("Progress import requires explicit confirmation.");
  if (!uid) throw new Error("Sign in before syncing progress.");

  const progress = readProgress();
  const tricky = readTrickyTokens();
  const local: LearnerSyncState = {
    schemaVersion: 1,
    progress: progress.ok ? progress.value : emptyProgress(),
    trickyTokens: tricky.ok ? tricky.value : emptyTrickyTokens(),
    updatedAt: new Date().toISOString(),
  };
  const db = getFirebaseDb();
  const ref = doc(db, "users", uid, "state", "current");
  const merged = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    const remote = snapshot.exists()
      ? LearnerSyncStateSchema.parse(snapshot.data())
      : null;
    const next = mergeLearnerSyncState(local, remote, new Date().toISOString());
    transaction.set(ref, next);
    return next;
  });

  if (!writeProgress(merged.progress) || !writeTrickyTokens(merged.trickyTokens)) {
    throw new Error("Cloud sync completed, but this browser could not update its local copy.");
  }
  return merged;
}

export async function deleteSyncedProgress(uid: string): Promise<void> {
  if (!uid) throw new Error("Sign in before deleting synced progress.");
  await deleteDoc(doc(getFirebaseDb(), "users", uid, "state", "current"));
}
