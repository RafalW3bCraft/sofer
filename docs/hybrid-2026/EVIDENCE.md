# Release evidence — 2026-11-27

This ledger separates local tests, real network observations and unverified claims. Deployed application/config source is `24bdc60010e2d9ae46109f79d75407ef9a021261`; its exact tracked tree is public at `4672ba89e3969b40367bf8c6ec742ae7042a85e9`. Baseline and branch details are in [STATUS](STATUS.md). Node 24.22.3; Firebase CLI 15.37.0.

| Check | Result and scope |
| --- | --- |
| Unit/integration | 95 passed, 2 optional PostgreSQL tests skipped in the general run; provider doubles do not prove inference |
| PostgreSQL 17 | Migration/seed and both integration checks passed against an ephemeral real instance; exactly 17 reviewed entries in lexicon v1 |
| Firestore rules | 10 passed against local emulator: owner/cross-user access, exact social shapes, throttling, membership, reports, blocks, canonical conversation IDs and reversed-pair bypass denial |
| General browser E2E | 43 passed, including Dictionary interaction, accessibility and responsive checks; Chromium, not proof of Nano |
| Two-user social browser | One multi-step scenario passed with Auth/Firestore emulators: discussion/reply/report, safe text, realtime conversation, block/unblock/removal and axe |
| Validators/types/build | Passed; 12 lessons / 48 sentences, 28 letters / 3 diacritics |
| Dependency audit | Root, client and server production dependency audits: zero findings; server development tools retain four moderate findings |
| Public browser | Eleven routes returned HTTP 200; guest token/grading/reload/progress/tricky flow passed; no uncaught JS, CSP violations or mobile overflow |
| Live Auth/progress | UI account creation, sign-out/sign-in, explicit merge and cloud-data deletion passed on November 26; QA account/doc removed |
| Live social | Two real QA accounts: post, reply, report, two-member realtime message delivery, blocked send rejection, unblock, tombstone removal and mobile layout passed November 27; test documents/accounts removed |
| Dictionary production | Cloud Run revision `sofer-api-00001-nck` is ready at 100% traffic; Cloud SQL PostgreSQL 17 is reachable; `/api/health` and `/api/ready` return 200; no-App-Check lookup returns 401; an official temporary debug-provider token produced an App Check 200 and same-origin lookup 200, then was revoked |
| AI infrastructure | AI Logic provisioned; restricted reCAPTCHA Enterprise registered; App Check is ENFORCED for AI Logic and Firestore. No debug tokens remain registered |
| Cloud inference | Exactly one authorized `only_in_cloud` request was sent at 09:28:58 UTC to `gemini-3.5-flash-lite`. It carried App Check, a strict JSON response schema and a 450-token cap. Firebase AI Logic returned HTTP 429 with no candidate, usage metadata or `inferenceSource`; the UI showed the safe rate-limit fallback. No retry is authorized and no successful answer is claimed |
| App Check browser evidence | Current headless reCAPTCHA Enterprise attestation returned 403, which is expected evidence only of an unsuitable automation context. End-to-end Firestore and Dictionary integration was verified with an official temporary debug-provider token that was immediately revoked. Historical branded-browser token evidence is not substituted for a current genuine attestation |
| On-device attempt | Chromium 156.0.8078.4 exposes an echo-only Prompt API, not a real model. Its preparation/availability signals were misleading; compact input reached the echo output, which strict validation rejected. Headless/unbranded Chromium is now gated out, hybrid modes use cloud there, and device-only never silently uploads. No genuine Nano result exists |
| Domain | Apex A 199.36.158.100; Hosting ownership/host/certificate ACTIVE; HTTPS/HSTS; www NXDOMAIN |
| Public source | Exact 178-file tracked release tree published to public `main` and `release/firebase-hybrid-2026` at commit `4672ba89e3969b40367bf8c6ec742ae7042a85e9`; `.env`, temporary evidence and deployment secrets are excluded |
| Submission video | Upload-ready 2:45.73 MP4 produced from the live app, labeled verified QA captures and factual evidence cards; 1280×720 H.264/AAC, 36 caption cues, full decode passed, audio mean −16.3 dB/peak −1.4 dB. It explicitly reports the 429 and missing device proof; no generated answer is shown |

Hosting release `1e8c8376534f5e6d` and rollback details are recorded in [deployment](DEPLOYMENT.md). The final public smoke at 10:59:53 UTC passed all eleven routes, the guest learning flow and responsive/error checks after the pinned-rewrite 503 and two accessibility defects were corrected. It is repeatable with `SOFER_SMOKE_URL=https://aisofer.tech node scripts/verify-hosting.mjs`; generated results/screenshots stay in ignored `test-results/hosting/`. Live social tests used real services, not intercepted responses. The cloud request was real and received a real 429; its safe fallback is not evidence of an AI answer.

A concurrent custom-domain change at 05:50 UTC redirected the apex to nonexistent www. Restored the apex content mapping at 05:54 UTC, refreshed Hosting, and repeated the public browser/App Check checks successfully. The domain mapping is operational configuration independent of the Hosting source release.

## Defects found and corrected

- AI contract inconsistencies, nullable optional fields and stalled requests: shared strict contract, normalization and deadline.
- Incorrect device readiness claims: explicit user-gesture preparation and actual SDK source reporting.
- Strict CSP blocked Zod eval probes: jitless validation and package deduplication.
- Strict CSP blocked the SDK's `content-firebaseappcheck.googleapis.com` endpoint: exact host allowed, regression test reads the installed SDK endpoint; no wildcard or unsafe-eval added.
- Moving Firebase config exposed CLI upload containment: explicit build staging into ignored `firebase/hosting`, preserving separate deployment configuration.
- The Chromium echo implementation exposed an input-overflow error that was mislabeled as a request-rate limit: distinguish context overflow, omit unrelated learner-profile data, use text-only model setup and a compact compatible output schema.
- Reversed conversation member ordering could bypass an existing block: rules now enforce canonical lexical order; denial tested.
- Untrusted author labels could spoof identity: displayed aliases derive from the rule-enforced author UID.

Initial failing browser selectors were corrected to target actual UI controls; failed attempts are not counted as passing runs. Original lesson IDs/keys, local progress and MIT license were preserved. No successful cloud/device output, new educator review, Marketplace approval, MAU, grant, or submission acceptance is claimed.
