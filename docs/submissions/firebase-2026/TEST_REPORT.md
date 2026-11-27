# Test report — 2026-11-27

Canonical detailed evidence: [release ledger](../../hybrid-2026/EVIDENCE.md). Reproduction commands: [development](../../DEVELOPMENT.md).

- 95 unit/integration checks passed; two optional PostgreSQL checks skipped in the general run.
- Both PostgreSQL integration checks passed separately against an ephemeral PostgreSQL 17 instance; the migration seeded exactly 17 entries from the three reviewed lessons.
- 10 Firestore rules checks passed in the emulator.
- 43 general browser checks passed, including Dictionary search, axe and responsive layouts.
- One two-user social browser scenario passed against Auth/Firestore emulators.
- TypeScript, production build and lesson/alphabet validators passed.
- Eleven deployed routes, guest learning, live Auth/sync and live social interaction checks passed within the recorded scope.
- The live same-origin Dictionary passed Cloud Run readiness, Cloud SQL connectivity, missing-App-Check rejection and a temporary official debug-provider App Check lookup. The token was revoked after the check.
- Exactly one authorized cloud generation request reached Firebase AI Logic with App Check and the strict schema. It returned HTTP 429, and the UI displayed the bounded fallback. No successful cloud or on-device response is verified.
- Submission video QA passed: 2:45.73 duration, 1280×720 H.264/AAC, complete decode, 36 burned-in/SRT caption cues ending at 2:44.91, mean audio −16.3 dB and peak −1.4 dB. Representative frames were reviewed after correcting a CSP-styled-card defect and oversized captions.

These results do not certify every possible input, browser or service failure. PostgreSQL was tested both ephemerally and through the live read-only API; no real on-device execution or pedagogical correctness claim is derived from mocks.
