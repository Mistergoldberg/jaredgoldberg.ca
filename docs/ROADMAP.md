# JG-REDESIGN-01 roadmap

Status: first Phase 1 review candidate, 2026-12-05. Visual acceptance is pending Jared’s review.

## Phase 1 — Foundation and first editorial page

Completed: existing Git/deployment/content audit; dedicated branch; frozen prototype/assets and baseline desktop/tablet/mobile captures; shared components and preview-only builder; working homepage; first essay with existing content/illustration; compact projects; related writing; existing contact route; source preservation checks; responsive browser verification. Shared navigation data also feeds the preview’s legacy menus and photography menu.

## Next increment — Field Guide

1. Review the first essay’s hero, reading width, mobile contents list and compact projects.
2. Build the illustrated writing index at `/writing/` from the 26-essay inventory. Retain the current foreword/introduction and existing arc/series relationships.
3. Confirm illustration-to-essay mappings. Keep uncertain matches explicit in editorial records; do not invent images or provenance.
4. Extend the essay adapter to the other two homepage features. Preserve citations and previous/next relationships; detect unsupported structures before migration.

## Phase 2 — Extend the site

- Develop About and professional pages from their substantial existing material and new user-provided evidence; redesign them progressively rather than treating them as missing placeholders.
- Review long-form tables, pull quotes, captions, references and media against real essays. CSS support exists; complex-content visual fixtures remain to be added when required.
- Finish photography regression coverage (touch/swipe, all image sets, slow-network and physical devices). Preserve its presentation. Establish a durable versioned home for its ~98 MB asset set.
- Add full Field Guide selection/filtering only when the editorial need warrants it.
- Review the `.org` ecosystem patterns without importing its runtime or branding.

## Phase 3 — Integration and release, separately authorized

- Reconcile live origin changes and the two existing worktrees/remote branch topology; inventory is not a blanket origin backup.
- Resolve the production `/photography/` 410 rule with an explicit route change and rollback plan.
- Build a separate reviewed production artifact mode; verify absence of noindex and local analytics suppression, correct canonical/structured data, sitemaps and redirects.
- Test all content, accessibility, performance, analytics and rollback on staging.
- Publish only with explicit approval. No production release is authorized by this roadmap.
