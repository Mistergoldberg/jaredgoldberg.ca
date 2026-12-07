# JGCA-03 — Accent colour

2026-12-07. Updated the shared site accent, photography wordmark and photography menu focus from `#871721` to `#ff0033`. Existing layout, copy, contact behaviour and frozen design references remain unchanged.

Continued the authorized direct rollout workflow without browser QA or test suites. The two production builds produced identical packages and include the requested colour in both active stylesheets.

**LIVE: v1.0.3**, source `4edc30b3c980fe7f53c113faa5d97a8cb1e3c39e`. Existing origin/public checks passed for all 496 files. Both public stylesheets match the artifact and contain `#ff0033`. Protected QA is unchanged and returns 401 anonymously.

[Release receipt](release/evidence/jgca-03/release.json). The tag identifies deployed source; the documentation commit records the rollout.
