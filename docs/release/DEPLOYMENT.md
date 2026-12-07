# Deployment architecture · JG-REDESIGN-04

The owner authorized the accepted QA composition for initial production, merge of PR #1, main as default, photography restoration, analytics-disabled/Calendly-only launch, and retained-root fallback for student resources. Mailtrap is deferred. No new backup, schedule, legacy-root deletion or unrelated hosting change.

## Permanent workflow

Branch from main → implement/test locally → protected QA → owner acceptance → merge into main → export/build exact main revision → verify deterministic artifact → install/activate under production lock → verify public website → tag successful revision. Preserve development branches and release history. Deployment/evidence-only commits are distinguished from the deployed source.

## Integrity and artifacts

`scripts/backup/release_gate.py` enforces exact candidate identity, expected current identity, retained predecessor verification, exclusive lock, repeat verification under lock, atomic activation, origin/public checks and durable private receipts. Failure restores and verifies the predecessor under the same lock. No backup receipts/credentials/B2 calls are involved. Successful JG-BACKUP-01 evidence and existing recovery materials remain unchanged.

Export the exact merged main SHA using `git archive` into a fresh directory. Set `SOURCE_COMMIT` to the full SHA. Run build, preservation tests, staging/production builds, release tests, artifact/link/SEO audit, secret scan and browser suites. Package production with `python3 scripts/package-release.py production`. A second clean build/package must reproduce its SHA-256. Runtime builds require no original image folders, node_modules or Git history.

Production differs deliberately from accepted QA only in indexing/robots configuration and content-hashed CSS/JS query versions to avoid cached legacy analytics initializers. Contact is Calendly-only and analytics disabled in both. No source narratives or confirmed image assignments change. Version queries are excluded when comparing accepted QA and production markup.

## Separate production adapter

`scripts/release/production_host.py` uses only `production-releases`, `production-current`, `shared/production-deploy.lock`, `shared/production-tools` and `shared/production-evidence`. The QA adapter remains unchanged and QA-only. Private tooling includes reviewed `baseline.conf` from the original tracked config and `production.conf` from `deploy/production/jaredgoldberg.ca.conf`.

`initialize` records hashes of the existing physical `public_html` and verifies the original vhost. This is a private identity inventory, not a copied backup. `install` verifies package SHA, exact source revision, complete file manifest, safe archive members, production settings and sealed files; existing release IDs cannot be overwritten. Each immutable release contains a private manifest and served `site/` subdirectory.

`activate --release ID --expected IDENTITY` runs the integrity gate. First activation atomically points `production-current` at the new site, installs the narrow production vhost, tests the **complete** Nginx configuration and reloads only on success. Later switches need no config reload when unchanged. Original public_html remains in place. All public artifact bytes are checked at direct origin and Cloudflare edge; versioned CSS/JS requests avoid stale caches. Internal paths, auth/indexing headers, gallery route and student hub are verified. Failure restores both pointer and baseline config, tests/reloads and verifies rollback. Private receipts record transaction, candidate/predecessor, timestamp and outcome.

A prospective whole-Nginx syntax test is also performed before activation, using a temporary root config in /etc/nginx so existing relative includes resolve. The temporary file is removed and is not an operational backup.

## Narrow routing and security

Apex/www DNS, TLS/canonical redirects, ACME physical-root access, old essay redirects and unrelated 410 rules remain. Photography's two retirement rules become slash normalization and static serving. Resource equivalence at the-money-club.org/money/ was not established; it forwards to /learn/ without the original 26 direct resource destinations. Exact /money, /money/ and /money/index.html routes preserve the original hub in retained public_html. No indiscriminate external redirect.

Production CSP permits local scripts and existing inline code while denying connection/form delivery and external script loading. This prevents analytics/mail network activity even if a returning client has an older cached legacy script. No authentication/noindex restrictions are applied to production. Existing QA authentication/noindex/no-store remains independent.

No global cache purge. If edge content is stale, stop/rollback and purge only affected URLs with authorized Cloudflare access before retrying. Never declare launch successful without public verification.
