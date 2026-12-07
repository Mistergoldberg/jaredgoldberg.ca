# JGCA-02 — Direct conversation link

2026-12-07. Continue the authorized JGCA site-wide update and direct production rollout workflow.

- Shared contact heading: **Need a hand?** The **Get in touch** label and supporting paragraph are unchanged.
- All 36 shared **Start a conversation** links go directly to `https://calendly.com/me-mistergoldberg/30min` in the same tab.
- Contact page heading also uses **Need a hand?** Existing Contact navigation and the `/contact/` route remain available.
- Updated existing preservation/browser assertions to reflect the new heading; no test infrastructure added. Browser QA and test suites remain skipped under the owner's rollout instruction. Build guards and existing production integrity checks remain in use.
- Frozen references, original source content, protected QA, CSP and analytics suppression remain unchanged.

Deployment: **LIVE, v1.0.2**. Deployed source `dbe694fd427284c984f43aa298dbf73ff4ecdd6a`; release `dbe694fd4272-26367e3db9ac`. Both builds produced the same package checksum. Existing origin/public integrity checks passed for all 496 files; the public homepage matches the release. Protected QA remains unchanged and returns 401 anonymously.

[Release receipt](release/evidence/jgca-02/release.json). The release tag identifies deployed source; the subsequent documentation commit records this receipt.
