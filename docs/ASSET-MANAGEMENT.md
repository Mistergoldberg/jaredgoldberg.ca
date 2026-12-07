# Asset management · JG-REDESIGN-01B

## Decision

Keep a small, curated publication bundle in normal Git. Keep source collections and independent working applications outside the build. A fresh checkout must build without SynologyDrive, the original photography workspace, or sibling repositories. No LFS server, new hosting service or whole-library import is needed for the current 16.9 MB gallery bundle.

| Collection | Treatment | Ownership / dependencies |
|---|---|---|
| Frozen prototype assets | Existing tracked files remain byte-identical | Master reference; do not regenerate |
| `money/` | Retained locally, ignored and excluded from output | Money Club student resource hub with its own external canonical; not a `.ca` portfolio component. No student resource URLs are copied into the redesign. |
| `photography/` original workspace | Retained locally, ignored; never modified by build | Independent gallery and Sharp image pipeline; original landscape and portrait JPEGs differ, so they are not interchangeable duplicates |
| `src/legacy/photography/index.html` | Tracked exact runtime HTML snapshot | SHA-256 matches original; build changes only navigation, indexing and fallback URLs |
| `assets/photography/` | 240 referenced, existing AVIF/WebP derivatives, 16,930,323 bytes | All 240 hashes are unique. Every size/format is explicitly referenced by the runtime; no originals, node_modules, pipeline outputs unrelated to those references, or duplicate JPEG fallbacks copied |
| Hero-Image-Collection | Authoritative originals remain external/read-only | 27 confirmed matches; one superseded older Maiden Voyage image; source hashes and alias evidence recorded |
| `assets/field-guide/confirmed/` | 106 tracked WebP derivatives, 10,884,456 bytes | One user-confirmed source per essay; 480/800/1200/1600px, capped at original size; originals remain external |
| `docs/review/image-library/` | Small review sheets/catalog tracked | Served only at `/review/images/` in this preview, not linked from the publication navigation; omit from any future production artifact |

The gallery preserves responsive source sets, lazy loading, slide markup and original JavaScript transitions. The largest existing WebP replaces each original JPEG fallback in **generated HTML only**. No images are recompressed during a build. This removes an ~82 MB original-JPEG dependency without changing the chosen slide imagery.

## Manifests and update workflow

- `src/content/photography-assets.json`: original location, output URL, tracked asset, dimensions, bytes, SHA-256, custodian and runtime dependencies. Builds verify all checksums.
- `src/content/image-associations.json`: authoritative title matches, documented aliases/evidence, source and derivative hashes, intrinsic dimensions and alt text. All 27 assignments are user-confirmed by the collection designation. Historical inferred proposals are superseded, not additional current assignments.
- `docs/review/image-library/catalog.json`: source raster IDs, filenames, dimensions, sizes, metadata presence and hashes.
- `docs/audit/photography-manifest.json`: historical Phase 1 checksums of the untouched original workspace.

Normal build/preview requires only Node and Git. To update imagery deliberately, install pinned development tools with `npm ci`:

1. Add the correctly titled original to Hero-Image-Collection. If its title differs, record a documented title alias; do not guess from themes or imagery.
2. Run `npm run assets:editorial` (optional `JG_IMAGE_LIBRARY` override). Missing/duplicate normalized title matches fail before derivative writes. Originals are read-only. Only `assets/field-guide/confirmed/`, the manifest and image inventory are generated. `images:review` delegates to this importer; the historical inferred sheets remain audit evidence only.
3. Run `npm run audit:editorial` and `npm run audit:images`. Review unmatched files and the generated inventory. Build verifies every derivative checksum without needing originals. Preserve the frozen prototype assets and unrelated historical derivatives.
4. To deliberately refresh the gallery snapshot from its external workspace, run `npm run assets:photography`. This is an explicit import, never a build step. It enumerates referenced derivatives and fails if a fallback is unavailable. Inspect manifest changes before committing; remove obsolete tracked assets only after proving they are unreferenced.

The public HTML stays static. Sharp and Playwright are development-only dependencies. Source photographs remain in the user's existing storage; this repository is not an archival replacement for their originals.

## 01C professional imagery

The China case and professional feature reuse `assets/landing-prototype/photography.webp` without modification. `src/content/professional.json` records the contextual pairing as inferred, with editorial confirmation pending. The existing photography-project text places the portfolio in the China years; the specific client is unknown. No new client attribution, generated documentary image or gallery derivative is introduced. That professional photograph remains outside the Field Guide image manifest. The four old inferred essay associations were superseded by the authoritative collection in 01D.

## 02B About and Maiden Voyage

The existing About portrait is preserved at `assets/jared-profile.png`. Two tracked 360/600px WebP derivatives retain transparency and composition; `src/content/about-assets.json` records source and derivative hashes. `npm run assets:about` regenerates them explicitly. Normal builds verify tracked derivative checksums and require no image tools. About reuses the client-unspecified China photograph with its existing contextual caveat.

Maiden Voyage now has a recovered source and uses the exact user-designated `Maiden-Voyage-The-Money-Club-Org.png`. The older comma-separated filename remains external and untouched with a different hash. An explicit, evidenced filename override resolves the normalized-title collision; it does not weaken default duplicate rejection. The image manifest and current collection audit record that resolution.

## 02C professional imagery

No assets were added or remapped. Loblaw, Walmart and Canadian Tire use typographic heroes because their public sources and reviewed historical/approved records establish no employer-specific photograph with publication rights. Their essay recommendations resolve through the unchanged 27-essay authoritative manifest. China’s existing contextual image remains client-unspecified. See audit/professional-sources-02c.json.

## 03C gallery resolution and public caption

The owner requested the public caption “Commercial photography from the China years.” The client remains unknown in provenance records; this wording does not establish an attribution.

All 34 original JPEGs and all 240 previously tracked gallery derivatives remain unchanged. The explicit `node scripts/prepare-photography-resolution.mjs` import reads the source audit and writes only new `assets/photography/high-resolution/` assets. It adds 68 AVIF/WebP files (19,306,081 bytes), with source and derivative hashes in `src/content/photography-high-resolution.json`. Normal Git builds verify and copy those tracked files without the original working folder or Sharp. Do not run the original workspace optimizer, which clears its output directory.

Landscape sources are 2560×1440; 16 portraits are 1440×2560 and portrait 12 is 3328×4992. New landscape derivatives are 2560px wide; portraits are 1440px except portrait 12 at 2160px. No upscaling. New encoder settings are AVIF quality 65/effort 4 and WebP quality 82. Historical pipeline settings were AVIF 42/48/56/62 and WebP 58/63/72/78 across increasing widths; these are recorded source-pipeline settings, not reverse-engineered quality measurements.

The original recovered gallery runtime is retained at `src/legacy/original/photography-gallery.js`. An explicit adapter evolves generated markup and gallery-scoped runtime copies. Responsive source selection accounts for cover-crop height as well as width, leaving DPR selection to the browser. Only active/adjacent slides are hydrated initially. A full-size image is decoded before activation. Native 2560px landscape originals cannot supply true 5120px detail at 2560px/DPR2; larger originals would be needed. See release/JG-REDESIGN-03C-HANDOFF.md for measurements and visual evidence.
