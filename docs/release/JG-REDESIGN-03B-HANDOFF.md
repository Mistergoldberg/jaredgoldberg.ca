# JG-REDESIGN-03B handoff · in progress

Protected QA is authorized; production and merge remain unauthorized. Work continues from 2b2dbb4 on redesign/JG-REDESIGN-01 with draft PR #1 retained.

## Current state

The origin has a QA-only ACME bootstrap: ordinary HTTP returns 503 and QA TLS handshakes are rejected until the QA certificate and authenticated vhost are ready. No staging website is exposed. DNS provisioning is waiting for the owner to add the supplied QA record in the normal Cloudflare dashboard; the connected automation browser is isolated/headless and cannot access the owner's signed-in session.

QA target: https://qa.jaredgoldberg.ca. It is not yet a working review URL. A unique reviewer credential is stored outside Git at `/Users/jaredgoldberg/.config/jg-qa/credentials.json` (0600). Its origin hash is in the dedicated QA-only Nginx authentication directory. Do not send passwords through PRs or issue comments.

## Architecture and policy

The owner discontinued mandatory future Backblaze backups, Object Lock verification and Cloudflare disaster-recovery exports. No new backup or schedule was created. Completed JG-BACKUP-01 remains successful historical work; existing snapshot, bucket, credentials and recovery materials are untouched. See ../backup/STATUS.md.

The current release gate verifies exact source/artifact identity, holds an exclusive lock, retains the existing predecessor in place, atomically activates, verifies served bytes and writes a durable private success record. Failed activation/validation restores and verifies the predecessor under the lock. No backup receipt is required. The QA-only adapter cannot activate production. Details: DEPLOYMENT.md and ROLLBACK.md.

## Validation to date

- 7 isolated current gate tests and 11 real filesystem/artifact/lock tests pass, including simulated HTTP failure restoring the real predecessor and durable successful transaction evidence.
- 16 historical preflight and 20 historical backup/recovery fixture tests pass. These do not contact B2 or create a live backup.
- Nginx 1.24.0 supports the QA bootstrap; complete configuration test and reload passed. QA HTTP returns 503.
- Production/config digest inventory: evidence/03b/protected-before.json; contains hashes, not backup contents.
- 24 preservation tests and four release tests pass. Both artifacts contain 41 canonical pages, 425 public files and 1,227 valid internal links; secret-pattern scan found no findings.
- Existing local Chrome suites pass: 27 essays at desktop/mobile, 12 professional viewport checks, About, contact prototype/36 shared CTAs, and 77 general viewport checks plus 40 illustrated-card pointer/keyboard navigations and 54 hero checks.
- Pinned Playwright Firefox and WebKit installation both fail explicitly: unsupported `mac12-arm64`. Cross-browser runs require a supported workstation; Chromium emulation is not reported as Firefox/Safari coverage.
- Actual TLS, authenticated website, hosted browser checks and host rollback are pending DNS/certificate/artifact activation. No pass is claimed for unperformed checks.

## Outstanding acceptance and authorization

All pending About proposals, Maiden Voyage Arc IV placement, professional relationships/presentation, contextual imagery and Contact/Calendly launch decisions remain pending in ACCEPTANCE-REGISTER.md. Physical devices and manual screen-reader sessions remain outstanding. Production root migration, photography restoration, `/money/` redirect activation (after replacement resource verification), analytics change, deployment and merge require separate authorization. Original production access remains preserved.

Automatic approval review rejected a proposed shared authentication-directory permission change because of potential effects on unrelated files. A separate QA-only authentication directory resolved that issue; shared permissions remain unchanged.
