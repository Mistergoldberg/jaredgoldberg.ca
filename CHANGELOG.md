# Changelog

## Favicon — December 7, 2026 · v1.0.4

- Recreated the supplied `.org` circular favicon as editable SVG, with a black center, retained cream middle ring and site-red (`#ff0033`) outer ring.
- Added all five existing PNG sizes and the Apple touch icon under `src/assets/favicon/`; generated pages use fresh `/assets/favicon/` URLs to bypass the observed 30-day cache while preserving protected baseline files.
- Preview build, 25 preservation checks, four release checks, link/asset audit, visual inspection and derivative dimension/color checks passed.
- Deployed source `72006873ab2a8eb8087d70950f5b10f0aa2a8fc1` from two identical clean builds. All 502 files passed origin/public integrity checks; all six live icons match the artifact. Protected QA remains unchanged. [Release receipt](docs/release/evidence/favicon/release.json).
- Canonical `/Volumes/Development-QA/DEVELOPMENT-OPERATING-FRAMEWORK.md` was unavailable during implementation, then available and read before deployment; project-specific maintenance boundaries apply.

## JGCA-03 — December 7, 2026 · v1.0.3

- Changed shared site and photography accent colours to `#ff0033`.
- Deployed through the existing release process; build and production integrity checks passed.

## JGCA-02 — December 7, 2026 · v1.0.2

- Changed shared contact headings to “Need a hand?” while preserving the paragraph.
- All shared “Start a conversation” links now open Calendly directly.
- Updated existing heading assertions; continued the owner-authorized rollout without QA suites. Build and existing production integrity checks passed.

## JGCA-01 — December 7, 2026 · v1.0.1

- Replaced the homepage hero with the supplied `Jared-Profile-4-3.jpg`.
- Updated shared site accents and photography branding to `#871721`; used a white photography wordmark background for legibility.
- Deployed source `205abec` through the existing production release process. Both builds produced the same package and origin/public integrity checks passed.
- Skipped QA testing at the owner's request. Protected QA, CSP, analytics suppression and frozen references remain unchanged.

## JG-CLOSEOUT-01 — December 7, 2026

- Recorded acceptance of the completed redesign/production launch and transition to ordinary maintenance.
- Updated roadmap, maintenance instructions and current README status; retained historical release evidence.
- Verified 41 public sitemap pages, canonical/indexability directives, preserved CSP and anonymous QA protection without deployment.
- Initially recorded the current legacy script bytes and CSP-blocked beacon attempts. Jared subsequently disabled RUM injection and confirmed the exact-URL purge; fresh checks of 42 pages found no beacon injection or analytics attempts, with CSP unchanged. Search Console review remains pending.
- Reclassified unsupported browser automation and outstanding manual accessibility checks as maintenance items; no infrastructure or runtime changes.

## JG-REDESIGN-01C · Professional practice · 2026-12-05

- Added a five-experience professional index and reusable case-study renderer, with China as the source-backed first case. Retained the original index introduction and all eight China prose sections.
- Added Work to shared navigation and reused the photography project without assigning an unknown client. Image and related-reading proposals remain pending.
- Introduced a quieter numbered treatment for first-essay headings and contents without changing preserved source text or IDs.
- Resolved prototype provenance using the independently supplied matching Git blob hash; recorded historical-object dependency maintenance.
- Added viewport-sized mobile review images, professional preservation checks, expanded Chrome coverage and a dedicated 01C review guide.

## JG-REDESIGN-01 · Public review preparation · 2026-12-05

- Verified a clean-checkout build, nine preservation tests, and Chrome checks across seven viewport widths; recorded results and refreshed review captures.
- Fixed a browser-test race by waiting for series disclosures to open after navigation.
- Reviewed tracked files and branch history for credentials, private materials, and sensitive configuration; documented the checksum-only scanner false positive.
- Added full-history clone instructions and direct links to source, design documentation, screenshots, and validation evidence. Draft review targets `main`, the redesign baseline; production release remains HOLD.

## JG-REDESIGN-01B · Field Guide review candidate · 2026-12-05

- Added illustrated Field Guide, complete theme-filterable archive and preserved five-arc reading paths.
- Added structured editorial inventory, explicit candidate project relationships and a retained foreword page.
- Created image-association manifest and six contact sheets for 68 source images; optimized one new selected illustration.
- Refined first essay with original arc identification, contextual Money Club section and related writing from the same arc.
- Versioned only the curated photography runtime bundle and added a persistent home route; external original folders remain untouched.
- Documented prototype discrepancy, asset lifecycle and future photography restoration plan.
- Extended preservation, responsive, keyboard, no-JavaScript and gallery checks. Production release remains HOLD.

## JG-REDESIGN-01 · Phase 1 review candidate · 2026-12-05

- Preserved the landing prototype, assets and desktop/tablet/mobile baseline screenshots.
- Audited Git/deployment history, 39 pages / 26 essays, metadata, sitemap, navigation, photography and related `.org` patterns.
- Added a local static build/preview workflow with shared header, footer, project cards, essay cards, section headings and contact CTA.
- Recreated the landing from shared components and added the first essay at `/writing/if-luck-is-structural/`, preserving its body and metadata.
- Added intrinsic-ratio essay hero, contents links, calculated reading estimate, long-form typography, compact project grid and related writing.
- Reused the existing contact destination. Updated generated legacy/gallery menus from shared navigation data.
- Recovered the original gallery script from Git for the preview; left its source application and images untouched.
- Added byte-level preservation tests and responsive browser checks, with review screenshots.
- Production source files and hosting remain unchanged. No push, release or deployment.
