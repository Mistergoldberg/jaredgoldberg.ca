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

Image associations live in `src/content/image-associations.json`, with confidence/evidence and editorial-confirmation status. All four current selections remain inferred. The Learning Labs image has high-confidence content/date evidence (matching visible title and source publication date), but historical usage and user approval are not claimed. Future of Work's existing image is explicitly low confidence because its `ch-4-6` filename points elsewhere.

All 68 raster sources are presented in six contact sheets at `/review/images/`. No uncertain image is assigned to every archive entry; most archive rows intentionally use typography alone.

`src/content/relationships.json` contains explicit candidate essay/investigation/project links with evidence and confirmation status. The first essay connects to The Money Club; its related writing stays within The Civic Response arc. A media/Picarty pairing is recorded as a candidate, not bulk-applied. Duchamped and photography are left unassigned where the collection does not provide sufficient support.

The proposed introduction, selected feature, six themes, new project bridge copy and image pairings await editorial/design review. None is an automated classification or recommendation.
