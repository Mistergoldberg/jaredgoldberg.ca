> Current review: [JG-REDESIGN-02A](review/02A.md). The record below is historical; its outstanding design/image questions are superseded by [creative acceptance](CREATIVE-ACCEPTANCE.md) and the authoritative image inventory.

Current candidate: [02C complete professional portfolio](review/02C.md). Previous increment: [02B About and Maiden Voyage](review/02B.md).

# Phase 1 review · 2026-12-05

Development branch: `redesign/JG-REDESIGN-01`.

- Publication baseline: `142a22f`.
- Frozen master and baseline screenshots: `fbf521b`.
- Shared build, components and first essay: `7c1ba44`.
- Documentation and screenshot commit follows these; see `git log -3 --oneline`.

## Working previews

Start with `npm run dev` if the local server is not running.

- [Landing](http://127.0.0.1:4173/)
- [First essay](http://127.0.0.1:4173/writing/if-luck-is-structural/)
- [Photography](http://127.0.0.1:4173/photography/)
- [Frozen reference](http://127.0.0.1:4173/landing-prototype.html)

## Captures

| Page | Desktop | Tablet | Mobile |
|---|---|---|---|
| Reference | [Desktop](screenshots/baseline/desktop.png) | [Tablet](screenshots/baseline/tablet.png) | [Mobile](screenshots/baseline/mobile.png) |
| Landing | [Desktop](screenshots/phase-1/landing-desktop.png) | [Tablet](screenshots/phase-1/landing-tablet.png) | [Mobile](screenshots/phase-1/landing-mobile.png) |
| Essay | [Desktop](screenshots/phase-1/essay-desktop.png) | [Tablet](screenshots/phase-1/essay-tablet.png) | [Mobile](screenshots/phase-1/essay-mobile.png) |
| Photography | [Desktop](screenshots/phase-1/photography-desktop.png) | — | [Mobile](screenshots/phase-1/photography-mobile.png) |

## Verified

Five preservation tests pass. They cover the frozen master and all original published source hashes, verbatim essay content/metadata/series links, project subset rendering, preview indexability restrictions and production-build refusal, and original gallery code/markup.

Chrome checks pass at 320, 390, 768, 834, 1024, 1440 and 1920px for both new pages. Tests cover no overflow, aligned reading columns, loaded images/font, unique IDs and h1, local destinations/fragments, 200% text, keyboard skip links, shared legacy/gallery menu destinations and gallery slide advance. No browser exceptions. See `audit/browser-results.json`.

The development watcher was separately tested by changing a source-module label, observing the rebuild in served HTML, restoring the file and verifying the restoration. No test marker remains. Browser screenshots represent the final restored content.

## Outstanding

- Review design before broader template rollout; no claim of user acceptance.
- No `(1)` prototype file located; current `landing-prototype.html` is frozen as the master used here.
- Illustration is a relevant existing editorial match, not a verified historical publication pairing.
- Photography assets are pre-existing untracked local dependencies; durable versioning is required before a release or clean-clone handoff.
- Public photography is 410. Routing, rollback, analytics and indexability require a separately authorized production increment.
- Existing About/work pages and the other essays retain their current presentation; their main menu destinations are shared in preview. The illustrated Field Guide index is the next design increment.
- No physical-device, full-gallery performance, external-service submission or full-origin reconciliation test was performed.

No production deployment or push was performed. Original published source is unchanged. Only the pre-existing `money/` and `photography/` folders should remain untracked after the review commits.
