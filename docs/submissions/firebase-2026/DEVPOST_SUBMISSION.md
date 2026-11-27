# Devpost submission draft — Sofer

**Tagline:** Learn Arabic one sentence at a time, with a grounded hybrid AI tutor.

**Inspiration.** Beginners need a bridge between an unfamiliar script and complete sentences. Sofer keeps curated meanings and predictable practice available, then adds optional help for the word or sentence the learner is studying.

**What it does.** Learners tap Arabic tokens, read curated translations, answer deterministic comprehension questions, revisit tricky words and practise recall/reconstruction. A reviewed starter Dictionary searches Arabic, transliteration and English. Progress works locally without an account. Optional Firebase sign-in lets learners explicitly merge progress across devices. Community supports learner discussions, and Messenger supports private two-member conversations with blocking and reporting. User content never becomes reviewed curriculum. The tutor offers four Firebase AI Logic inference modes and labels responses using the SDK's actual source.

**How we built it.** TypeScript, React/Vite, Firebase AI Logic, App Check with reCAPTCHA Enterprise, Firebase Auth, Firestore and Firebase Hosting. The same-origin Dictionary API runs in a bounded Node 24 Cloud Run container against a read-only reviewed lexicon in Cloud SQL PostgreSQL. Shared schemas bound context and validate generated content. Generated output never changes reviewed answer keys.

**Challenges.** We corrected output-contract failures, misleading device preparation, stalled requests, backend routing and strict-CSP validation warnings. Live browser checks verified guest learning, authentication, progress sync, the Dictionary and two-user social flows. We also fixed the production CSP restriction that blocked App Check. Our single authorized cloud inference attempt received HTTP 429, so we retained the safe fallback and did not mislabel it as model output.

**Accomplishments.** A live guest-first site with reproducible tests, honest source reporting, local learning continuity and opt-in cloud storage. Three original trusted lessons remain; nine additional lessons are explicitly drafts pending educator review.

**What we learned / next.** Hardware-dependent hybrid behavior requires real-device evidence, and education needs semantic review beyond schema validation. Next: successful cloud/device generation, a supported Chrome demonstration, qualified Arabic review and learner usability evaluation.

**Existing work disclosure.** This improves a pre-existing MIT-licensed learning app. See CHANGELOG.md and the repository disclosure; do not claim all code was written during the event.

**Links:** [app](https://aisofer.tech), [repository](https://github.com/RafalW3bCraft/sofer). The verified release source is public at commit `4672ba89e3969b40367bf8c6ec742ae7042a85e9`. The 2:45.73 upload-ready video, captions and thumbnail are complete; public YouTube URL remains OWNER ACTION REQUIRED. Successful hybrid output: pending. Submission: NOT SUBMITTED.
