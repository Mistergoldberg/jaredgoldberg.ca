# JG-REDESIGN-01 roadmap

Status: Phase 1C professional practice review candidate, 2026-12-05. Visual acceptance is pending Jared’s review.

## Phase 1 — Foundation and first editorial page

Completed: existing Git/deployment/content audit; dedicated branch; frozen prototype/assets and baseline desktop/tablet/mobile captures; shared components and preview-only builder; working homepage; first essay with existing content/illustration; compact projects; related writing; existing contact route; source preservation checks; responsive browser verification. Shared navigation data also feeds the preview’s legacy menus and photography menu.

## Phase 1B — Field Guide, completed technically

- Built illustrated `/writing/`, five native disclosure-based investigations, six provisional theme filters and complete 26-essay archive.
- Retained original non-arc index prose at `/writing/foreword/` and all source HTML unchanged.
- Added structured editorial inventory, explicit relationships, four image proposals and six review contact sheets covering 68 sources.
- Refined first essay with arc identification and a contextual Money Club connection; no bulk essay migration.
- Tracked only photography's required optimized runtime bundle; fresh clones no longer require the original working folder. Production 410 restoration remains a documented future step.

## Next increment — review before expansion

1. Review index hierarchy, six browsing themes, featured selection and first-essay project transition.
2. Confirm/reassign illustrations using `/review/images/`; especially the low-confidence Future of Work pairing.
3. Prototype provenance is resolved: the original attachment and frozen reference share Git blob `59a3e89ac97885928a8ee17554ba1e4241503d35`. Keep the reference frozen.
4. Once template direction is accepted, migrate a small next essay group and verify content preservation; do not bulk convert the collection.

## Phase 2 — Extend the site

- Professional index and China case are implemented in 01C. Review them before extending to Loblaw, Walmart, Canadian Tire or About; obtain actual intervention/outcome evidence where absent.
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
- Resolved prototype identity. Editorial composition, the contextual photography pairing, and proposed related reading still need Jared’s acceptance.

## Architectural maintenance — historical Git objects

The builder uses `git ls-tree 142a22f` to enumerate the publication baseline; a preservation test uses `git show 669dbfb:assets/js/photography-gallery.js` to verify recovered gallery behavior. Full-history clones are currently required, as documented in README. Future maintenance should replace historical-object reads with a reviewed, tracked baseline path manifest and a checksum of the curated gallery snapshot. Preserve provenance and verify identical output before removing the dependency. Do not rewrite history or change the frozen baseline to remove it during a design increment.
