# sofer — Learn Arabic through real sentences

sofer is a guest-first, React learning app for beginner Modern Standard Arabic. Learners read reviewed sentences, inspect word-level meaning and grammar, answer fixed comprehension questions, and practice vocabulary and sentence reconstruction. An optional Firebase AI Logic tutor can explain trusted lesson content using on-device or cloud inference when the Firebase project is configured.

This repository predates the Firebase Hybrid AI Hackathon submission period. See [existing-work disclosure](docs/hybrid-2026/EXISTING_WORK_DISCLOSURE.md).

## Requirements and local setup

Use Node.js **24.12 or newer** and npm. The project runtime is pinned in `.nvmrc`.

```bash
nvm use
npm ci
npm --prefix client ci
npm --prefix server ci
npm run dev
```

Open <http://127.0.0.1:5173/>. Guest lessons work without Firebase credentials. To enable Firebase AI, optional sign-in, and Firestore sync, copy `.env.example` to the repository root `.env`, fill in the existing Firebase Web app configuration and reCAPTCHA Enterprise site key, then follow [Firebase setup and deployment](docs/hybrid-2026/DEPLOYMENT.md). Do not commit `.env` or a service-account credential. Real AI use also needs the project's Firebase AI Logic provider/model access and App Check configuration.

For production-style local build and preview:

```bash
npm run build
npm start
```

Production is live at **https://aisofer.tech**. Firebase deployment files live in `firebase/` (`firebase.json`, `firestore.rules`, `.firebaserc`). The release includes a same-origin Dictionary UI and an App Check protected Cloud Run/PostgreSQL API; see its [operations runbook](docs/runbooks/DICTIONARY_BACKEND.md). See [deployment evidence](docs/hybrid-2026/EVIDENCE.md) for the exact live status.

Community provides public learner discussions with authenticated posting, replies, reporting and message removal. Messenger provides two-member realtime conversations, contact codes and blocking. User-written content is separate from reviewed curriculum. See [social operations and limits](docs/community/OPERATIONS.md).

Documentation is under [docs/](docs/INDEX.md), including [development and verification](docs/DEVELOPMENT.md). Application code remains in `client/`, `server/` and `shared/`; tests in `tests/`; reusable tooling in `scripts/`. Anna is developed in this separate feature branch/worktree to protect the Firebase release; see the [native Anna edition](docs/anna/README.md).

## Learning content and features

- 12 A1 lesson records and 48 sentences preserve the original lesson IDs.
- The 3 original lessons (7 sentences) are the trusted pack. Nine added lessons (41 sentences) are candidate drafts because no qualified Arabic reviewer was available. The app labels these drafts, allows ungraded previews, and excludes them from AI grounding and grading.
- Tappable Arabic tokens show their contextual gloss and grammar note. Keyboard users can move between tokens and close details with Escape.
- Reviewed lessons retain deterministic comprehension questions and local progress. Arabic audio uses browser speech synthesis when an Arabic voice is available.
- Practice includes vocabulary recall, sentence reconstruction, and a simple spaced review schedule. It is a practice aid, not a scientifically validated learning measure.
- Firebase Auth is optional. Progress remains local unless a learner chooses to merge it into their own Firestore state document.
- The AI tutor supports four Firebase inference modes. The interface reports the SDK response's actual inference source; a selected mode does not imply that a request ran on-device.

## Quality checks

```bash
npm run validate:lessons
npm run validate:alphabet
npm run check
npm run test:rules
npm run test:social
npm test
npm run build
npx playwright install chromium  # first time only
npm run test:e2e
npm run hygiene
```

See [the current test report](docs/submissions/firebase-2026/TEST_REPORT.md) for outcomes and skipped external integration checks. Unit doubles are not real Firebase inference evidence.

## Release and submission

- [Documentation index](docs/INDEX.md)
- [Architecture and trust boundaries](docs/hybrid-2026/ARCHITECTURE.md)
- [Deployment and domain](docs/hybrid-2026/DEPLOYMENT.md)
- [Current status and evidence](docs/hybrid-2026/STATUS.md)
- [Submission gate and remaining owner actions](docs/submissions/firebase-2026/FINAL_RELEASE_GATE.md)
- [Devpost draft](docs/submissions/firebase-2026/DEVPOST_SUBMISSION.md)
- [Demo script](docs/submissions/firebase-2026/VIDEO_SCRIPT.md)

Hosting, the Dictionary backend, App Check, account/progress integration and social features are live verified. The one authorized production cloud-inference request reached Firebase AI Logic on November 27 but returned HTTP 429, so it is evidence of the request boundary and safe fallback rather than a successful model answer. Genuine on-device AI, qualified review of draft Arabic content, the public demo video and contest acceptance remain unverified. See the evidence ledger for the precise tested release.

## License

MIT — see [LICENSE](LICENSE).
