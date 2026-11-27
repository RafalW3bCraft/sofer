import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

// Report file names and pattern categories only, never matched credential text.
const patterns: Array<[string, RegExp]> = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["service account", /"type"\s*:\s*"service_account"/],
  ["provider secret", /\bsk-[A-Za-z0-9_-]{32,}\b/],
  ["GitHub token", /\b(?:ghp_[A-Za-z0-9]{32,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ["Slack token", /\bxox[bp]-[A-Za-z0-9-]{20,}\b/],
  ["Google API key", /\bAIza[A-Za-z0-9_-]{35}\b/],
  ["App Check debug token", /FIREBASE_APPCHECK_DEBUG_TOKEN\s*[:=]\s*["'][0-9a-f]{8}-[0-9a-f-]{27,}["']/i],
];
const forbiddenPath = /(?:^|\/)(?:\.env(?:\.(?!example$|sample$)[^/]*)?$|\.firebase\/|\.anna\/|firebase-debug[^/]*\.log$|firestore-debug[^/]*\.log$|OmniLangTutor\/)/;
const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0").filter(Boolean);
let failures = 0;
for (const file of new Set(files)) {
  if (forbiddenPath.test(file)) { console.error(`hygiene FAIL: forbidden path ${file}`); failures++; }
  if (file === "scripts/hygiene.ts" || !existsSync(file)) continue;
  const content = readFileSync(file, "utf8");
  for (const [label, pattern] of patterns) {
    if (pattern.test(content)) { console.error(`hygiene FAIL: ${file}: ${label}`); failures++; }
  }
}
if (failures) process.exit(1);
console.log("hygiene OK — tracked and non-ignored untracked working files scanned; no credential patterns or forbidden paths.");
