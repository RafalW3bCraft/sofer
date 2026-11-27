# Release status — 2026-11-27

**Live:** https://aisofer.tech · https://sofer-ai.web.app. Firebase release branch: `release/firebase-hybrid-2026`.

Baseline audit: `02031c26afd61aa01fd23e8c554ebaaf31c56211`. Owner checkpoint `192a34654b7cb3843617030a6fb74466a63f2363` preserved. Previous deployed source checkpoint: `967e0db`. Recovered release and Dictionary backend commit: `e69e5ac`. Final deployed application/config source: `24bdc60010e2d9ae46109f79d75407ef9a021261`. The exact tracked release tree was published to public `main` and `release/firebase-hybrid-2026` as `4672ba89e3969b40367bf8c6ec742ae7042a85e9`.

| Area | Current status |
| --- | --- |
| Hosting/domain | LIVE VERIFIED: version `1e8c8376534f5e6d`; apex DNS, HTTPS, Firebase active ownership/host/certificate; eleven routes and guest learning flow pass |
| Community | LIVE VERIFIED: public threads, authenticated posting/replies/reports, safe text, author removal |
| Messenger | LIVE VERIFIED: two-account realtime delivery, block/unblock and author removal; private membership also tested in emulator |
| Auth/progress | LIVE VERIFIED: create/sign-in/out, explicit merge and cloud-state deletion |
| AI request integration | LIVE VERIFIED: App Check enforcement is active; the one authorized `only_in_cloud` request reached Firebase AI Logic with App Check and the strict response schema |
| Actual AI answer | NOT VERIFIED: the single production request returned HTTP 429 and the UI retained curated content with a rate-limit fallback; no retry is authorized. Available Chromium has an echo-only API and is rejected; a real supported Chrome model still needs proof |
| Quality checks | 95 unit/integration pass, 2 optional checks skipped in the general run; both PostgreSQL checks pass separately on PostgreSQL 17; 10 rules, 43 browser, and one two-user emulator scenario pass |
| Content | 3 original trusted lessons / 7 sentences; 9 draft lessons / 41 sentences excluded from grading and AI grounding; no new educator review |
| Dictionary | LIVE VERIFIED: same-origin App Check protected API, Cloud Run revision `sofer-api-00001-nck`, PostgreSQL 17 connectivity and the reviewed 17-entry lexicon |
| Submission | NOT SUBMITTED: public source and 2:45.73 upload-ready video package are complete; successful cloud/on-device output, eligibility, public YouTube URL and Devpost submission remain required |
| Anna | Separate implementation branch/worktree; native local harness and six tests pass; no real host AI, Marketplace or grant qualification claim |

`www.aisofer.tech` is intentionally not configured. `ifdeal.tech` serves the separate DealPilot product and is outside Sofer's deployment scope; it must remain untouched.

See [evidence](EVIDENCE.md), [deployment](DEPLOYMENT.md) and [final gate](../submissions/firebase-2026/FINAL_RELEASE_GATE.md). Earlier contradictory checkpoints were removed from current docs; historical details remain in Git.
