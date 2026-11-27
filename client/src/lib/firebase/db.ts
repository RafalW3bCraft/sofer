import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { firebaseApp, initializeSoferAppCheck } from "./config";
let emulatorConnected = false;
export function getFirebaseDb() {
  if (!firebaseApp) throw new Error("Firebase is not configured.");
  const emulator =
    import.meta.env.DEV &&
    import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";
  if (!emulator && !initializeSoferAppCheck())
    throw new Error("App Check is not configured.");
  const db = getFirestore(firebaseApp);
  if (emulator && !emulatorConnected) {
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    emulatorConnected = true;
  }
  return db;
}
