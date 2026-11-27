# Supplied message-board adaptation

Source: owner-supplied `anonymous-chat-room-master.zip`, SHA-256 `300860510b5d4183b53d93225ba5a0752af39190dc18b12ba7d44b8211929725`. Its package metadata declares MIT and identifies [freeCodeCamp's message-board boilerplate](https://github.com/freeCodeCamp/boilerplate-project-messageboard). No separate copyright/license file was included in the archive; attribution is preserved here rather than inventing an author or claiming the whole archive was authored for Sofer.

Actual code adapted: the reply projection in `routes/api.js` becomes `previewReplies` in `shared/social.ts`. It retains bounded projection of id/text/date and corrects oldest-three to latest-three. The archive's thread/reply create, list, report and deletion flows inform `Community.tsx`, `SocialPostCard.tsx`, and the Firestore adapter. UI forms are rebuilt as React components using Sofer's existing design system. Messenger adds a separate two-member authorization model that was not present in the archive.

Corrections to source assumptions:

- MongoDB global thread queries ignored the board identifier. Sofer has an explicit community collection and per-thread reply subcollections.
- Plaintext deletion passwords become authenticated author-only tombstone deletion. No deletion passwords are stored or returned.
- jQuery string concatenation of untrusted messages becomes React text rendering. No HTML injection or remote jQuery dependency is retained.
- Unbounded embedded replies become bounded realtime queries (20 threads / 50 replies / 50 messages).
- Anonymous reports become authenticated immutable reports, readable only by moderator claims/operator tooling.
- Server-enforced five-second write throttling, exact field validation, server timestamps and private conversation membership are tested with Firestore emulators.
- No obsolete Express/Mongoose/Helmet dependencies, old tests, or copied test endpoints are added to production.

The supplied archive was removed on November 27 after adaptation, emulator tests and real two-user production verification, as requested. Canonical implementation and attribution remain; no extracted legacy server is shipped. Sofer's existing MIT LICENSE remains unchanged.
