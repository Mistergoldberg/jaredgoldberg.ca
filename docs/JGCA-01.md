# JGCA-01 — Portrait and accent

2026-12-07. New JGCA development cycle, explicitly authorized for production rollout and Git updates. This scoped update does not reopen the completed redesign.

- Homepage hero uses the supplied root `Jared-Profile-4-3.jpg` (1500 × 1797, 223 KB). The build copies the original bytes to `/assets/Jared-Profile-4-3.jpg`; no duplicate source or image conversion is needed. Existing responsive framing is retained.
- Shared accent becomes `#871721`: wordmark, hero emphasis, links, selection, focus and other existing accent treatments. Photography's separate wordmark and menu focus use the same value. Its wordmark has an opaque white background so the darker accent stays legible over photographs.
- Frozen design references, original narratives, routes, CSP, analytics suppression and protected QA are preserved.
- Work branch: `JGCA/01-portrait-accent`, based on main and incorporating the existing closeout documentation commits.
- Owner requested rollout without QA testing. No browser QA, test suites or staging deployment are run for this increment. Existing build baseline guards, deterministic packaging and production activation checks remain in use.

Deployment status: **LIVE**, v1.0.1, 2026-12-07 at 14:57 EST.

- Deployed source: `205abec42f0865e3fd6b7d0534d3fd6ad43152cb` (main merge).
- Immutable release: `205abec42f08-b3eae292d079`.
- Two clean builds/packages produced the same checksum. Existing activation checks passed for all 496 artifact files at origin and public edge.
- Public homepage matches the release bytes, references the supplied portrait and retains the existing CSP without a Cloudflare analytics beacon.
- Protected QA remains on `4a441e32afff-89fcde901e6d`, with anonymous access returning 401. No staging rollout or browser/test-suite QA was performed.
- [Machine-readable release receipt](release/evidence/jgca-01/release.json). The subsequent documentation commit records deployment evidence; the release tag identifies the deployed source above.
