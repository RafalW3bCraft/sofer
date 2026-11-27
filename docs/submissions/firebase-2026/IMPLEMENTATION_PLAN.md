# Completion plan and acceptance gates

| Priority | Work | Acceptance / current outcome |
| --- | --- | --- |
| P0 done | Tutor contract, deadlines and honest readiness | Shared validated contract and regression tests; actual generation still separately gated |
| P0 done | Production deployment and domain | Firebase Hosting and apex live; eleven routes, Dictionary API and guest/Auth/sync checks pass |
| P0 done | App Check integration | CSP corrected for installed SDK endpoint; real token exchange 200 and authenticated outgoing request |
| P1 done | Community/Messenger using supplied source | Adaptation/attribution preserved, emulator and real two-user flows pass; archive removed |
| P1 done | Repository organization | Firebase configuration in firebase/, Markdown under docs except README, duplicated outdated reports consolidated |
| P0 pending | Real cloud/device proof | Paid-call approval and supported desktop needed; preserve honest source labels |
| P0 pending | Public source/video/contest form | Owner publication, eligibility, real <=3-minute video and final submission |
| Later | Arabic expansion | Qualified review before promoting drafts |
| Later | Optional dictionary API | Approved database/Cloud Run configuration and real SQL checks |
| Separate | Native Anna app | Separate branch, actual host validation, Marketplace approval and qualification evidence |

Deploy sequence: inspect worktree → targeted tests → build → stage public artifacts → deploy rules/Hosting → verify public behavior → record version/evidence. Rollback through Hosting release history; deploy previous reviewed rules separately if required.
