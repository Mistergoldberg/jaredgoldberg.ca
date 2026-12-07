# jaredgoldberg.ca maintenance rules

- JG-CLOSEOUT-01: the redesign and production launch are accepted as complete. Preserve production, protected QA, the Git workflow and release history. Work only from specific maintenance/content/functionality/business requirements. Unsupported browser automation and outstanding manual accessibility checks are maintenance items, not blockers demanding more infrastructure. No new backup development, scheduled jobs, disruptive rollback rehearsals, testing infrastructure or speculative optimization; Money Club migration, Mailtrap and GA4 are out of the closeout scope. See `docs/JG-CLOSEOUT-01.md`.
- Creative direction: an editorial publication inhabited by someone who builds things. Jared Goldberg is a designer, writer, and builder. Avoid résumé/consulting templates and generic personal branding.
- `landing-prototype.html`, `design-system.html`, `assets/css/editorial-system.css` and `assets/landing-prototype/` are the frozen master reference. Do not modify them. Hashes and screenshots are in `docs/audit/baseline.json` and `docs/screenshots/baseline/`.
- Evolve `src/` using the existing Raleway, white/ink/red palette, aligned grids, spacing and image treatments. Preserve established copy. Do not invent professional claims or image attribution.
- Production source pages, SEO metadata and deploy configuration are protected during this cycle. New pages are rendered into ignored `dist/`; retain published routes.
- Essay text is source material, not copy to rewrite. Retain structure, citations, dates, section IDs and series links. Add adapters only as actual source needs emerge.
- Reuse `src/content/projects.json` and the shared navigation; do not duplicate descriptions into essays. External projects remain external.
- Preserve photography as an independent app. Its curated runtime snapshot and referenced derivatives are now tracked; source working folders remain ignored/external. Read `docs/ASSET-MANAGEMENT.md` before updating the bundle. Its pre-existing untracked files are not ours to overwrite, regenerate or delete. Recovered original runtime provenance is documented.
- Read README and the roadmap before extending the architecture. Prefer plain static output and small build-time functions. No CMS/framework migration without evidence and discussion.
- After the 04 launch, create development branches from `main`; preserve `redesign/JG-REDESIGN-01` as history. Make small commits. Do not push, merge, deploy, alter remote hosting or delete published content without explicit authorization.
- For a substantive change: build, run preservation tests, then run affected browser checks. Validate mobile, keyboard access, text enlargement, links and shared edges. Record consequential decisions and completed changes.
- `npm run dev` watches source and rebuilds automatically. Do not run a simultaneous build. Preview must remain noindex and must not send production analytics.
- Treat screenshots, caches and generated output according to their documented purpose. Do not commit node_modules, secrets, `dist/`, or unrelated untracked work.

- Field Guide editorial records distinguish original metadata from proposed themes/images/relationships. Never fill unknown original categories with new browsing labels or silently mark inferred images confirmed. Keep the 26-source inventory and original arc order intact.
