# URL and SEO preservation

The authoritative origin audit contains 63 non-hidden regular files. Main represents 62 exactly; `/money/index.html` is the additional externally owned hub. The preserved publication inventory contains 39 original HTML routes, including all 27 essays (Maiden Voyage at `/projects/the-money-club/maiden-voyage/`), About, Contact, all professional accounts and the legacy `/projects/`, `/projects/the-money-club/` and `/projects/capital-works/` narratives. None is retired. The generated artifact adds only `/writing/foreword/` and `/photography/`, for 41 canonical pages.

Machine-readable evidence: [publication inventory](../../src/content/publication-baseline.json), [origin files](evidence/origin-files.json), [public checks](evidence/public-baseline.json), and [artifact audit](evidence/artifact-audit.json). Each built environment also has a private `seo-report.json` alongside `site/`, listing every route and compatibility fragment added.

## Metadata and fragments

Release finalization preserves the original title tag, description, social metadata, canonical and structured-data blocks exactly on all 39 source pages. This deliberately restores original SEO titles/metadata that creative preview renderers simplified, without changing visual headlines or source files. Foreword has its own canonical; it never duplicates `/writing/`. Photography gets a self-canonical and basic WebPage/social metadata from its existing title and description; no invented author accomplishments or dates. Original essay publication dates and all body citations remain protected by preservation tests.

All source IDs remain present. Actual essay/professional sections stay at their original content; older navigation-only IDs receive nonvisual compatibility targets. Homepage writing/work fragments target corresponding sections. Original Field Guide Arc section-2 through section-6 open the corresponding current investigation. Foreword and section-7/8/9 fragment visits continue to the preserved prose in `/writing/foreword/` through a small release-only adapter; without JavaScript, the Field Guide's visible foreword link remains available. These compatibility adaptations affect generated staging/production only.

The production sitemap retains all 39 original entries and dates, adding only the two genuinely new routes. Sitemap/canonical sets are checked for equality and duplicates. Production robots retains the original policy; staging uses disallow-all plus HTML/server noindex. All static local links, fragments, HTML asset references and CSS URLs are checked. Gallery data-driven assets are separately covered by its checksum manifest and runtime browser tests.

## Redirects and exclusions

The existing Nginx vhost remains unchanged. `deploy/proposed/production-routes.patch` proposes only photography restoration and the explicitly requested `/money`, `/money/`, `/money/index.html` → `https://the-money-club.org/money/` redirect. The destination returned 200 on audit; queries are deliberately dropped to avoid forwarding resource tokens or personal parameters. HTTP/HTTPS/www canonicalization, existing essay redirects and other 410 paths retain their existing rules. These changes require deployment authorization and config/HTTP tests; the artifact alone does not implement HTTP redirects.

No obsolete public narrative is silently removed. Internal README/Search Console instructions and deployed Nginx config found under the old root are intentionally excluded from the candidate's public allowlist. Review routes, frozen reference HTML, prototype design-system page, build manifests, source and developer documentation are also excluded. Runtime assets from the frozen visual reference that the accepted design actually uses remain included and unchanged.

`/money/` is not copied because it contains student-resource links and belongs to the external Money Club site; the owner requested a redirect plan. Do not cut over the public artifact without activating the approved redirect or explicitly resolving that omission. Do not remove or overwrite the existing live resource before that decision is implemented under separate authorization.

## Indexed-resource uncertainty

Origin and sitemap inventories are complete for the observed static root; public fetch results are recorded separately, including edge/client restrictions. Neither establishes Google's indexed URL set, backlinks or historical crawl coverage. Before production: inspect the verified .ca Search Console property (not a sibling), export indexed/excluded URLs and sitemap status, reconcile any URLs absent from the origin inventory, and check representative restored/redirected paths. No Search Console account access or URL-removal request occurred in 03A.

## 04 authorized routing decision

Photography restoration is authorized. The current Money Club /money/ destination is a meta-refresh to /learn/ and does not establish equivalence with the existing 26 direct meeting/folder destinations. Preserve the original hub through exact Nginx locations to retained public_html; normalize only /money and /money/index.html to /money/. No external student-resource redirect is activated. No additional retired route is restored.

Available Search Console material is setup guidance only; no indexed-URL export or authenticated Search Console connector/session is available in this workspace. Original publication/origin/sitemap routes are reconciled automatically. Actual Google indexing, exclusion reports and Search Console sitemap status remain outstanding; no mass indexing or removal requests are made.
