# Dictionary backend runbook

Sofer's dictionary is a same-origin Firebase Hosting route backed by the
`sofer-api` Cloud Run service in `us-central1`. It reads a versioned PostgreSQL
lexicon seeded only from the three reviewed lessons. Firebase remains the only
identity and learner-state system.

## Deploy

Run `infra/gcp/deploy-sofer-api.sh` from the repository root with an authenticated
Google Cloud CLI account that can administer the `sofer-ai` project. The script
creates the low-cost, single-zone PostgreSQL 17 instance, two database users,
Secret Manager entries, migration job, and Cloud Run service. It never prints or
writes generated database passwords.

The runtime account receives only schema usage and `SELECT` on
`lexicon_entries`. The migration password is attached only to the one-shot setup
job. The API uses at most five database connections and Cloud Run is bounded to
two instances.

## Health and rollback

- `/api/health` reports process liveness without database details.
- `/api/ready` returns 200 only when PostgreSQL accepts a query.
- `/api/dictionary/lookup?q=...` requires `X-Firebase-AppCheck`.

Before a schema change, create an on-demand Cloud SQL backup. Roll back Cloud Run
by routing traffic to the preceding revision, restore the preceding Hosting
release, and restore the database backup only when the schema/data itself changed.
The pre-dictionary Hosting rollback target is `6bbbc0372b0a479a`.

This shared-core, zonal database has no high-availability or SLA claim. A regional
or dedicated tier is an explicit post-submission production gate.
