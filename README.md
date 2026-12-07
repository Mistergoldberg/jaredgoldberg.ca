# jaredgoldberg.ca · Website maintenance

The redesign and production launch are accepted and complete (JG-CLOSEOUT-01). Production is now v1.0.4 ([favicon release](docs/release/evidence/favicon/release.json)); protected QA is preserved and future work follows specific content, functionality or business requirements. See [current maintenance scope and closeout](docs/JG-CLOSEOUT-01.md). The master reference is `landing-prototype.html`; it and its original CSS/assets are frozen. The original `landing-prototype(1).html` attachment is confirmed byte-identical to that reference; see [resolved provenance](docs/PROTOTYPE-PROVENANCE.md).

## Local development

Requires Node 22+ (verified with 24.12.0). Git is needed to obtain/review the repository, but not to build or run preservation tests. All runtime assets are tracked; the original photography and LinkedIn working folders are not needed to build. The build uses Node built-ins; no install is needed to preview.

Clone main (shallow clones and Git-free exports now build reproducibly):

```sh
git clone --depth 1 --branch main https://github.com/Mistergoldberg/jaredgoldberg.ca.git
cd jaredgoldberg.ca
npm run build
npm test
```

Then start the preview:

```sh
npm run dev
# http://127.0.0.1:4173/
# http://127.0.0.1:4173/about/
# http://127.0.0.1:4173/projects/the-money-club/maiden-voyage/
# http://127.0.0.1:4173/work/
# http://127.0.0.1:4173/work/china.html
# http://127.0.0.1:4173/work/loblaw.html
# http://127.0.0.1:4173/work/walmart.html
# http://127.0.0.1:4173/work/canadian-tire.html
# http://127.0.0.1:4173/writing/
# http://127.0.0.1:4173/writing/if-luck-is-structural/
# http://127.0.0.1:4173/review/images/
# http://127.0.0.1:4173/photography/
# http://127.0.0.1:4173/landing-prototype.html — frozen reference
```

The server binds to loopback, serves only `dist/`, watches `src/`, `writing/`, `about/`, `work/` and `projects/`, and rebuilds with fresh modules. Refresh after the build message. Restart the server after changing build/server scripts. Stop with Ctrl-C. To use another port: `PORT=4174 npm run dev`. `npm run preview` builds and serves without watching. Do not run another build while a watcher is rebuilding; a lock rejects concurrent builds. Remove `.build.lock` only after confirming a crashed build has exited.

```sh
npm run build           # local preview; never overwrites published source
npm run build:staging   # protected-host artifact in out/staging/site
npm run build:production # local production candidate in out/production/site
npm run test:release    # environment, integrity, metadata and contact configuration
npm run audit:release   # all public links/assets/canonical/sitemap checks
npm test                # content/reference preservation and publication guards
npm ci                  # pinned Playwright + Sharp, for browser tests and asset preparation
npm run test:browser     # keep the preview server running; requires installed Google Chrome
npm run audit:content   # original SEO inventory
npm run audit:editorial # structured essay/arc index (Python 3 standard library)
npm run assets:editorial # explicit re-import from authoritative external image collection
npm run audit:images    # optional source/title verification; requires that collection
ESSAY_BATCH=all npm run test:essays # all active essay pages, desktop/mobile
npm run audit:migration # update the migration inventory
npm run test:contact # prototype validation, privacy barriers and all shared contact CTAs
npm run test:professional # all four professional accounts, desktop/tablet/mobile
npm run test:about      # focused About screenshots, keyboard and fragment checks
npm run assets:about    # explicit portrait derivative regeneration
```

Browser tests write screenshots and results into `docs/`. No browser is downloaded by the build. `PREVIEW_URL` can point tests to a different local preview port. Protected QA tests also accept `QA_CREDENTIALS_FILE` pointing to the private reviewer file; credentials are restricted to the exact QA origin. Use `REVIEW_PHASE=03b` to retain earlier screenshots and receipts.

For current independent review, start with [release checklist](docs/release/RELEASE-CHECKLIST.md), [build environments](docs/release/BUILD-ENVIRONMENTS.md), [02D contact experience](docs/review/02D.md), [contact workflow](docs/CONTACT-WORKFLOW.md), [02C complete professional portfolio](docs/review/02C.md), [02B About and Maiden Voyage](docs/review/02B.md), [02A complete Field Guide](docs/review/02A.md), [publishing workflow](docs/PUBLISHING.md), [migration inventory](docs/ESSAY-MIGRATION.md), and [01D imagery and card functionality](docs/review/01D.md), [the image inventory](docs/EDITORIAL-IMAGES.md), and [creative acceptance](docs/CREATIVE-ACCEPTANCE.md). Earlier professional review: [the professional practice review guide and viewport-sized mobile captures](docs/review/01C.md), [design system](docs/DESIGN-SYSTEM.md), and [01C validation record](docs/audit/validation-01c.json). Landing composition is in `scripts/build.mjs`, shared components in `src/components/editorial.mjs`, and the essay template in `src/components/essay.mjs`. Styles live in `src/styles/`; fonts and required images are tracked under `assets/`.

## Architecture

- Existing root HTML, `writing/`, `work/`, `about/`, `contact/`, assets, sitemap and Nginx configuration remain the publication baseline. Do not edit them casually during design work.
- `src/content/`: homepage fragments, single shared project dataset and manual writing selections.
- `src/components/`: shared navigation, footer, project/essay grids, contact CTA and essay and professional case-study renderers.
- `src/styles/`: a copy of the prototype stylesheet plus additive long-form styles. Edit this copy, never the frozen reference CSS.
- `scripts/build.mjs`: copies the known static baseline to ignored `dist/`, then overlays the homepage, Field Guide, retained foreword, all 27 registered essays, About, professional index and all four professional accounts at their preview URLs. Other content remains available in its existing presentation. Generated legacy menus use the shared navigation data.
- `src/legacy/photography-gallery.js`: original gallery behavior recovered from Git `669dbfb`, missing from the current static checkout. The preview adds this file and updates the gallery menu without changing source images or transitions.
- The website remains static, without a framework, database, CMS or client-side content rendering. Existing release tooling is retained for authorized maintenance releases.

All 27 essays are read directly from their existing HTML. The adapter retains body prose, section IDs, dates, citations and previous/next links. Generated heading wrappers hide decorative emoji while small section numbers provide a quieter reading hierarchy; removing those wrappers recovers the exact source body markup. Heroes use the user-confirmed image manifest; reading time derives from each source body at 220 words per minute. Maiden Voyage retains its original project URL and metadata, with proposed Arc IV placement.

**Asset strategy:** `assets/photography/` contains only the 240 referenced optimized derivatives (16.9 MB), with a tracked runtime snapshot and checksum manifest. Original `photography/` and `money/` working folders are ignored, retained locally and excluded from the build. See `docs/ASSET-MANAGEMENT.md` for import/update commands and ownership. The gallery can now be previewed from a fresh clone.

**Editorial records:** `src/content/field-guide.json` supplies the original 26 essays, the recovered Maiden Voyage project essay and five original arcs. Browsing themes, image associations and project relationships are separate, explicit reviewable records. All 27 essay images resolve through one authoritative manifest and 106 tracked WebP derivatives. All essays now use the accepted shared template; the staged migration gate remains available for future sources. The index alone uses a small progressive-enhancement script for filtering; all writing stays accessible without JavaScript. See `docs/EDITORIAL-INVENTORY.md` and `docs/review/01B.md`.

Professional pages read existing About/Work excerpts directly. `src/content/professional.json` maps the five experiences and all four professional accounts’ source sections; `src/components/professional.mjs` renders them with optional media, related writing and shared projects. China, Loblaw, Walmart and Canadian Tire now share the renderer; source continuations and historical fragments remain. About is now an editorial profile using preserved biographical passages and explicitly proposed connective copy. The three newer professional accounts use typographic heroes and source-supported illustrated essay recommendations; no employer imagery or outcomes were invented. Historical Git reads have been replaced with the checksummed publication inventory; see `docs/release/BUILD-ENVIRONMENTS.md`.

## Preview and release boundary

Default preview remains noindex, analytics-disabled and non-delivering. Staging and production are separate explicit builds with isolated output roots; only production enables indexing, and both default to Calendly-only contact. Production analytics remains disabled; residual Cloudflare injection/cache cleanup is tracked in the closeout record. Retain the production CSP. Release artifacts exclude review pages, original prototype HTML, source and documentation. Production uses the accepted v1.0.0 release configuration; protected QA retains its separate authenticated vhost. Never upload repository root or `dist/`. Locally inspect candidates with `node scripts/serve-release.mjs staging` (4174) or `node scripts/serve-release.mjs production` (4175); both bind only to loopback and add local noindex headers.

All nine release deliverables and activation/rollback requirements are in `docs/release/`. Protected staging is active at https://qa.jaredgoldberg.ca; private access instructions and evidence are in docs/release/JG-REDESIGN-03B-HANDOFF.md. Production v1.0.0 is live and accepted; the redesign project is closed. Deployment integrity relies on exact Git/artifact identity, locking, atomic activation and an in-place predecessor; mandatory future backup requirements are superseded. A locally generated production candidate does not establish editorial acceptance.
Future production changes require the established maintenance authorization and release workflow. Local build commands do not deploy; keep host activation explicit. See `docs/ROADMAP.md`, `docs/DECISIONS.md`, `docs/SITE-MAP.md`, and `docs/audit/ARCHITECTURE.md`.

## Secrets

Keep real credentials in `.env.local` or the hosting provider, never in Git. `.env.example` is the placeholder template. The existing `.githooks/pre-commit` prevents common secret commits; enable with `git config core.hooksPath .githooks` (already enabled in this checkout).

## Production release workflow

JG-REDESIGN-04 launched the accepted website; JG-CLOSEOUT-01 closes the redesign project. Future development branches from main, passes local tests and protected QA, receives owner acceptance, merges to main, builds the exact release revision, deploys atomically, verifies public behavior and tags the successful revision. QA remains protected. Mailtrap, GA4 and Money Club resource migration are out of scope unless separately requested. No mandatory new backups or scheduled backup jobs; existing verified recovery materials remain preserved. See [deployment](docs/release/DEPLOYMENT.md), [rollback](docs/release/ROLLBACK.md) and [04 handoff](docs/release/JG-REDESIGN-04-HANDOFF.md).

Unsupported browser automation and outstanding manual accessibility checks are maintenance items, not closure blockers or infrastructure-development mandates. Historical review documents retain their original decisions; the closeout record and current roadmap supersede obsolete HOLD/next-phase language.
