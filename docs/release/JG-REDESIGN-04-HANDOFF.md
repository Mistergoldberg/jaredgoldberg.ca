# JG-REDESIGN-04 — Initial production launch

The owner accepted the current QA website as the initial launch design, froze scope and explicitly authorized deployment, PR #1 merge, main as default and a release tag after public validation. Contact remains Calendly-only; Mailtrap is deferred. Analytics is disabled and prior GA4 collection ceases. The original root and existing verified recovery materials must remain intact. No new backup.

## Reconciliation and preparation

Starting local/remote redesign revision: `5d8e49b604e4d4b6a68dfc1008e12e46f250894b`, clean and synchronized. Deployed QA source: `4a441e32afffc66d4b37d99d356237291fa66536`, manifest `dffaa657e7a4ff511e78c3c908e18b9734f3504e020a69bcdf157c57c9aade81`. Later changes are documentation, screenshots and an asynchronous responsive-source test wait; no public implementation divergence.

The separate production adapter adds verified immutable releases, an exclusive production lock, exact source/package/file identity, atomic pointer activation, narrowly scoped Nginx transition, direct-origin and public-edge file validation, durable private receipts and verified rollback. The QA adapter remains QA-only and unchanged. Original physical `/var/www/jaredgoldberg.ca/public_html` stays in place; its 69 files (including hidden files) are identity-inventoried, not copied. Current legacy identity: `legacy:88d6829821d438e2f572393a92285834d16dfb80e7c631a443db602724d9e02a`.

The prospective complete Nginx configuration passes. Existing shared listener warnings remain unchanged. No shared setting, apex/www DNS, TLS identity or canonical-host rule changes. The original tracked Nginx config is the verified initial rollback input; no new backup is created.

Production HTML adds content-derived CSS/JS query versions to avoid cached legacy analytics code. Production CSP blocks analytics/mail connections and external scripts while supporting the existing static application. These are intentional environment-specific changes; accepted visuals, source text, metadata and images remain unchanged.

## Resource routing

Photography restoration removes only its two retirement rules and provides trailing-slash normalization/static serving. Other retirement and historical essay rules remain.

The proposed Money Club destination now meta-refreshes to /learn/. Neither response establishes equivalence with the existing 26 direct meeting/folder destinations. Preserve the original /money/ hub using exact routes into retained public_html; /money and /money/index.html normalize to /money/. No external resource redirect is activated. Sanitized [comparison](evidence/04/money-equivalence.json) excludes student names/URLs.

## Preflight gates

- PASS: 25 preservation tests; four release tests; 18 production-adapter filesystem/failure tests; seven release-gate and eleven unchanged QA-host tests.
- PASS: historical backup fixture tests (16 preflight, 20 recovery), with no live backup operation.
- PASS: existing local browser suites — shared pages/cards/27 heroes, all essays, About, four professional accounts, local contact prototype regression and both release build environments. Production/staging artifacts contain no form prototype.
- PASS: artifact/canonical/sitemap/link checks and secret scan; dependency audit reports zero vulnerabilities.
- PASS: prospective complete Nginx syntax test and original-root identity registration.
- OUTSTANDING: Firefox/WebKit cannot install on this mac12-arm64 workstation. Physical iOS/Android, manual VoiceOver/NVDA and field-performance certification are not performed.
- OUTSTANDING: Search Console indexed/excluded-URL and sitemap-status export is unavailable. Existing setup guidance and original publication/origin/sitemap inventories are reviewed; no mass indexing/removal requests.
- PASS after execution: merged-main artifact, production activation/public verification and v1.0.0 tag/Release; actual receipts and final reconciliation are below.

## Future workflow

Create branches from main; implement/test locally; deploy protected QA; obtain owner acceptance; merge; export/build exact revision; deploy atomically; verify public website; tag the successful release. No mandatory new Backblaze backups or schedules. Mailtrap and analytics integrations are separate future increments.

## Actual production activation

PR #1 merged with history preserved; main is the default branch. Deployed source is merge commit `14b44d16969484cf803a1b9377b638d6f2bba326`. The exact clean export rebuilt twice with identical production package SHA-256 `5024ab32891fe5a1255a70aa4eee993070308eac6348c5c1d30d990b18a6bfbd` (48,884,576 bytes). Manifest SHA-256: `3caa1d5880d4746986eee8dc766f5ebb9feec0f5709a82dfa58073d5e3748f49`. The export's staging files remain byte-identical to accepted QA.

Active release: `/var/www/jaredgoldberg.ca/production-releases/14b44d169694-5024ab32891f/site`, reached through `production-current`. Activation completed December 7, 2026 at **13:28:47 America/Toronto** (18:28:47 UTC), transaction `dc167f51-5583-479c-96fe-a14d3a415d8f`. All 495 files verified at the trusted direct origin and public Cloudflare edge under the production lock. The complete Nginx configuration passed before reload. No automatic rollback was needed. Filesystem failure simulations pass; a deliberately disruptive live production rollback was not performed. The earlier actual QA rollback rehearsal remains historical evidence.

Rollback retains `/var/www/jaredgoldberg.ca/public_html` and the verified original vhost. Its files are unchanged. All 141 protected entries were compared; only the authorized `/etc/nginx/sites-available/jaredgoldberg.ca` changed. No unrelated website/configuration change, DNS edit, global cache purge, root deletion, backup operation or recovery-material modification.

### Public validation and precise analytics finding

All 41 canonical pages pass live Chrome checks for status, metadata, indexability, assets and no form prototype. Photography is 200; slash normalization, left wordmark menu, responsive sources, decoded transitions, zoom and keyboard/mobile controls pass. Original retired routes remain retired. The original resource hub remains 200 with all 26 meeting/folder links; no external /money/ redirect was activated. HTTP/www canonicalization preserves the test path/query, HTTPS validates, robots and sitemap are public, and internal paths are unavailable.

Cloudflare injects a beacon in browser responses, and the retained legacy hub can encounter older cached analytics-capable JavaScript. **Every observed provider request attempt was blocked by browser CSP before transmission, with no provider response.** No GA4/Mailtrap/Cloudflare analytics delivery was observed. These blocked attempts are recorded, not misrepresented as absent script attempts. Removing the edge beacon setting and modernizing the retained hub's script reference remain non-critical cleanup; do not relax the current CSP. The initial test incorrectly treated all browser request events as actual transmissions; the corrected test requires each provider attempt to fail specifically with CSP and receive no response. Local disabled analytics-placeholder filenames are not classified as provider domains.

Automated axe-core 4.14.1 checks report zero WCAG A/AA violations on homepage, Field Guide, representative essay, About, Contact, China and photography at 390/1440 widths. This is not complete accessibility certification. Protected QA was rechecked independently: all 495 files/41 pages, exact accepted source identity, anonymous/incorrect credential denial, noindex/no-store and no live submissions remain intact.

[Artifact](evidence/04/artifact.json) · [Activation receipt](evidence/04/activation.json) · [Public browser](evidence/04/public-browser.json) · [Routing/TLS](evidence/04/public-routing.json) · [Accessibility](evidence/04/public-accessibility.json) · [Protected QA recheck](evidence/04a/qa-chromium.json) · [Unrelated-site preservation](evidence/04/production-preservation.json).

## Release and final handoff

- Production: https://jaredgoldberg.ca/
- Protected QA: https://qa.jaredgoldberg.ca/ (existing private reviewer credentials; unchanged).
- Merged/closed PR: https://github.com/Mistergoldberg/jaredgoldberg.ca/pull/1
- Release/tag: https://github.com/Mistergoldberg/jaredgoldberg.ca/releases/tag/v1.0.0
- Tag points exactly to deployed `14b44d16969484cf803a1b9377b638d6f2bba326`; main is the default. Redesign/historical branches remain.
- The final evidence and validation-tool follow-up commit is **not** a new deployed revision. Public runtime/assets/configuration remain the tagged artifact. Validation tools were corrected for production indexability and CSP-blocked request events; no production code was silently changed after tagging.

[Final Git/host reconciliation](evidence/04/final-reconciliation.json) · [Final gate register](RELEASE-CHECKLIST.md#final-04-gate-register). All critical launch gates pass. Unsupported Firefox/WebKit, physical/manual accessibility, Search Console indexed-URL data, field performance and blocked edge/legacy analytics-attempt cleanup remain explicitly outstanding, non-critical limitations. No successful analytics delivery or live mail submission occurred.

Representative live screenshots: [homepage desktop](../screenshots/phase-4/public-home-1440.png) / [mobile](../screenshots/phase-4/public-home-390.png), [gallery desktop](../screenshots/phase-4/public-photography-1440.png) / [mobile](../screenshots/phase-4/public-photography-390.png). Additional sampled-page and protected-QA captures are tracked beside these.

To repeat live checks: `PREVIEW_URL=https://jaredgoldberg.ca node scripts/verify-production-browser.mjs`, `PREVIEW_URL=https://jaredgoldberg.ca REVIEW_PHASE=04 npm run test:browser`, and `AXE_PATH=/path/to/axe-core/axe.min.js node scripts/verify-production-accessibility.mjs` (axe-core 4.14.1 installed outside runtime). Do not provide QA credentials to production tests.

## Renewed review and remaining Cloudflare cleanup

The production and QA identities, public homepage/gallery/student-hub status and anonymous QA denial were rechecked for the renewed handoff; see [renewed review](evidence/04/renewed-review.json). This is a fresh smoke/integrity check, not a claim that all earlier browser suites were rerun.

The specific stale legacy script is `/assets/js/wiki.js?v=20260707-menu-compass`, observed as a Cloudflare cache HIT with a hash differing from the analytics-disabled release asset. CSP blocks its provider load. The connected Cloudflare browser remains at its verification screen, so targeted purge and removal of the injected edge beacon could not be completed. No global purge was attempted. Purge only this affected legacy URL and disable the .ca beacon when authenticated access is available; keep CSP intact. [Sanitized cache/blocked-attempt evidence](evidence/04/blocked-legacy-analytics.json). This cleanup remains outstanding rather than silently counted as completed.
