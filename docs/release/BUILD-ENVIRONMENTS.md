# Build environments

All builds use Node built-ins and tracked runtime assets. No Git repository/history, install step, SynologyDrive, sibling checkout or private credentials are required. `src/content/publication-baseline.json` replaces the historical `git ls-tree` lookup with an explicit path/checksum inventory from `142a22f`. The recovered photography runtime's historical `669dbfb` provenance and SHA-256 are recorded there. The frozen prototype's Git blob hash is verified using Node's SHA-1 implementation, without invoking Git.

The refactor was validated **before** release behavior changed: all 438 preview files were byte-identical to 02D. [Evidence](evidence/preview-equivalence.json). No history was rewritten.

| Command | Output | Indexing | Contact | Analytics | Review materials |
|---|---|---|---|---|---|
| `npm run build` | `dist/` | noindex | explicit prototype | disabled | local only |
| `npm run build:staging` | `out/staging/site/` | noindex | Calendly | disabled | excluded |
| `npm run build:production` | `out/production/site/` | index, follow | Calendly | disabled pending approval | excluded |

Settings are explicit JSON under `config/build/`; unknown BUILD_ENV, CONTACT_MODE and non-disabled analytics modes fail closed. `CONTACT_MODE=prototype npm run build:staging` is available for protected form review, with non-delivery behavior; production rejects prototype mode. Default development output remains byte-identical. The development server rejects non-preview build environments. Builds use one lock, clear their own output and invalidate stale manifests before starting; do not build while the watcher runs.

Public output has only 41 allowlisted HTML pages, runtime assets, robots and sitemap. The 240 gallery runtime files are explicitly included at their original generated URLs. Original source HTML, metadata and baseline files are never edited. Release finalization restores exact original titles/descriptions/social metadata/JSON-LD/canonicals for the 39 original pages; foreword and photography have their own canonical and basic metadata. Historical fragments missing from a redesigned page get nonvisual compatibility targets. See the SEO report for their exact list and limitations.

Production robots retains the original public policy and sitemap URL; staging robots disallows all. Both use production canonicals, so QA cannot become a competing canonical. The sitemap keeps the 39 existing entries and adds the foreword and restored photography. Hosting authorization is still needed to make photography reachable. Legacy analytics initializers remain suppressed; no active loader is introduced. Contact is a direct link, not a form backend.

`artifact-manifest.json` and `seo-report.json` are **siblings** of `site/`, never public files. The manifest hashes every public file, records environment/configuration/publication provenance and optional `SOURCE_COMMIT` (validated full 40-character SHA). Release preparation must supply the exact exported commit via SOURCE_COMMIT, not a user-controlled claim in an unverified worktree. An absent identity is allowed for local exploration but is not deployable evidence.

Local artifact inspection:

```sh
node scripts/serve-release.mjs staging    # 127.0.0.1:4174
node scripts/serve-release.mjs production # 127.0.0.1:4175
```

These loopback-only inspection servers add noindex headers even for a production candidate and reject non-GET/HEAD methods. They are not hosting servers and must never be exposed publicly. Staging authentication is a separate Nginx requirement, not something an HTML build can enforce.
