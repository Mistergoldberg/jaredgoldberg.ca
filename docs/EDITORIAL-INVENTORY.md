# Field Guide editorial records

`src/content/field-guide.json` is the generated, maintainable index dataset: 26 published essays, five original arcs, canonical URLs, actual page titles, publication/modified dates, original category (nullable), source topics/series, original descriptions/opening paragraphs, order within each arc, source hashes, image IDs, continuation links and migration status.

Regenerate with `npm run audit:editorial`. The input remains existing `writing/` HTML plus the original writing-index order. No essay is rewritten. Only the first essay uses the new template; all other pages retain their original content/presentation. Additional historical HTML exists in Downloads/jared-site, but it is not promoted into this published collection without editorial reconciliation.

The original schema explicitly records an article category for only one essay. The other 25 records keep `originalCategory: null`. Source `about` topics and series data remain separate from the new proposals.

`src/content/editorial-themes.json` holds six proposed browsing groups derived from source topics:

- Systems & incentives
- Media & perception
- Education & learning
- Technology & AI
- Civic life & institutions
- Work & dignity

Groups overlap deliberately; the complete archive remains in original series order. No forced China or Art category is created when the 26-essay collection does not support it. Existing professional China/retail writing is recorded elsewhere in the site map and can be integrated later.

The original five arc names and chapter order remain authoritative. The index shows ordinal positions within each arc, not newly asserted publication chapter numbers. The full original non-arc introduction, foreword and reading guidance are available at `/writing/foreword/` in preview; the original source file is unchanged.

## Images and relationships

Image associations live exclusively in `src/content/image-associations.json`. In 01D all 26 essays are title-matched and user-confirmed against Hero-Image-Collection. The manifest records exact filenames, explicit title aliases, source hashes and optimized derivatives. The single image resolver supplies every card/feature/hero context. See [the complete inventory](EDITORIAL-IMAGES.md).

`/review/images/` now displays the 26 authoritative essay cards. The old 68-source sheets/catalog remain historical audit evidence only. Maiden Voyage is unmatched and not published. Typographic archive rows and related cards retain their intentional design.

`src/content/relationships.json` contains explicit candidate essay/investigation/project links with evidence and confirmation status. The first essay connects to The Money Club; its related writing stays within The Civic Response arc. A media/Picarty pairing is recorded as a candidate, not bulk-applied. Duchamped and photography are left unassigned where the collection does not provide sufficient support.

The homepage, Field Guide layout/themes, essay template and numbered headings are approved in 01D. Image confirmation comes from the user-designated collection; browsing themes remain distinct from unknown original categories. No automated classification or recommendation is introduced.

## 02A migration and future additions

All 26 original essays use the shared template. Migration status and source-structure audits live in `essay-migration.json`; the inventory generator reflects those statuses without modifying original metadata. Explicit future registrations in `essay-publications.json` append to an existing investigation and carry a separate editorial category/themes. Original source categories remain nullable. See [publishing](PUBLISHING.md) and [migration status](ESSAY-MIGRATION.md).

## 02B addition: Maiden Voyage

Recovered `projects/the-money-club/maiden-voyage/index.html` is registered as the 27th essay while preserving its canonical project route and original metadata/navigation. Its proposed Arc IV placement is separate from `isPartOf: The Money Club`. The original 26 entries retain their order. The exact new hero filename is confirmed; the older extract is superseded. See review/02B.md and audit/maiden-source-search-02b.json.
