# Existing work disclosure

Git history shows Sofer began on 2026-10-22, before the hackathon period that starts November 11, 2026. The original project was a small Arabic-learning proof of concept, not a new hackathon-period project.

## Existing before November 11

- React/Vite application with home, lesson list/player, alphabet, progress, and responsive layout.
- Three A1 lessons totaling seven sentences, Arabic word annotations, comprehension questions, deterministic grading, and local progress with migration support.
- Optional Token Factory AI tutor with curated fallback.
- Optional Better Auth/PostgreSQL account sync, review data, and a database-backed dictionary.
- Express API, Docker build, CI, and existing automated unit, integration, accessibility, and Playwright coverage.

## Work implemented during the hackathon period

- Firebase AI Logic SDK integration for hybrid inference with response-source reporting and user-initiated device-model preparation.
- Firebase App Check, Firebase Auth, Firestore-owned progress sync, and Firebase Hosting preparation.
- Expanded curriculum metadata, content-trust separation, practice/review experiences, and product refinements.
- Integration/security/evidence documentation, production Hosting, real Auth/progress verification; AI runtime demonstrations remain pending.
- November 26–27: Community/Messenger adapted from the owner-supplied message-board archive, with provenance in `docs/community/ARCHIVE_ADAPTATION.md`; new social code is not part of the original October learning app.

This is an engineering disclosure draft based on the available Git history and repository state. The participant should review it against the official rules and any off-repository work before submission. No eligibility claim is made here.

Audit baselines: original historical checkpoint `55f613111048cb7edccfea2da9edda398650d4c2`; current-session start `02031c26afd61aa01fd23e8c554ebaaf31c56211`; deployed Firebase checkpoint `967e0db`. Superseded planning documents are recoverable in Git history; they were consolidated to avoid conflicting release instructions.
