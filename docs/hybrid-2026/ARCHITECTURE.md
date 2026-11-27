# Architecture

Sofer is a React single-page learning app served by Firebase Hosting at https://aisofer.tech. TypeScript domain modules and versioned schemas separate curated learning, generated explanations, social content, and account storage.

```mermaid
flowchart LR
  Browser[React browser UI] --> Domain[Shared schemas and deterministic learning]
  Domain --> Curriculum[Versioned lesson JSON]
  Browser --> Local[Browser local learning state]
  Browser --> AppCheck[reCAPTCHA Enterprise App Check]
  Browser --> Hybrid[Firebase AI Logic SDK]
  Hybrid --> Device[Chrome on-device model]
  Hybrid --> Cloud[Gemini cloud]
  Browser --> Auth[Firebase Authentication]
  Browser --> Firestore[Firestore with ownership rules]
  Firestore --> Progress[Explicit progress merge]
  Firestore --> Social[Community and private conversations]
  Browser --> HostingAPI[Same-origin /api rewrite]
  HostingAPI --> Express[Cloud Run sofer-api]
  Express --> SQL[Cloud SQL PostgreSQL reviewed lexicon]
```

## Module responsibilities

| Location | Responsibility |
| --- | --- |
| `client/src/pages`, `components` | Accessible routes and interactions; React text rendering |
| `client/src/lib/ai` | Bounded reviewed context, SDK adapter, cancellation/deadline, output validation and actual inference source |
| `client/src/lib/firebase` | App Check/Auth initialization, one shared Firestore connection, progress and social adapters |
| `shared` | Lesson/progress/tutor/dictionary schemas, output contracts and social validation |
| `client/src/content` | Canonical lesson/alphabet data; stable IDs and review metadata |
| `server` | Backend-only Express API, App Check boundary, health/readiness and PostgreSQL dictionary |
| `firebase` | Hosting configuration, production project alias, Auth setup and Firestore rules |
| `tests` | Unit/integration, rules emulator, guest browser and two-user emulator tests |
| `scripts` | Validation, secret hygiene and public Hosting smoke |
| `docs` | Current architecture, operations, evidence and submission assets |

Deploy Hosting from `firebase/firebase.json`; its public path resolves to `firebase/hosting` (generated from `client/dist` by `npm run stage:firebase`). The first rewrite pins `/api/**` to `sofer-api` in `us-central1`; explicit SPA routes follow it. Cloud Run uses a maximum five-connection pool over the managed Cloud SQL Unix socket. The lexicon contains only tokens from the three reviewed lessons.

## Trust and data boundaries

- Three original trusted lessons contain seven sentences. Nine draft lessons contain 41 sentences and remain excluded from grading/tutor context. No new educator review is claimed.
- Reviewed translations and answer keys are immutable inputs. AI output is schema/length/reference validated and rendered as text; it cannot rewrite the curriculum. No tutor transcript is stored.
- Four inference modes map to Firebase SDK modes. Device-capable requests use compact task-specific grounding and a two-field JSON schema; cloud-only requests retain the richer compatible schema. Only returned `inferenceSource` determines the displayed source after output validation. Headless/unbranded Chromium is excluded because it can expose an echo-only API; hybrid preferences use cloud on unsupported browsers, while device-only fails without sending to cloud. A ready/downloaded model or selected mode is not runtime proof.
- Guest progress is versioned browser localStorage. Optional sign-in never automatically uploads it. Explicit merge writes only `/users/{uid}/state/current`; stable IDs and event times resolve duplicates and removal tombstones.
- Community text is public and unreviewed. It never feeds authoritative tutor context or grading. Public author aliases contain no email address.
- Messenger documents have exactly two immutable participants. Firestore rules restrict queries and message reads to members; messages are not end-to-end encrypted. Operators retain database access. Blocks prevent sending; removal leaves a `[deleted]` tombstone.
- Social sends use an atomic rate marker and server timestamps. Five-second account throttling reduces accidental/spam bursts but does not guarantee protection from many malicious accounts. Reports are private to moderators/operators.
- App Check is registered for production domains; Firebase AI Logic enforcement is confirmed. No privileged credentials or debug tokens belong in source, build artifacts or reports. Public Firebase Web config is not an authorization boundary.
- Dictionary requests carry an App Check token and receive bounded, schema-validated results. The runtime database user has read-only lexicon access; migration credentials exist only in Secret Manager and the one-shot setup job. Health exposes no database detail.

## Design decisions

Node 24 (minimum 24.12), Firebase JS 13.3.0, GoogleAIBackend, configured cloud model `gemini-3.5-flash-lite`. UI keeps the guest path usable during AI/network failure. Zod runs with `jitless: true` and Vite deduplication, preserving strict CSP without unsafe-eval. Shared Firestore initialization prevents duplicate emulator connections after introducing social features.

Firebase and Anna have separate release branches/worktrees. Anna must use native runtime/tools and explicit Firebase account linking if shared progress is implemented; a web wrapper alone is not the requested native product.

## Known limits

Real cloud and device generation evidence is separate from tests. Browser speech depends on installed Arabic voices. Nested dynamic progress maps have owner isolation and outer shape bounds in rules, with detailed client-side schema validation; this is not a claim of complete server-side semantic validation. The single-zone `db-f1-micro` dictionary database is a low-cost hackathon tier without an HA/SLA claim. See [social operations](../community/OPERATIONS.md), the [dictionary runbook](../runbooks/DICTIONARY_BACKEND.md), and the [release gate](../submissions/firebase-2026/FINAL_RELEASE_GATE.md).
