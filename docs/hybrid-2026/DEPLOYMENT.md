# Firebase production deployment

Updated 2026-11-27. Owner explicitly authorized deployment in this session.

Production: https://aisofer.tech · fallback: https://sofer-ai.web.app

Verified Hosting version: `1e8c8376534f5e6d`, promoted from the tested preview and released November 27, 10:59:29 UTC. The deployed application and configuration match commit `24bdc60010e2d9ae46109f79d75407ef9a021261` on `release/firebase-hybrid-2026`. The immediate rollback target is `a8de5984680fa1d8`; the pre-Dictionary target is `6bbbc0372b0a479a`.

## Deployed resources

- Firebase project `sofer-ai`, existing Hosting site and web app.
- Static React production build with explicit SPA route rewrites. `/api/**` routes first to the `sofer-api` Cloud Run service.
- Firestore owner-only progress and social membership/throttling rules deployed to the existing `(default)` database in `nam5`.
- Email/password Auth enabled; apex and Firebase domains authorized.
- AI Logic provisioned with the Firebase CLI. Production reCAPTCHA Enterprise App Check is registered for the apex and Firebase Hosting domains; enforcement is active for AI Logic (`firebaseml.googleapis.com`) and Firestore (`firestore.googleapis.com`).
- Public Firebase configuration is compiled from ignored `.env`; no privileged credentials or debug tokens are published.

The release includes a user-facing Dictionary backed by Node 24 Cloud Run revision `sofer-api-00001-nck` and image `us-central1-docker.pkg.dev/sofer-ai/sofer/sofer-api:8d04de33ca8b`. It uses the `sofer-dictionary` PostgreSQL 17 Cloud SQL instance in `us-central1-a`: zonal `db-f1-micro`, 10 GB, seven retained backups and deletion protection. Setup execution `sofer-dictionary-setup-t8jcw` completed successfully and seeded 17 entries from the three reviewed lessons. Cloud Build `3ccf566d-6405-45da-ac4a-d56346624d53` produced the image.

## Repeatable release

Use Node from `.nvmrc` (24, >=24.12). Install each lockfile with `npm ci`, `npm --prefix client ci`, `npm --prefix server ci`.

```sh
npm run validate:lessons
npm run validate:alphabet
npm run check
npm test
npm run test:rules
npm run test:social
npm run build
npm run stage:firebase
SOFER_E2E_PORT=5297 npm run test:e2e
npm run hygiene
firebase deploy --config firebase/firebase.json --only hosting,firestore:rules --project sofer-ai
SOFER_SMOKE_URL=https://aisofer.tech node scripts/verify-hosting.mjs
SOFER_SMOKE_URL=https://aisofer.tech node scripts/verify-ai-preflight.mjs
```

`npm run deploy:firebase` combines build, staging and deployment. Firebase CLI confines uploads to the config directory, so `scripts/stage-hosting.mjs` copies only `client/dist` into ignored `firebase/hosting`. Never point Hosting at the repository root. Do not rerun paid inference as part of deployment. The one authorized production request has already been consumed and is recorded in [evidence](EVIDENCE.md).

Provision the backend with `infra/gcp/deploy-sofer-api.sh`, deploy a Hosting preview channel, validate `/api/ready` and an App Check Dictionary lookup, then clone the same staged version to live. The final verified and promoted preview version was `1e8c8376534f5e6d`. The smoke script checks public routes and the guest learning flow without invoking paid AI or creating accounts. Its screenshots/results go to ignored `test-results/hosting/`.

The first live rewrite used `pinTag: true` in version `5195102c0e727ca8`. Its Cloud Run tag URL remained healthy, but Firebase Hosting began returning `503 No healthy backends` for `/api/**`. An unpinned preview passed repeated health and readiness checks, so the exact preview version was promoted and the pin removed. Future deploys must validate the same-origin API after promotion; Cloud Run revision history remains the API rollback mechanism.

## Configuration on another workstation

Copy `.env.example` into ignored root `.env`. Fill the registered Firebase Web app identifiers and production reCAPTCHA Enterprise site key. Enable the selected Firebase AI Logic provider/model; register reCAPTCHA in App Check for the actual domains and enable AI enforcement. Enable email/password Auth and authorized domains. Retain the existing database location unless making a deliberate migration. Configuration belongs in `firebase/`; commands pass the config and project explicitly.

Development debug tokens are supported only when `VITE_FIREBASE_APPCHECK_DEBUG=true` under Vite DEV. Register a development token privately in the console; never commit or publish it. Emulator social tests supply their own isolated `demo-sofer` configuration and do not call production. See [official App Check setup](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).

The CSP permits the installed SDK's exact `content-firebaseappcheck.googleapis.com` origin. Re-check that endpoint after SDK upgrades; the regression test reads the installed SDK source. Keep `script-src` restricted and App Check enforcement enabled.

## Domain

Apex DNS resolves to `199.36.158.100`; HTTPS returns 200 and HSTS. Firebase reports `HOST_ACTIVE`, `OWNERSHIP_ACTIVE` and `CERT_ACTIVE`. Keep the apex serving content. A redirect to nonexistent www was observed and removed on November 27; do not re-enable it until the target domain has working DNS and TLS.

`www.aisofer.tech` currently returns NXDOMAIN. Apex does not require a www alias. If www is wanted, add it as a redirect custom domain in Firebase Hosting and apply exactly the DNS records Firebase requests at the registrar, then verify certificate issuance and redirect. No registrar credentials are available in this environment.

`ifdeal.tech` serves the separate DealPilot product. It is outside this repository and must remain untouched.

## Rollback

Use Firebase Console > Hosting > release history to roll back to `a8de5984680fa1d8`, or to `6bbbc0372b0a479a` for the pre-Dictionary UI. Hosting rollback does not roll back Firestore rules or Auth settings: the current ruleset is `f7e8df6e-19a7-47dc-9049-f7c9a864b269`. Route Cloud Run traffic back to the preceding revision when one exists; this first API revision has no earlier API target. Restore a pre-migration database backup only when data or schema rollback is required. Guest progress remains in each browser. Keep App Check enforcement enabled.

No contest submission, Git remote push, or Anna Marketplace publication is included in a Firebase deployment.
