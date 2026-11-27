# Community and Messenger operations

Community is publicly readable. Posting/reporting requires the existing Firebase email/password account. Public names are generated aliases, not verified identities; this is pseudonymous participation, not a promise of anonymity. Emails are not stored in social documents.

Messenger uses a contact code (Firebase UID) exchanged directly between learners. It has no email directory. New conversations may be created with any valid-looking code; a nonexistent recipient will never receive the conversation. A contact code is an address, not a secret authorization credential. Conversation membership is immutable, and reads require membership. Blocking stops new messages in both directions until the blocker unblocks; it does not erase history. Messages are not end-to-end encrypted and project operators can access stored data.

Posts/messages are plain text up to 2,000 characters. Writes and conversation creation require a matching atomic rate marker, with five seconds between actions per account. This is not a global anti-abuse guarantee; operators should monitor quotas and account abuse. New-account spam remains possible. Auth and App Check are complementary controls, not financial caps.

Removal replaces text with `[deleted]` for both participants while retaining authorship/timestamps. Reports are immutable subcollection documents with a reason and server timestamp. Only an operator/custom `moderator` claim can read reports. There is no promise of automatic review or response time. Operator workflow: inspect reports in Firebase Console, inspect referenced content, remove abusive content via authenticated moderation tooling or Admin SDK, and disable abusive accounts in Authentication. Do not grant moderator claims to ordinary users. No moderator claim was added by this release.

Queries load 20 recent discussions, 50 recent replies/messages, and at most 30 conversations. Full archival pagination, attachments, notifications, read receipts, account deletion and an in-app moderator dashboard are not implemented. This is a bounded first release, not a claim of feature parity with a mature messaging platform.

Community and Messenger content never enters AI curriculum grounding, grading, local-progress merge, or Anna grant MAU evidence. Public smoke tests must remove temporary posts, replies, conversations, reports, rate markers and QA accounts afterwards. Never remove real learner data as test cleanup.
