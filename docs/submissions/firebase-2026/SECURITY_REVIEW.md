# Security review — 2026-11-27

Scope: client, AI boundary, deployment, Firebase Auth/Firestore, optional Express API, secrets hygiene and social features. This is an engineering review with tests, not a penetration-test certification.

## Implemented and verified controls

Owner-only progress paths; default-deny rules; guest/cross-user denial tests; fixed social field sets, server timestamps and atomic five-second per-account send throttling; immutable canonical two-member conversations; both participants' blocks enforced on sends; author removal as tombstones; private moderator reports. Messenger content is member-only but is **not end-to-end encrypted**; operators retain access. Display aliases derive from authenticated author IDs. No email directory is exposed.

AI receives bounded trusted curriculum only. Generated text cannot grade answers, change keys or introduce unrecognized references. Strict output schema/lengths, nullable normalization, cancellation/deadline and plain-text rendering apply. Community content never becomes curriculum grounding. App Check is enforced for AI Logic and Firestore; the Dictionary also validates the App Check header server-side. No unsafe-inline/unsafe-eval or broad wildcard was added.

Root `.env`, privileged credentials, debug tokens and generated artifacts remain ignored. Temporary App Check debug tokens used for release verification were revoked, and zero remain registered. Only Vite's public build is copied into Firebase's deployment directory. `/api/**` does not silently serve the SPA. Cloud Run receives runtime and migration secrets through separate Secret Manager entries; the runtime database role is read-only. Original MIT licensing and SQL migrations remain intact.

## Remaining risks and limits

- No successful cloud/device model response has been verified. The sole authorized cloud request returned HTTP 429, and the current headless reCAPTCHA context cannot provide genuine browser attestation.
- App Check and throttling reduce abuse but do not cap spending or stop distributed account spam. Public thread reads and reports have no global quota in rules. Configure project monitoring and review operations before wider promotion.
- Moderation uses Firebase operator tooling/custom claims; no staffed moderation service or moderator dashboard is claimed. See [operations](../../community/OPERATIONS.md).
- Dynamic nested learning maps are client-validated; rules enforce ownership, outer shapes and bounded containers, not every inner learning field.
- Account deletion/password-reset UX is absent; synced-state deletion exists. Message removal leaves metadata/tombstones. No automatic retention cleanup is configured.
- Production dependency audits report zero findings. Four moderate server development-tool findings remain. The SQL migration and API were integration-tested against ephemeral PostgreSQL 17 and the live read-only Cloud SQL path.
- Draft Arabic requires qualified educator review. Browser voice availability and real device-model support vary.

Tests reduce known risk; they do not justify declaring the entire system universally production-ready.
