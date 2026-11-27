# Sofer Sentence Coach — native Anna edition

This branch adds a native Anna UI bundle and Node Executa, separate from the Firebase release. It uses the official Anna App Runtime, `tools.invoke`, reverse JSON-RPC host sampling, and app-scoped storage. It is not a hosted-web iframe wrapper.

## Run and verify

Use Node 24.12+ and the official `uv`/`uvx` tools. From the repository root:

```sh
npm ci
npm --prefix apps/anna ci
npm --prefix apps/anna run sync:curriculum
npm --prefix apps/anna test
npm --prefix apps/anna run validate
npm --prefix apps/anna run dev:offline
```

The offline harness deliberately disables LLM calls. Run `ANNA_SMOKE_URL=http://127.0.0.1:5180 node apps/anna/scripts/verify-local.mjs` in another terminal for the native grading/storage/error/mobile flow. This does not establish Marketplace execution or an actual AI answer.

For real host execution, configure the owner’s developer account with the official CLI login command and the verified Anna host URL, then use `npm --prefix apps/anna run dev`. No developer PAT or platform account is available in this environment; never paste credentials into source or reports. Real model use needs the owner's authorized credit/billing settings. Do not use QA runs as qualified MAU evidence.

## Product and architecture

`apps/anna/bundle` contains an accessible native UI, curriculum and styling. `executas/sofer-sentence-coach` implements the JSON-RPC initialize/describe/health/invoke protocol, bounded sampling with a 45-second timeout and output validation. `scripts/sync-curriculum.mjs` derives the original three trusted lessons/seven sentences from canonical Sofer content; it rejects unexpected pack-size changes for review. IDs, translations and answer keys remain intact. Draft lessons are not packaged.

The primary AI task is a grounded English explanation and next learning step for the selected Arabic sentence. Optional questions are capped at 500 characters; sampled output must have exact fields and allowlisted curriculum references. Generated output never grades answers. The separate grade tool uses the canonical answer key. Text is rendered with textContent. On failure the curated sentence and token meanings remain available.

Practice history uses Anna app-scoped storage, not browser localStorage. It records only sentence ID, latest correctness and timestamp. Clearing uses an inline confirmation that works inside the sandboxed iframe. No external origins, account credentials or broad agent tools are requested by the manifest. Messages/questions are sent to host AI only when the learner requests coaching; no transcript is persisted by this app.

**Firebase account linking/shared-progress synchronization is not implemented.** Do not promise cross-platform progress. It requires a verified secure identity handoff and explicit learner consent; an Anna user ID must never be treated as a Firebase UID or authorization token.

## Validation evidence — November 27, 2026

- Current official CLI 0.1.69 strict validation passed (manifest schema 4; dispatcher schema 0.36.0).
- Six Node tests passed: trusted-context rejection, input bounds, canonical grounding, references/field validation, deterministic grading, failures and actual stdio protocol with an explicitly mocked sampling reply.
- Official local runtime 0.2.0a39 with `--no-llm`: real Executa grading and app storage passed; AI-disabled error recovery, clear history, lesson navigation and mobile layout passed. This harness stores data in memory and is not production persistence evidence.
- Public branch source is at `acc8b5a4f5239391613dc5375f4f5f05c3d86f85`; GitHub Actions run `45988326023` passed the Node 24 curriculum, strict validation, six-test and official no-LLM harness workflow.
- Native mobile support is declared in `ui.form_factors`; the harness initially correctly refused a mobile switch before that declaration was added.
- A browser confirmation dialog was blocked by the iframe sandbox; replaced with inline confirmation and verified.
- Local package audit: zero findings at installation.
- No authenticated live Anna host sampling, production persistence, Marketplace upload/review/publication, qualified MAU or grant has been verified.

The draft [Marketplace submission](MARKETPLACE_SUBMISSION.md), [maintenance plan](MAINTENANCE.md), and [local-harness screenshots](assets/) are ready for owner review. The screenshots contain no generated AI output and must be supplemented or replaced after a genuine host run.

## Release steps

Replace the development tool ID with the server-assigned ID consistently in manifest, Executa metadata and UI after registration. Authenticate the real host, execute the primary AI task and record its validated result, verify production storage isolation and mobile behavior, then complete Marketplace review/publication. Use the submission text below only after those results exist.

Suggested listing: **Sofer Sentence Coach** — “Understand one Arabic sentence with grounded AI coaching.” Describe native AI explanation plus curated comprehension checks, seven trusted sentences and private app-scoped practice history. Disclose the existing MIT app and official scaffold adaptation. Screenshots/video must show real host output, not the unit sampling fixture.

## Independent deadlines and qualification

The [official Anna forum](https://forum.anna.partners/t/turn-your-ai-agents-apps-into-recurring-monthly-grants-join-the-anna-ai-os-founding-builder-program-up-to-80k-month-pool/205), verified November 27, extends Founding Builder qualification through **March 31, 2027**. It requires Marketplace approval/publication and at least 200 qualified users in one calendar month; developer/QA/bot runs do not count. Grants depend on ongoing verified activity and are not guaranteed.

The separate [DoraHacks BUIDL page](https://dorahacks.io/hackathon/2349/detail) returned HTTP 405, and [staging llms.txt](https://staging.anna.partners/llms.txt) was inaccessible. The BUIDL deadline and developer-application cutoff therefore remain unverified; March 31 must not be substituted for either. Native implementation references came from the published [official CLI](https://www.npmjs.com/package/@anna-ai/cli), its SDK and schema packages. Marketplace review remains an external requirement.
