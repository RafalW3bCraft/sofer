import type { NextFunction, Request, RequestHandler, Response } from "express";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAppCheck } from "firebase-admin/app-check";

export type AppCheckVerifier = (token: string) => Promise<unknown>;

function shouldRequireAppCheck(): boolean {
  if (process.env.REQUIRE_APP_CHECK === "false") return false;
  return process.env.REQUIRE_APP_CHECK === "true" || process.env.NODE_ENV === "production";
}

async function verifyWithFirebase(token: string): Promise<unknown> {
  if (getApps().length === 0) initializeApp();
  return getAppCheck().verifyToken(token);
}

/** Require a Firebase App Check token before any protected API work occurs. */
export function requireAppCheck(
  verify: AppCheckVerifier = verifyWithFirebase,
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!shouldRequireAppCheck()) {
      next();
      return;
    }

    const header = req.header("X-Firebase-AppCheck");
    if (!header) {
      res.status(401).json({
        error: "app_check_required",
        message: "A valid Firebase App Check token is required.",
      });
      return;
    }

    try {
      await verify(header);
      next();
    } catch {
      res.status(403).json({
        error: "app_check_invalid",
        message: "The Firebase App Check token is invalid or expired.",
      });
    }
  };
}
