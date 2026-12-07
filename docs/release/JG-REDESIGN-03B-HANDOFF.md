# JG-REDESIGN-03B · protected staging handoff

Protected staging is active at **https://qa.jaredgoldberg.ca/**. Work continues from 2b2dbb4 on `redesign/JG-REDESIGN-01`; [PR #1](https://github.com/Mistergoldberg/jaredgoldberg.ca/pull/1) remains draft. Production deployment, routing changes, analytics activation, root deletion and merge have not occurred.

## Secure review access

Open the QA URL and enter the username/password from the private local file `/Users/jaredgoldberg/.config/jg-qa/credentials.json`. The file is mode 0600, outside Git; directory mode is 0700. Username: `jared-review`. Share reviewer access through a password manager, not PR text. The origin stores only the password hash in `/etc/nginx/qa-jaredgoldberg-ca-auth/reviewer.htpasswd`, root:www-data 0640 in its dedicated 0750 directory.

Authentication applies at the origin, including assets, robots and sitemap. Public DNS is a DNS-only A record to 5.161.223.134, TTL 300, confirmed at both authoritative nameservers. The owner added/confirmed this record in the normal Cloudflare dashboard after the automation browser proved isolated/headless. No shared Cloudflare proxy settings or disaster-recovery export was required.

## Artifact identity and deployment

| Item | Verified value |
|---|---|
| Deployed source | `3ebe4ce7fc08c2e630fd5af1a78a227b0e402382` |
| Package SHA-256 | `13b3f61b83e92a412aa0d54706b097187b1e426253c947861723591bd8e1e694` |
| Package size | 29,557,992 bytes |
| Manifest SHA-256 | `6801e6258e170f2060ab5d46dc8df6a169f20b807cf1750a6764daa7650d867f` |
| Immutable release | `/var/www/jaredgoldberg.ca/qa-releases/3ebe4ce7fc08-13b3f61b83e9/site` |
| Active pointer | `/var/www/jaredgoldberg.ca/qa-current` |
| Served inventory | 41 canonical pages, 425 files, 27 essays and confirmed heroes, four professional accounts |

An exact Git export with no `.git` or `node_modules` built and passed preservation/release checks. Repeating the staging build/package produced the identical package hash. Upload/install verified package identity, complete file set and per-file checksums. Files are sealed 0444 and directories 0555; the manifest and private transaction evidence remain outside the served tree. Later review/documentation/test-only commits do not change the deployed public bytes; the deployed source above remains explicit.

The release gate now uses exact source/artifact identity, an exclusive deployment lock, retained predecessor verification, same-filesystem atomic activation, served-byte validation and a private success record under the lock. Failed post-switch validation restores and verifies the predecessor. No backup receipt is required. QA tools have no production activation command. See [deployment](DEPLOYMENT.md), [rollback](ROLLBACK.md), [artifact evidence](evidence/03b/artifact.json) and [tool/config hashes](evidence/03b/infrastructure.json).

## Owner decision and successful backup history

On 2026-12-07 the owner discontinued mandatory future Backblaze backups, Object Lock verification and Cloudflare disaster-recovery exports. No new backup, backup schedule, B2 operation, bucket deletion or recovery-material deletion occurred. JG-BACKUP-01 completed successfully and remains successful historical work. Its original gate is preserved byte-for-byte as `historical_release_gate.py`, with historical regression tests. Existing verified snapshot, bucket, credentials and recovery materials remain untouched. [Policy history](../backup/STATUS.md) distinguishes completed evidence from superseded operating requirements.

## DNS, TLS and authentication evidence

- QA certificate: Let's Encrypt, CN/SAN `qa.jaredgoldberg.ca`, valid December 7, 2026–March 7, 2027. Normal trust verification passed; no insecure certificate bypass.
- Existing Certbot renewal timer is enabled; QA webroot renewal configuration and QA-specific conditional Nginx reload hook are installed. Hook syntax checked; no renewal dry-run or physical expiry/renewal cycle is claimed.
- Bootstrap served only ACME challenges/503 and rejected QA TLS until the certificate/authentication vhost was ready. No unauthenticated website was exposed.
- Full Nginx configuration passes. Existing shared-host protocol-option warnings remain; unrelated configurations were not edited.
- All 425 files return the exact manifest bytes with authentication. Every file rejects anonymous and incorrect credentials. Direct-origin trusted-TLS requests also prove 401/401/200, with noindex and private/no-store headers.
- POST is denied; internal documentation/source/configuration, review pages, `.env`, manifest and frozen prototype are excluded. QA has no analytics runtime or live form. Calendly remains a direct link; no real booking/email/submission was sent.

Evidence: [infrastructure](evidence/03b/infrastructure.json), [public HTTPS/browser checks](evidence/03b/qa-chromium.json).

## Actual host rollback rehearsal

Candidate → protected maintenance → candidate passed under the QA lock. The maintenance predecessor was created from scratch, not copied from production and not represented as a previously deployed full website. Each switch verified the active identity, retained predecessor, served bytes, TLS and authentication/privacy headers. Both releases remain intact. No Nginx reload or backup was needed for the switches.

Transactions: `e181eac1-d458-4a14-b6c4-fd3a5b780ac6` (activate), `5e63d890-d0e7-4351-a029-4678da02de50` (rollback), `7a5474c6-a452-4948-9ed7-51101b0e1f65` (reactivate). [Receipts](evidence/03b/activation.json). Simulated failed HTTP validation also restores the real predecessor directory in isolated filesystem tests; no failure was deliberately injected into production.

## Validation and limitations

- 7 current gate tests + 11 real filesystem/artifact/lock tests pass. Historical 16 preflight + 20 backup/recovery fixture tests pass without live backup operations.
- 24 preservation + four release tests pass. Both local release artifacts validate 41 canonical pages, 425 files, 1,227 internal links and 422 asset references. Heuristic secret-pattern scan found no findings.
- Existing local browser suites pass: contact prototype and 36 shared CTAs; About; 12 professional viewport checks; all 27 essays at desktop/mobile; 77 shared viewport checks, 40 illustrated-card pointer/keyboard navigations and 54 hero checks. Both local staging/production release browser suites pass.
- Protected QA checks cover all canonical pages, original canonical URLs, historical fragments, gallery slide advance, contact destination/non-delivery, private-file exclusion, keyboard access and mobile/desktop screenshots. Existing hosted suites pass: 27 essays/54 hero viewports, 12 professional viewports, About and 77 shared viewports with 13 illustrated-card pointer/keyboard navigations. Results are recorded in `docs/audit/*03b.json`.
- axe-core 4.14.1 at 390/1440: no detected WCAG A/AA violations on sampled homepage, Field Guide, essay, About, Contact and professional account. Photography retains a **moderate-severity zoom restriction** (`meta-viewport`) at both widths; it also lacks an h1. These inherited issues are recorded, not silently repaired in the preserved app. [Accessibility findings](evidence/03b/accessibility.json). Automated passes do not establish full accessibility conformance.
- Firefox and WebKit installation explicitly fails on this workstation's `mac12-arm64` with pinned Playwright 1.63.0. Run on a supported workstation; Chromium is not Safari/Firefox coverage. [Tool limitation](evidence/03b/cross-browser-limitations.json).
- Physical iOS/Android touch, orientation, gallery swipe, enlargement and reduced motion; manual VoiceOver/NVDA; and real-user INP remain outstanding. A single throttled Chrome mobile run (390×844, CPU 4×, 150ms latency, 1.6Mbps down, fresh context/cache disabled, external resources blocked) measured LCP 1.22–1.85s and CLS ≤0.000162 across homepage, Field Guide, essay, Contact and photography. These samples meet the stated LCP/CLS targets, but do not establish field performance or INP. [Measurements and conditions](evidence/03b/performance.json).

## Production preservation and remaining authorization

All **141 inventoried production/non-QA Nginx entries match exactly** before/after activation. Inventories contain hashes, not backup contents: [before](evidence/03b/protected-before.json), [after](evidence/03b/protected-after.json). Existing production analytics source/script bytes are unchanged. The homepage and `/money/` still return 200 at the origin; `/photography/` remains 410. Automated Python requests through the production Cloudflare edge receive its challenge/403, as documented in 03A; no edge policy was changed.

Production activation requires separate approval for the physical-root transition, photography restoration, `/money/` redirect after replacement resource verification, intentional internal-file exclusions and any analytics change. Retain original `public_html` in place as initial fallback; no new backup prerequisite. No legacy root deletion or merge is authorized.

Pending editorial decisions remain: About connective copy, Maiden Voyage Arc IV placement, professional presentation/essay relationships, contextual China imagery, Contact composition and Calendly-only/analytics-off launch acceptance. [Acceptance register](ACCEPTANCE-REGISTER.md). QA activation accepts none of these proposals.

## Representative hosted screenshots

| Page | Desktop | Mobile |
|---|---|---|
| Homepage | [1440](../screenshots/phase-3b/chromium-home-1440.png) | [390](../screenshots/phase-3b/chromium-home-390.png) |
| Field Guide | [1440](../screenshots/phase-3b/chromium-field-guide-1440.png) | [390](../screenshots/phase-3b/chromium-field-guide-390.png) |
| Essay | [1440](../screenshots/phase-3b/chromium-essay-1440.png) | [390](../screenshots/phase-3b/chromium-essay-390.png) |
| About | [1440](../screenshots/phase-3b/chromium-about-1440.png) | [390](../screenshots/phase-3b/chromium-about-390.png) |
| Contact | [1440](../screenshots/phase-3b/chromium-contact-1440.png) | [390](../screenshots/phase-3b/chromium-contact-390.png) |
| Photography | [1440](../screenshots/phase-3b/chromium-photography-1440.png) | [390](../screenshots/phase-3b/chromium-photography-390.png) |

Automatic approval review rejected a proposed shared authentication-directory permission change because it could affect unrelated files. A separate QA-only authentication directory resolved that issue; shared permissions remain unchanged.
