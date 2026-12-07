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
- HOLD until execution: final merged-main artifact, production activation/public verification, tag/release and final Git reconciliation. These are updated with actual receipts below.

## Future workflow

Create branches from main; implement/test locally; deploy protected QA; obtain owner acceptance; merge; export/build exact revision; deploy atomically; verify public website; tag the successful release. No mandatory new Backblaze backups or schedules. Mailtrap and analytics integrations are separate future increments.
