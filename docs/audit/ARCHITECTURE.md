# Architecture audit · 2026-12-05

Repository: `/Users/jaredgoldberg/Desktop/jaredgoldberg.ca`; remote `https://github.com/Mistergoldberg/jaredgoldberg.ca.git`. Started at local `main` / `142a22f`, matching the cached `origin/main`. No fetch/push performed. Cached `origin/HEAD` points to `origin/refactor/year-windowed-archive`, not main. Do not assume the remote default branch is the production branch.

Another worktree exists at `/Users/jaredgoldberg/Desktop/jaredgoldberg-ca-seo-release`, branch `release/seo-integration-09-2026` at `9751ebe`. Historical app/navigation branches are present. No changes were made to them. `redesign/JG-REDESIGN-01` branches from the current main baseline; `fbf521b` freezes the existing untracked prototype work.

## Hosting and CMS

`deploy/nginx/jaredgoldberg.ca.conf` serves static files from `/var/www/jaredgoldberg.ca/public_html`. Historical deployment record `docs/operations/2026-09-29-ca-release.md` documents per-file origin deployment/checksums, backup location and Cloudflare www redirects. No CI/CD workflow or root package build existed before this cycle. No hosting credentials were read and no origin SSH connection was made.

No WordPress PHP, Elementor or Rey dependency was found in the current `.ca` site. The public homepage and candidate essay returned static markup without WordPress markers. This supports retaining the current static source workflow; it does not prove that no historical/unused CMS exists elsewhere. The `.org` sibling also uses a static Node build. No CMS migration decision is needed.

## Published content and SEO

`content-inventory.json` records all 39 tracked HTML pages and 39 local sitemap URLs, complete metadata, canonical links, JSON-LD, internal/external links, images, scripts and source hashes. It also retains robots and Nginx redirect configuration. There are 26 essays. Publication dates and series/topics are recorded directly from original structured data, not inferred from filesystem timestamps.

`live-sample.json` records read-only HTTP checks; `live-sitemap.xml` has the same URL set as the local sitemap. A subsequent normal curl fetch of the selected essay compared byte-identically to local source. The earlier custom-agent response hash differs; do not treat response hashes alone as content changes (edge processing may differ). The homepage response hash differs from the recorded root file. Full live-to-repository reconciliation remains a release prerequisite.

GA4 ID `G-ZRH4L4ENS0` is initialized by existing `assets/js/wiki.js` and `analytics-placeholders.js`. Both are suppressed only in generated preview copies. The first new pages contain no analytics script. Historical redirects (including 410 routes) remain unchanged. No new redirect is required for the essay; its published path is preserved.

## Photography and standalone sections

The local portfolio is an existing 17-slide HTML/JS application using responsive AVIF/WebP sets, portrait/landscape variants, lazy loading, keyboard/touch gallery behavior and transitions. It references a missing `assets/js/photography-gallery.js`, removed in historical archival commit `9f48d87`. The recovered original comes from `669dbfb` and is verified byte-for-byte. Current supporting main/nav scripts and styles remain the baseline.

The public `/photography/` response is 410, matching the recorded Nginx rule. Local preview availability is not production availability. A deliberate routing change is needed at release. The ~98 MB local folder remains untracked; checksums are in `photography-manifest.json`, excluding node_modules. No images were regenerated.

`money/index.html` is pre-existing untracked content. Existing root project narratives are preserved; independent Money Club, Duchamped and Picarty platforms remain external.

## Verification limits

Browser review uses installed Chrome, not physical iOS/Android. It checks two new pages across seven widths, enlarged text, keyboard skip links, loaded images, local destinations, gallery slide advance and consistent menu destinations. No external links were activated, Calendly booking submitted, production performance benchmark run, or hosting modified. Long-form charts/embeds/footnotes have CSS conventions but await representative content tests.
