# Development and verification

Use Node from `.nvmrc`, install each package's lockfile, and keep credentials in ignored root `.env`. Preserve lesson IDs, guest progress, MIT licensing and SQL history. Current project guidance lives here; the former AGENTS.md was retired at the owner's request and is not an active instruction source.

```sh
npm ci
npm --prefix client ci
npm --prefix server ci
npm run validate:lessons
npm run validate:alphabet
npm run check
npm test
npm run test:rules
npm run test:social
npm run build
SOFER_E2E_PORT=5297 npm run test:e2e
npm run hygiene
```

Firestore emulator tests use the isolated `demo-sofer` project. Social browser tests run Auth and Firestore emulators plus a separate Vite port; they do not call production or Gemini. Unit provider doubles do not prove real AI inference. The two PostgreSQL tests require an explicitly isolated test database, never a production database.

Application source belongs in client/server/shared, deployment configuration in firebase, developer tooling in scripts, and documentation in docs. No build/cache/log/archive/credential files should be committed. `scripts/verify-hosting.mjs` validates public routes and guest learning without paid AI generation or account creation.

Before release, inspect `git status`, run relevant checks, then complete the release gates. Preserve other work. Record the exact deployed version and distinguish local emulator results from real production observations. Do not claim complete coverage of every possible interaction from a passing automated suite.
