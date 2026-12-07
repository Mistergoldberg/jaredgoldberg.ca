# JG-REDESIGN-03C — Caption and photography refinements

## Scope and owner decision

The owner directed us to complete the other updates first and return to the form and Mailtrap afterward. This increment contains the public China caption, photography navigation, image resolution and accessibility work. The contact component, scripts and configuration remain unchanged; QA stays Calendly-only. No email provider request, credential setup, API handler, mail DNS change or staging POST/CSP exception was introduced. No production deployment, routing/analytics change, merge, deletion or new backup.

Review: https://qa.jaredgoldberg.ca/photography/ and https://qa.jaredgoldberg.ca/work/china.html. Use the existing private QA credentials; no credentials are included in this document. Draft PR #1 remains the review destination.

## Changes

The public caption is exactly “Commercial photography from the China years.” Generated duplicate uses share that value. Internal provenance retains unknown-client status.

The gallery wordmark is the sole semantic menu trigger, using local Raleway and the main wordmark treatment adapted for photographic contrast. Its menu contains Home, Projects, Work, About, Writing and Contact. Keyboard activation, Escape, focus containment/restoration, background inertness and mobile taps are tested. The gallery remains an independent full-screen application.

Viewport and JavaScript zoom restrictions are removed. A visually hidden “Behind the Camera” h1, previous/pause controls, meaningful manual slide announcements and reduced-motion behavior improve navigation without adding an editorial header. Original published HTML, frozen reference, recovered runtime and source photographs remain preserved; generated markup and scoped runtime copies contain the evolution.

## Image audit and before/after evidence

All 34 original photographs and all 17 landscape/portrait slide pairs were inspected. Existing derivatives remain unchanged. The original pipeline's recorded compression settings and new AVIF/WebP quality settings are documented in [asset management](../ASSET-MANAGEMENT.md). The new manifest adds 68 native-resolution files, 19,306,081 bytes; normal builds need neither the original collection nor Sharp.

The preview is narrow but often full-height, so sizing only from its width undersupplies its cover crop. Native responsive selection now considers both dimensions and DPR on initialization and every subsequent slide change. The next full-stage source must decode before activation. Initial hydration is bounded to active and adjacent slides.

| Viewport | DPR | First preview source width, before → after |
|---|---:|---:|
| 1440×900 | 1 / 2 | 480 → 1920 / 2560 |
| 1920×1080 | 1 / 2 | 480 → 1920 / 2560 |
| 2560×1440 | 1 / 2 | 480 → 2560 / 2560 |
| 390×844 | 3 | 480 → 1440 |
| 844×390 | 2 | 480 → 1920 |

Landscape originals are 2560×1440. Most portraits are 1440×2560; portrait 12 is 3328×4992. No artificial upscaling: a 2560px landscape source cannot provide true 5120px detail on a 2560px-wide DPR2 screen. Higher-resolution originals would be required.

- [All original dimensions, hashes and available derivatives](evidence/03c/photography-sources.json)
- [136 before selections](evidence/03c/photography-before.json) / [136 after selections](evidence/03c/photography-after.json)
- Preview crop: [before](../screenshots/phase-3c/gallery-preview-before-1920-dpr2.png) / [after](../screenshots/phase-3c/gallery-preview-after-1920-dpr2.png)
- Desktop: [before](../screenshots/phase-3c/gallery-before-1440.png) / [after](../screenshots/phase-3c/gallery-after-1440.png)
- Mobile: [before](../screenshots/phase-3c/gallery-before-390.png) / [after](../screenshots/phase-3c/gallery-after-390.png)
- Menu: [desktop](../screenshots/phase-3c/gallery-menu-desktop.png) / [mobile](../screenshots/phase-3c/gallery-menu-mobile.png)

A fresh-context Chrome lab sample at 150ms latency and 1.6Mbps down requested only three initial slides: 39,191 image-transfer bytes at mobile DPR1 (480px active portrait), 541,706 at mobile DPR3 (1440px), and 544,132 at desktop DPR2 (2560px). Subsequent next clicks reached decoded active images in 58–81ms after adjacent loading. These are single controlled samples, not field metrics or a guarantee for uncached/non-adjacent slides. [Network conditions and individual resources](evidence/03c/photography-network.json).

## Validation

25 preservation tests and four release tests pass. Both artifacts contain 41 canonical pages and 495 public files; link/asset/canonical/sitemap audit reports no failures and the heuristic secret scan reports no findings. Seven release-gate and eleven QA-host filesystem tests pass. All 34 original photograph hashes remain unchanged.

Both local staging/production release browser suites pass (41 pages each). Existing local suites pass: 77 shared viewport checks, essay/card imagery, all 27 essays, four professional accounts at 12 viewports, About, contact prototype and shared CTAs. Focused gallery tests cover menu/keyboard/mobile/orientation/zoom event handling, reduced motion, pause and decode-before-transition. axe-core 4.14.1 detects no WCAG A/AA violations at 390/1440 with the menu both open and closed. This resolves the detected 03B viewport restriction and missing heading; automated checks do not establish complete accessibility conformance.

Firefox/WebKit remain unavailable with pinned Playwright on this mac12-arm64 workstation, as documented in 03B. Physical iOS/Android pinch/swipe/orientation, manual VoiceOver/NVDA, real-device enlarged text and field performance remain outstanding. Earlier About prose, Maiden Voyage placement, professional relationships and production launch decisions remain pending.

## Exact artifact and protected QA execution

The Git-free export of `2dde8d23210178b896494b89d7426d1d864b1487` built and passed preservation/release checks without node_modules or original photo storage. Two complete staging builds/packages produced identical SHA-256 values.

- Package SHA-256: `90cecbd73946ee67077d2072d9fccfd38120a88317df96c36ea4e8139cb4a474`
- Package size: 48,883,966 bytes; 495 files, 41 canonical pages.
- Manifest SHA-256: `406d2016f0ce2e66b3a19aa79662f562390edfad09fff8b27550179519c1009e`
- Active immutable QA release: `2dde8d232101-90cecbd73946`.
- Retained prior website release: `3ebe4ce7fc08-13b3f61b83e9`.

The exact package was uploaded, checksum-verified and sealed. Candidate → prior full 03B website → candidate passed under the deployment lock. Each activation verifies every served file through trusted TLS at the direct origin and checks anonymous/wrong-credential denial and privacy headers. Both releases remain available. No backup, Nginx reload, authentication change or security-policy exception was needed.

Public HTTPS checks verify all 495 files against the manifest and confirm that every one rejects anonymous and incorrect credentials. All 41 pages retain canonicals; analytics is absent, private files are excluded and POST remains denied. Hosted gallery keyboard/mobile/orientation/decode and axe checks pass. The existing shared QA suite also passes its 77 viewport checks, all 54 essay hero viewports and illustrated-card navigation checks. Existing QA credentials remain private and unchanged. Trusted TLS/SAN/expiry and DNS-only resolution are verified; the vhost and deployment tool hashes match 03B.

All 141 protected production/non-QA Nginx entries are identical before and after. The earlier successful backup evidence remains untouched. Historical backup fixture tests also pass (16 preflight, 20 recovery), with no live backup operations.

[Artifact identity](evidence/03c/artifact.json) · [Install](evidence/03c/install.json) · [Activation and rollback](evidence/03c/activation.json) · [DNS/TLS/configuration](evidence/03c/infrastructure.json) · [All-file HTTPS validation](evidence/03c/qa-chromium.json) · [Gallery functionality](evidence/03c/photography-functional.json) · [Accessibility](evidence/03c/photography-accessibility.json) · [Production before](evidence/03c/protected-before.json) / [after](evidence/03c/protected-after.json).

Final evidence/documentation commits do not change the deployed public artifact. Production deployment, photography route restoration, `/money/` activation, analytics and merge still require separate authorization. Contact/Mailtrap will be handled in the later step requested by the owner.

## Repeating focused gallery checks

Run the existing local preview, then `node scripts/verify-photography-03c.mjs`, `node scripts/verify-photography-network.mjs` and `PHOTO_PHASE=after node scripts/audit-photography-browser.mjs`. The historical before capture was made against the prior implementation; do not overwrite it with the new gallery.

For axe, install its pinned test-only package outside the repository (`npm install --prefix /tmp/jg-axe --no-save axe-core@4.14.1`), then run `AXE_PATH=/tmp/jg-axe/node_modules/axe-core/axe.min.js node scripts/verify-photography-accessibility.mjs`. No runtime dependency is added. Hosted functional/axe checks use `PREVIEW_URL=https://qa.jaredgoldberg.ca` and `QA_CREDENTIALS_FILE` pointing to the existing private JSON file; never put a password in the command.

Hosted visual captures: [gallery desktop](../screenshots/phase-3c/chromium-photography-1440.png), [gallery mobile](../screenshots/phase-3c/chromium-photography-390.png), [China desktop](../screenshots/phase-3c/china-desktop-top.png), [China mobile](../screenshots/phase-3c/china-mobile.png). Unchanged-page regression captures are retained in the local review workspace; representative changed-page captures are tracked here.

## Subsequent owner refinement — left menu and simplified controls

The owner requested removal of Previous/Pause buttons and a left-side menu. This supersedes the button presentation shown in the initial 03C captures. The wordmark opens the menu from the left; next-preview, swipe/wheel and arrow-key navigation remain. Reduced-motion behavior, responsive sources, keyboard focus containment/restoration and zoom remain intact. Local preservation (25), release (4), focused gallery and axe checks pass. Current screenshots and exact-release receipts are recorded in `evidence/03c-refinement/` and `../screenshots/phase-3c-refinement/`. Production and the deferred contact work remain unchanged.

### Refinement deployment identity

Current QA source: `4a441e32afffc66d4b37d99d356237291fa66536`. Package SHA-256: `89fcde901e6d1af9be2b7be48cc36f54f07dd14da4fb188fbdc1091584a4bac4` (48,883,731 bytes). Manifest SHA-256: `dffaa657e7a4ff511e78c3c908e18b9734f3504e020a69bcdf157c57c9aade81`. Exact Git-free rebuild/package reproduction passed. Atomic activation verified all 495 files and retained `2dde8d232101-90cecbd73946` as predecessor. All 141 protected production/configuration entries remain unchanged. No hosting policy or form change.

[Activation](evidence/03c-refinement/activation.json) · [Artifact](evidence/03c-refinement/artifact.json) · [Left menu desktop](../screenshots/phase-3c-refinement/gallery-menu-desktop.png) · [Left menu mobile](../screenshots/phase-3c-refinement/gallery-menu-mobile.png). The previous 03C identities and screenshots above are retained as historical evidence.

Hosted refinement validation passes: all 41 canonical pages and 495 public files, exact bytes and per-file anonymous/incorrect-credential denial, noindex/no-store, no analytics/live submissions, left-menu desktop/mobile interactions and axe checks with menu open/closed. The orientation test now waits for asynchronous source selection before checking the decoded portrait. [Hosted receipt](evidence/03c-refinement/qa-chromium.json) · [Functional checks](evidence/03c-refinement/photography-functional.json) · [Accessibility](evidence/03c-refinement/photography-accessibility.json).
