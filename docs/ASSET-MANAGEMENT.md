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
| LinkedIn Graphics | Original library remains external/read-only | 68 raster sources inspected; two Illustrator sources are not website assets |
| `assets/field-guide/` | Selected web derivatives only | One new 1200px WebP for Learning Labs; other featured illustrations reuse frozen optimized assets |
| `docs/review/image-library/` | Small review sheets/catalog tracked | Served only at `/review/images/` in this preview, not linked from the publication navigation; omit from any future production artifact |

The gallery preserves responsive source sets, lazy loading, slide markup and original JavaScript transitions. The largest existing WebP replaces each original JPEG fallback in **generated HTML only**. No images are recompressed during a build. This removes an ~82 MB original-JPEG dependency without changing the chosen slide imagery.

## Manifests and update workflow

- `src/content/photography-assets.json`: original location, output URL, tracked asset, dimensions, bytes, SHA-256, custodian and runtime dependencies. Builds verify all checksums.
- `src/content/image-associations.json`: editable essay/image proposals, source path, web asset, dimensions, alt text, confidence, evidence and editorial confirmation. `inferred` is not `confirmed`.
- `docs/review/image-library/catalog.json`: source raster IDs, filenames, dimensions, sizes, metadata presence and hashes.
- `docs/audit/photography-manifest.json`: historical Phase 1 checksums of the untouched original workspace.

Normal build/preview requires only Node and Git. To update imagery deliberately, install pinned development tools with `npm ci`:

1. Edit the editorial association manifest, including evidence and confirmation status. Do not overwrite the frozen three prototype illustrations.
2. Run `npm run images:review` to refresh sheets and selected `assets/field-guide/` derivatives. Source folder may be overridden with `JG_IMAGE_LIBRARY`. Existing confirmation fields are retained. Original images are read-only.
3. Run `npm run audit:editorial` to refresh the index inventory with those image IDs. Review the diff and preview.
4. To deliberately refresh the gallery snapshot from its external workspace, run `npm run assets:photography`. This is an explicit import, never a build step. It enumerates referenced derivatives and fails if a fallback is unavailable. Inspect manifest changes before committing; remove obsolete tracked assets only after proving they are unreferenced.

The public HTML stays static. Sharp and Playwright are development-only dependencies. Source photographs remain in the user's existing storage; this repository is not an archival replacement for their originals.

## 01C professional imagery

The China case and professional feature reuse `assets/landing-prototype/photography.webp` without modification. `src/content/professional.json` records the contextual pairing as inferred, with editorial confirmation pending. The existing photography-project text places the portfolio in the China years; the specific client is unknown. No new client attribution, generated documentary image or gallery derivative is introduced. All four Field Guide image-association statuses remain unchanged.
