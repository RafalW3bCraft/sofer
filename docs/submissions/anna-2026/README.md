# Anna submission status — November 27, 2026

Native work is isolated on `feature/anna-sentence-coach`; the Firebase release does not include or deploy the Anna app. That branch contains `apps/anna` and `docs/anna/README.md` with reproducible setup, architecture, evidence and remaining gates.

Implemented: native Anna runtime UI, Node Executa with bounded host sampling, trusted curriculum grounding and output validation, deterministic grading, app-scoped practice storage, clearing, safe errors and mobile layout. Original three trusted lessons/seven sentences are packaged; draft lessons are excluded.

Verified locally: official CLI 0.1.64 strict schema validation; six backend/protocol tests; official local runtime's actual grading/storage/clear/mobile flow with LLM deliberately disabled. A mocked sampling reply appears only in the clearly labeled protocol test. No successful real Anna AI response or production persistence is claimed.

Remaining: owner developer authentication, assigned production tool ID, actual host AI execution and storage validation, secure Firebase account linking/shared progress, Marketplace review/publication and real qualified-user acquisition. No MAU, grant, publication or acceptance claim is made.

The [official forum](https://forum.anna.partners/t/turn-your-ai-agents-apps-into-recurring-monthly-grants-join-the-anna-ai-os-founding-builder-program-up-to-80k-month-pool/205) verifies the qualification extension to **March 31, 2027**, including Marketplace publication and 200 qualified monthly users. This is not a BUIDL deadline. The [DoraHacks page](https://dorahacks.io/hackathon/2349/detail) returned 405 and staging documentation was inaccessible; separate application/BUIDL deadlines remain unverified. QA/bot runs must not be counted toward qualification.
