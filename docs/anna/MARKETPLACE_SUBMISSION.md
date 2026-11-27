# Anna Marketplace submission draft

**Status:** implementation and local validation complete; authenticated host validation, assigned production tool ID, upload, review and publication remain external owner actions. Do not describe this app as published or grant-qualified until Anna records prove those states.

## Listing copy

**Name:** Sofer Sentence Coach

**Tagline:** Understand one Arabic sentence with grounded AI coaching.

**Category:** Education

**Short description:** Choose one of seven trusted beginner Arabic sentences, ask for a concise English explanation through Anna host AI, check your understanding against a curated answer key, and retain lightweight practice history in Anna app storage.

**Full description:** Sofer Sentence Coach is a native Anna app for focused beginner Arabic practice. The learner selects a sentence from three original trusted lessons, sees its reviewed translation and word meanings, and may ask Anna host AI for a grounded explanation and one next step. The Executa sends only the selected curriculum packet and the optional learner question, validates a bounded structured response, and rejects invented curriculum references. A separate deterministic tool grades the comprehension answer from the canonical key; generated text cannot change translations or grades. Practice history stores the sentence ID, latest correctness and timestamp in app-scoped Anna storage. Nine draft lessons remain excluded pending qualified review.

**Existing-work disclosure:** This Anna edition adapts the pre-existing MIT-licensed Sofer learning project. Its native UI, Executa protocol, host-sampling boundary and Anna storage integration are packaged specifically for Anna. It is not a wrapper around the Firebase site.

## Privacy and data-use copy

Sofer Sentence Coach does not request Firebase credentials, contacts, files, location, advertising identifiers or external web origins. When the learner explicitly requests AI coaching, the app sends the selected trusted sentence, its supplied learning context and the optional question (maximum 500 characters) to Anna host sampling. Learners are told not to include personal information. The app stores only sentence ID, latest answer correctness and timestamp in app-scoped Anna storage. It offers an inline control to clear that history. The current release does not link Anna and Firebase accounts or synchronize progress between them. Platform processing, retention and account controls remain governed by Anna's published terms and privacy policy.

## Reviewer path

1. Open the default view and confirm the three lessons and seven sentences load.
2. Select a sentence, optionally enter a question, and request an explanation.
3. Confirm the response names Anna host sampling, stays grounded in the selected sentence and leaves the curated translation unchanged.
4. Answer the comprehension question, confirm deterministic feedback, reopen the app and verify app-scoped history.
5. Clear history and confirm it is removed.
6. Repeat in the declared mobile form factor and test the AI-unavailable fallback.

## Prepared assets

- `assets/local-harness-desktop.png`: desktop native UI in official local runtime, with LLM disabled.
- `assets/local-harness-mobile.png`: mobile native UI and deterministic practice flow in official local runtime, with LLM disabled.

These are development evidence rather than Marketplace proof. Capture a production screenshot of a validated real host response after authentication and replace or supplement the draft assets before submission.

## Publication gate

- Authenticate with the current official CLI using the owner's Anna developer account; no account is configured in this environment.
- Register the Executa and replace `tool-dev-sofer-sentence-coach` in the app manifest, Executa metadata and bundle with the server-assigned tool ID.
- Rerun curriculum synchronization, strict validation, six tests and the native browser smoke.
- Execute one genuine host-sampling flow, record the returned result without personal data, and verify production storage isolation and deletion.
- Capture final desktop/mobile screenshots, review listing/privacy copy, upload through the Developer Console and address review feedback.
- Record the actual Marketplace URL and approval/publication status. Never infer approval from a successful upload.

The official Founding Builder announcement states that qualification requires Marketplace approval/publication, genuine utility and at least 200 qualified app MAU in one calendar month during the window ending March 31, 2027. Developer, team, QA, failed and automated runs do not count. The separate DoraHacks page still returns HTTP 405, so its deadline and review rules remain unverified and are not replaced by the Founding Builder date.
