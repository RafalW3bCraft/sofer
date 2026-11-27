# Anna release and maintenance plan

## Release checks

Run with the repository's Node 24 line and current pinned Anna CLI:

```sh
npm ci
npm --prefix apps/anna ci
npm --prefix apps/anna run sync:curriculum
git diff --exit-code -- apps/anna/bundle/curriculum.json apps/anna/executas/sofer-sentence-coach/curriculum.json
npm --prefix apps/anna run validate
npm --prefix apps/anna test
npm --prefix apps/anna audit --omit=dev
```

Then run the official native harness with `--no-llm` and `apps/anna/scripts/verify-local.mjs`. Before Marketplace upload, repeat against the authenticated host and verify a genuine sampled response, app-scoped persistence, deletion and both form factors. Local mocks and the no-LLM runtime never satisfy host acceptance.

## Monthly maintenance

1. Check current Anna CLI, schema/runtime release notes and Marketplace policy changes. Update one dependency at a time and repeat all release checks.
2. Exercise the primary host-AI flow, deterministic grading, storage load/save/delete, mobile layout and unavailable-host fallback.
3. Review sampling errors, timeouts and user reports without collecting learner prompts in project logs.
4. Confirm the packaged curriculum still contains exactly the three trusted lessons and seven sentences. Content expansion requires qualified Arabic review before it can become trusted or affect grading.
5. Record the shipped version, Marketplace status and meaningful maintenance change. Keep grant and MAU claims tied to Anna's server-side records.

## Security and privacy response

- Treat learner questions and sampled output as untrusted data. Keep input/output bounds, exact response fields, allowlisted references and text-only rendering.
- Never put a PAT, account credential, learner question or platform token in source, CI logs, screenshots or issue reports.
- Revoke an exposed developer token immediately through the current CLI/Developer Console, rotate affected credentials and publish a factual incident note.
- If host sampling becomes unreliable, retain curated learning and deterministic grading, show the unavailable state and pause publication if the primary AI function no longer works.
- If storage deletion fails, retain the prior local view, show an error and investigate before claiming deletion.

## Ownership and rollback

Tag each approved Marketplace source release and retain the previously accepted package as the rollback target. The maintainer owns monthly policy review, dependency updates, host smoke evidence and response to Marketplace feedback. Anna platform review, production telemetry and qualified MAU remain external evidence; repository tests cannot establish them.
