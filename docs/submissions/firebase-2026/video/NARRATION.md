# Sofer Firebase Hybrid AI demo narration

Target: under three minutes. English synthetic narration with burned-in captions. Every product shot is recorded from the live `aisofer.tech` deployment on November 27, 2026.

## 1 — Introduction

Sofer helps complete beginners read Arabic through real sentences. The core learning path needs no account, and progress stays on the learner's device. Start with a reviewed greeting, see the Arabic, transliteration, and meaning, then move from recognition to understanding.

## 2 — Deterministic learning

Each Arabic token opens curated word meaning and grammar context. Learners can mark a difficult word for later practice. Comprehension questions use reviewed answer keys, never generated text. After an answer, Sofer gives deterministic feedback, advances to the next sentence, and restores progress after a reload.

## 3 — Firebase hybrid AI boundary

The optional tutor is grounded in the selected reviewed lesson. Learners can choose on-device, cloud, or preferred fallback routing through Firebase AI Logic. Sofer reports on-device use only when the SDK returns an on-device inference source. This recording environment does not have a genuine Chrome device model. The single authorized production cloud request reached Firebase with App Check and a strict response schema, but returned rate limit error four twenty-nine. Sofer kept the curated lesson available and did not label the fallback as model output.

## 4 — Practice, progress, and Dictionary

Learning continues when AI is unavailable. Practice includes vocabulary recall and sentence reconstruction. Progress records answered questions, tricky words, and review activity locally. The same-origin Dictionary searches a reviewed seventeen-entry lexicon through an App Check protected Cloud Run API backed by PostgreSQL.

## 5 — Community and Messenger

Community discussions and private two-member Messenger conversations help learners stay engaged. Firestore rules enforce authorship, membership, canonical conversation pairs, reporting, blocking, and tombstone deletion. User-written content remains separate from reviewed curriculum and never becomes an answer key.

## 6 — Architecture and close

Sofer combines React and TypeScript with Firebase Hosting, Auth, Firestore, App Check, and Firebase AI Logic. Cloud Run and Cloud SQL support the reviewed Dictionary. The source, tests, security review, evidence ledger, and existing-work disclosure are public. Sofer keeps deterministic Arabic learning usable while making every AI boundary visible.

Live app: `aisofer.tech`. Source: `github.com/RafalW3bCraft/sofer`.
