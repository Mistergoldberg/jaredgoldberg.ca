# Publishing a Field Guide essay

This is a static, source-preserving workflow. It produces a noindex local preview and a GitHub review; it does **not** publish to production. Keep using `redesign/JG-REDESIGN-01` until a separately authorized release workflow exists. Never edit the frozen prototype to add an essay.

## 1. Supply the essay and original metadata

Add a new `writing/<slug>/index.html`, with an unused lowercase hyphenated slug. Do not overwrite an existing source. Use the existing source contract:

- A head containing the original title, canonical URL, description/social metadata and Article JSON-LD with `datePublished`, author name and the supplied series metadata. Preserve real dates; never invent a missing publication date or original category.
- One `<main class="wiki-main">` with one `<h1 class="essay-title">` and ordered `<section id="…">` elements containing the source prose and actual h2/h3 headings. Preserve supplied section IDs and citation URLs. Headings can appear in the opening section. Existing numbered h3 labels stay as authored.
- An explicit `<section class="essay-footer-links wiki-section" aria-label="Continue reading">` containing the supplied previous/next links. A series endpoint can omit an unavailable previous/next link; never infer a new relationship from filenames. Existing essays’ original continuation links do not silently change when a new essay is appended.

Review unusual source content before adapting it. Current sources contain prose, lists, inline quotations/citations, links, h2 sections and a five-part h3 list. There are no actual tables, charts, inline illustrations, embedded media or footnotes in the current collection. CSS provisions alone do not establish preservation/accessibility support. Stop and document a new structure if it cannot be safely represented; extend the shared adapter and tests using the real source, not a separate per-essay template.

## 2. Supply the title-matched image

Add the original to `Hero-Image-Collection`, named with its essay title. Keep the original untouched. Add one selection to `src/content/image-associations.json` with `essay` (slug), the exact `title`, descriptive `alt`, `titleAliases: []` and `titleMatchEvidence`. For a genuine published-title variant, supply a documented explicit alias; do not use fuzzy matching or infer from subject matter.

The collection remains authoritative. Duplicate or missing title matches stop import. If the user explicitly designates one exact filename where normalized names collide, record `sourceOverride` and `sourceOverrideEvidence`; the importer still requires a title/alias match and records the resolved collision. Never use this to guess. Record retained older files in `supersededSources`. Maiden Voyage was recovered and registered in 02B at its existing project URL. An image alone never creates an essay.

## 3. Register investigation, category and relationships

Append a registration to `src/content/essay-publications.json`, for example:

```json
{
  "slug": "example-essay",
  "arcId": "arc-4",
  "category": "The supplied editorial category",
  "themes": ["education"]
}
```

For an existing published essay outside `writing/`, also provide `source`, such as `projects/the-money-club/maiden-voyage/index.html`. The generator derives its path from the preserved canonical URL and rejects a canonical/source mismatch. Do not copy the original into a new route. Maiden Voyage demonstrates this source-backed variation. Use `placementStatus: "proposed"` and `placementEvidence` when a new investigation assignment needs review; original series metadata and continuation remain intact.

Use an existing investigation and existing theme IDs. The inventory appends the essay to that investigation without editing the preserved original `writing/index.html`; all original relative order remains intact. A new investigation requires a separately reviewed editorial change. `category` is explicit editorial framing, kept separate from the source JSON-LD’s nullable `articleSection`.

Use `src/content/relationships.json` only for meaningful relationships supported by the source. Cite a source path and excerpt. Project IDs and descriptions come from `projects.json`; external projects remain external. No evidence means the general Selected Projects component. Related writing defaults to other essays in the original investigation, or uses an explicit curated relationship. Do not create project descriptions inside essay records.

Run `npm run audit:editorial` once to register the supplied source before image import. It can inventory a pending image; the normal build requires a confirmed image before rendering.

## 4. Generate derivatives and refresh the inventory

```sh
npm ci
npm run assets:editorial
npm run audit:images
npm run audit:editorial
```

`JG_IMAGE_LIBRARY` may point to another copy of the authoritative collection. The importer preserves composition, caps widths at the original resolution, creates tracked WebP derivatives and records source/derivative checksums. `audit:images` verifies exact source hashes and filenames; it intentionally requires access to the collection. Ordinary builds and tests do not.

Inspect `docs/EDITORIAL-IMAGES.md` and the manifest’s unmatched/duplicate/missing report. Do not change inferred material into user-confirmed material without the user’s authoritative designation.

## 5. Add a controlled migration batch

Register the essay in `src/content/essay-migration.json`: include its title, source path/hash, source structure counts, section IDs, body links, notes, batch ID and `pending` status/reason. Add a batch object with its slug(s), then add the slug to `activeSlugs` when ready to render. This is the existing review gate, not a second content store; titles/body/metadata still come from the source/inventory.

Use `npm run audit:migration` to refresh the human-readable inventory. Do not mark an essay passed until its checks pass. Keep the five completed 02A batch records as history; new essays get a new batch ID.

## 6. Render and validate

With no watcher running:

```sh
npm run build
npm test
npm run preview
# In another terminal:
REVIEW_PHASE=02b ESSAY_BATCH=your-batch-id npm run test:essays
npm run test:browser
```

Or run `npm run dev` for automatic source rebuilds; **do not run a simultaneous build**. Restart the watcher after changes to build scripts. Chrome must be installed for browser tests. The browser suite checks desktop/mobile, 200% text, heading targets, section order, source continuation links, local destinations, hero derivatives, focus and the investigation return route. Test external citations separately and record network restrictions without claiming they are broken or silently replacing their destinations.

After tests pass, run `REVIEW_PHASE=02b node scripts/migration-inventory.mjs your-batch-id`, then `npm run audit:editorial`. Use the same REVIEW_PHASE for both commands (default 02a preserves earlier workflows). This updates passed status from the saved browser receipt. Review representative screenshots and record actual source limitations. Commit the source, registration, relationships, optimized assets, inventories, tests and review evidence. Never commit `dist/`, dependencies, secrets or unrelated working collections.

## 7. Review before release

Preview `/writing/<slug>/`, `/writing/`, and `/review/images/`. Check the supplied prose/citations, date, source title, canonical/metadata, hero, numbered sections and accurate contents, original previous/next links, project connection, related writing and “Have a problem to solve?” CTA.

Push only when authorized; update the existing draft PR with working local routes, GitHub source/review links, validation and exceptions. A reviewed preview is not a production deployment. No merge, hosting or indexing change is implied by this workflow.
