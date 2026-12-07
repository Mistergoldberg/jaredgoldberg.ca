# JG-REDESIGN-01 roadmap

Status: **CLOSED — ordinary website maintenance**, JG-CLOSEOUT-01, 2026-12-07. Jared accepted the redesign and production launch as complete. The accepted redesign remains closed; production is now v1.0.3 following the scoped JGCA updates, and protected QA remains in place. See [closeout record](JG-CLOSEOUT-01.md) for the narrow remaining account-dependent cleanup.

## JGCA — current development cycle

**Deployed: v1.0.1**, JGCA-01 (2026-12-07): owner-requested homepage portrait replacement with `Jared-Profile-4-3.jpg` and site-wide accent `#871721`. Direct production rollout is authorized; browser QA and test suites are waived for this increment. Retain the established build/package and deployment integrity checks. See [JGCA-01 release record](JGCA-01.md).

**Deployed: v1.0.2**, [JGCA-02](JGCA-02.md): updated the shared contact heading to “Need a hand?” and linked “Start a conversation” directly to Calendly. Continuing the authorized direct rollout workflow without browser QA.

**Deployed: v1.0.3**, [JGCA-03](JGCA-03.md): changed the site-wide accent to `#ff0033`. Existing build/deployment integrity checks passed; browser QA remains skipped under the rollout instruction.

## Current maintenance scope

JGCA-04 — shared essay alignment: extend every `.essay-reading` column to the same outer right edge as the hero media, including wide viewports; retain the contents column, mobile stacking and original text. Inherits `/Volumes/Development-QA/DEVELOPMENT-OPERATING-FRAMEWORK.md` (read from the canonical share). Scope is shared CSS and design documentation; owner authorized the update and Git push on `redesign/JG-REDESIGN-01`, with QA skipped. This increment does not deploy production or alter infrastructure.

1. **Complete:** Jared disabled Cloudflare-injected analytics through his authenticated dashboard.
2. **Complete:** Jared confirmed purging only `https://jaredgoldberg.ca/assets/js/wiki.js?v=20260707-menu-compass`. Fresh checks of all 41 sitemap pages plus /money/ show zero analytics attempts; the script hash is correct and CSP is unchanged.
3. Review the verified .ca Google Search Console property for indexing, sitemap status and unexpected URL errors; distinguish Google's reports from public HTTP/sitemap checks.
4. Correct demonstrated consequential defects. Future development needs a specific content, functionality or business requirement.

Unsupported Firefox/WebKit automation and outstanding physical-device/manual accessibility checks are maintenance items, not project-closure blockers or a reason to develop more infrastructure. No new testing infrastructure, performance program, backup development, scheduled jobs or disruptive production rollback rehearsal. Money Club resource migration, Mailtrap and GA4 integration are out of scope.

Preserve the existing production website, protected QA, retained original root, recovery materials and release history. Continue the established branch-from-main workflow. Documentation-only closure does not deploy a new website or change the release tag.

## Historical project record

The phases below retain their original sequence and decisions for provenance. Earlier “next increment,” “pending,” “HOLD,” and release-gate language describes those phases at the time; it does not reopen the accepted redesign or supersede this closure instruction.

## Phase 1 — Foundation and first editorial page

Completed: existing Git/deployment/content audit; dedicated branch; frozen prototype/assets and baseline desktop/tablet/mobile captures; shared components and preview-only builder; working homepage; first essay with existing content/illustration; compact projects; related writing; existing contact route; source preservation checks; responsive browser verification. Shared navigation data also feeds the preview’s legacy menus and photography menu.

## Phase 1B — Field Guide, completed technically

- Built illustrated `/writing/`, five native disclosure-based investigations, six provisional theme filters and complete 26-essay archive.
- Retained original non-arc index prose at `/writing/foreword/` and all source HTML unchanged.
- Added structured editorial inventory, explicit relationships, four image proposals and six review contact sheets covering 68 sources.
- Refined first essay with arc identification and a contextual Money Club connection; no bulk essay migration.
- Tracked only photography's required optimized runtime bundle; fresh clones no longer require the original working folder. Production 410 restoration remains a documented future step.

## Phase 1D — Editorial imagery and card functionality

- Reconciled 26 title-matched user-confirmed images against Hero-Image-Collection; no missing or duplicate matches. Maiden Voyage remains unmatched because no source essay exists in the preserved inventory.
- Added 102 tracked WebP derivatives (10.7 MB), a single shared image resolver, responsive source sets and original/derivative hashes. Normal builds do not read SynologyDrive.
- Linked illustrated card images to the same essay as the title/read link; preserved frame proportions with contained images and a restrained brightness hover/focus treatment.
- Applied heroes to the 25 unconverted essays with a media-only adapter; retained their templates, source prose, metadata and navigation. No bulk template migration.
- Extended preservation/browser tests and captured desktop/mobile review views. See review/01D.md and EDITORIAL-IMAGES.md.

## Phase 2A — Complete the Field Guide

- Audited every source; migrated five representative essays, then four controlled batches of five, with incremental commits and per-batch preservation/browser receipts.
- Derived contents from actual h2/h3 structure, including Roman Law's opening h2 and Systems Literacy's authored numbered subsections. Retained source section IDs and all continuation relationships.
- Fixed a source localhost link only in generated output, with reversible provenance. Corrected enlarged-text list wrapping after batch validation exposed overflow.
- Preserved authoritative imagery, shared contextual/general projects, investigation return routes and related reading. Added an explicit future-essay registration file and documented the source/import/build/review workflow in PUBLISHING.md.
- See ESSAY-MIGRATION.md and review/02A.md for all passed essays, screenshots and citation-check limitations.

## Next increment — separately scoped

1. New source/content patterns follow PUBLISHING.md; rich media requires real source material and preservation tests before adapter expansion.
2. Review Maiden Voyage’s proposed Arc IV placement and About’s proposed copy/image pairings before creative acceptance.
3. Review the completed professional accounts and source-supported essay connections. Photography extensions remain separately scoped.

## Phase 2 — Extend the site

- Professional index and China were implemented in 01C; their direction is accepted. About followed in 02B. All remaining professional accounts are adapted in 02C. Future new claims require source evidence; do not manufacture interventions or outcomes from reflective narratives.
- Review long-form tables, pull quotes, captions, references and media against real essays. CSS support exists; complex-content visual fixtures remain to be added when required.
- Finish photography regression coverage (touch/swipe, all image sets, slow-network and physical devices). Preserve its presentation. The curated runtime bundle is versioned; retain external originals and validate physical-device behavior before release.
- Extend Field Guide selection/filtering beyond the current six themes only when the editorial need warrants it.
- Continue evaluating `.org` collection patterns as needs emerge; 01B adaptations are recorded in `DECISIONS.md`.

## Phase 3 — Integration and release, separately authorized

- Reconcile live origin changes and the two existing worktrees/remote branch topology; inventory is not a blanket origin backup.
- Resolve the production `/photography/` 410 rule with an explicit route change and rollback plan.
- Build a separate reviewed production artifact mode; verify absence of noindex and local analytics suppression, correct canonical/structured data, sitemaps and redirects.
- Test all content, accessibility, performance, analytics and rollback on staging.
- Publish only with explicit approval. No production release is authorized by this roadmap.


## Phase 1C — Professional practice

- Built `/work/` from five source-backed experiences and adapted `/work/china.html` as the representative case. Original pages and metadata files remain untouched.
- Added shared Work navigation, optional case media/relationships, and section labels that fit the source rather than forcing empty outcomes or implementation blocks.
- Added a quieter numbered treatment for the first essay’s heading symbols, viewport-sized mobile captures, and source-preservation/browser coverage.
- Resolved prototype identity. Editorial composition is accepted in 01D. The contextual photograph remains client-unspecified; approval of direction does not establish new image attribution.

## Architectural maintenance — historical Git objects

Completed in 03A: tracked publication path/checksum inventory replaces historical Git reads, with recovered-gallery provenance retained and 438 preview files proven identical. Shallow/Git-free exports now build and run preservation tests. No history rewrite.

## Phase 2B — About and recovered Maiden Voyage

- Reorganized all original About biographical passages into an editorial profile with the original portrait, contextual China image, three-part method, shared projects/cards/contact and retained fragment links. New connective copy is a documented review proposal.
- Reviewed the institutional index and archive patterns without importing its visual system.
- Located Maiden Voyage in local project sources and historical branches; source main matches first publication `08b59fe`. Registered it at its existing project URL with proposed Arc IV placement and original project navigation intact.
- Confirmed the newly designated hero filename, documented the superseded older image and explicit filename collision resolution, and added four responsive derivatives. The inventory now contains 27 images and 106 derivatives.
- Extended publishing tooling for original project routes, preservation tests and browser validation. See review/02B.md for copy proposals, image evidence, screenshots and review routes.

## Phase 2C — Complete the professional portfolio

- Adapted Loblaw, Walmart and Canadian Tire through the existing professional renderer, with six original content sections each and typography-led heroes. No source prose, metrics or metadata rewritten.
- Distinguished direct responsibilities, observations, strategic interpretations and objectives through restrained section labels. Portfolio amounts remain oversight statements, and Canadian Tire planning tools remain ongoing goals.
- Preserved source next-account links, all historical IDs and China’s accepted continuation. Shared professional navigation replaces duplicated site directories.
- Reviewed both accounts and actual essays before adding illustrated recommendations. Extended the shared card component with a responsive single-card composition, without new image assignments.
- Validated all four accounts and retained the 27-essay collection, About proposals and proposed Maiden Voyage placement. See PROFESSIONAL-INVENTORY.md and review/02C.md for evidence and screenshots.

## Phase 2D — Have a problem to solve?

- Adapted `/contact/` within the editorial system, retaining original metadata, `#dm` and the existing Calendly destination.
- Added an explicitly labelled, non-delivering five-field prototype with local validation, keyboard-accessible feedback, a clear action and script-failure fallback. No endpoint or dependency added.
- Verified all 36 shared CTA routes, including the 27 essays, plus responsive contact layout and preview privacy barriers. Homepage contact copy remains unchanged.
- Recorded the tracked infrastructure findings and separately authorized future implementation requirements in CONTACT-WORKFLOW.md. Candidate, validation and screenshots: review/02D.md.
- Outstanding: creative review and authorization/selection of a secure mail handler before any live form or production release. Earlier pending editorial proposals remain pending.


## Phase 3A — Release architecture and staging preparation

- Reconciled remote default/main and read-only origin checksums, Nginx, public DNS/TLS, analytics and backup state. All 43 public HTTP audits match source; all 62 origin files represented in main match it. The owner requested a planned external redirect for the additional /money/ hub.
- Added isolated preview/staging/production settings, Calendly-only launch mode, public output allowlisting, original metadata restoration, unique sitemap/canonicals and legacy fragment compatibility. No endpoint or analytics activation.
- Added release integrity/link/security/browser checks, a deterministic local package and Git-free build verification. Patched the existing Sharp development dependency without regenerating images.
- Prepared nine release documents and unapplied QA/production-route proposals. Pending creative decisions are explicit. No infrastructure activation, merge or production deployment is authorized.
- Next: approve protected QA infrastructure, verify authentication/TLS and full rollback, then complete cross-browser/device/editorial gates. See release/RELEASE-CHECKLIST.md.

## Phase 3B — Simplified release architecture and protected staging

- Owner discontinued mandatory future Backblaze backups, Object Lock verification and Cloudflare disaster-recovery exports. No new backup or schedule. JG-BACKUP-01 completed successfully; implementation, snapshot and evidence remain historical and untouched.
- Current release gate uses exact Git/artifact identity, checksum verification, locking, immutable releases, atomic activation and verified in-place predecessor retention. It has no backup receipt dependency.
- Added isolated gate/filesystem tests and a QA-only host adapter. QA origin authentication, TLS, DNS-only hostname and exact artifact are active; candidate/maintenance/candidate rollback passed.
- Production root, routing, analytics and student access remain protected. Pending editorial decisions remain pending; production authorization is separate.
- All 141 protected production/configuration inventory entries remain unchanged. Automated gallery zoom restriction and missing heading, unsupported local Firefox/WebKit, physical-device/manual screen-reader checks and editorial acceptance remain explicit production gates.
- Execution evidence, host rollback and browser/device status are recorded in release/JG-REDESIGN-03B-HANDOFF.md.

## Phase 3C — Gallery refinements; contact deferred by owner

- Applied the exact requested public China caption; unknown-client provenance remains internal.
- Added wordmark-operated shared navigation in local Raleway, keyboard/focus handling, an accessible heading, unrestricted zoom and reduced-motion/pause controls within the independent gallery.
- Audited all 34 originals and 17 slide pairs across eight viewport/density combinations. Added native-resolution derivatives without changing originals; unified responsive preview selection and decode-before-transition behavior.
- Current owner instruction: complete these updates first, then return to the form and Mailtrap. No contact handler, credentials, provider calls, email delivery, CSP/POST exception or mail DNS change belongs to this increment. QA remains Calendly-only.
- Protected QA release and verification are recorded in release/JG-REDESIGN-03C-HANDOFF.md. Production, original narratives, confirmed editorial imagery and pending copy/placement proposals remain unchanged. Physical-device/manual screen-reader and supported-platform Firefox/WebKit checks remain outstanding.

### 03C owner refinement

Remove gallery Previous/Pause buttons and move the slide-out menu to the left. Desktop/mobile focus, keyboard, orientation, decoded transitions and automated accessibility checks pass; original sources and image associations remain unchanged. Protected QA deployment evidence is recorded in `release/evidence/03c-refinement/`. Contact/Mailtrap remain deferred.

## Phase 4 — Authorized initial production release

The owner accepted the current QA composition, froze scope and authorized production launch, PR #1 merge, main default branch and v1.0.0 after public validation. Production uses a separate integrity-gated immutable-release adapter; QA remains protected and independent. Contact stays Calendly-only, Mailtrap deferred and analytics off. Photography is restored; /money/ retains its original student hub because replacement equivalence was not established. Original physical root and successful backup/recovery materials remain untouched. See release/JG-REDESIGN-04-HANDOFF.md for execution gates and outstanding manual checks.

Future work branches from main, passes local checks and protected QA acceptance, merges to main, builds/deploys an exact revision atomically, verifies public behavior and tags the successful release. No scheduled or mandatory new Backblaze backup.
