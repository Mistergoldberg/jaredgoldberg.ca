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

Deployment receipts and final source/package identity are appended after exact-Git export verification and protected activation. The established lock, immutable directories, checksum verification, atomic switch and predecessor rollback are retained. Production remains unchanged.
