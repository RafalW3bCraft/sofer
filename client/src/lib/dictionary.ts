import { getToken } from "firebase/app-check";
import {
  DictionaryQuerySchema,
  DictionaryResponseSchema,
  type DictionaryResponse,
} from "../../../shared/dictionary";
import { initializeSoferAppCheck } from "./firebase/config";

export async function lookupDictionary(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<DictionaryResponse> {
  const query = DictionaryQuerySchema.parse(rawQuery);
  const appCheck = initializeSoferAppCheck();
  const headers = new Headers({ Accept: "application/json" });

  if (appCheck) {
    const token = await getToken(appCheck, false);
    headers.set("X-Firebase-AppCheck", token.token);
  } else if (import.meta.env.PROD) {
    throw new Error("The dictionary could not verify this app.");
  }

  const response = await fetch(`/api/dictionary/lookup?q=${encodeURIComponent(query)}`, {
    headers,
    signal,
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === "object" && body && "message" in body && typeof body.message === "string"
        ? body.message
        : "Dictionary lookup is unavailable. Please try again.";
    throw new Error(message);
  }
  return DictionaryResponseSchema.parse(body);
}
