# JG-CLOSEOUT-01 — Project closure and maintenance

**The redesign and production launch are accepted as complete. The redesign project is closed.** Recorded December 7, 2026 from Jared's closeout instruction. The remaining account-dependent cleanup below does not reopen the redesign or authorize more infrastructure work.

Production remains v1.0.0, deployed source `14b44d16969484cf803a1b9377b638d6f2bba326`. Main at the start of closeout was `eba3a77a1fa72483f6b25ecbed03ee7e6b8123c6`. The tag and remote main were checked without changing them. Protected QA, Git history and the existing release workflow are preserved. Closeout documentation uses `maintenance/JG-CLOSEOUT-01`, branched from main; it does not require a website deployment.

## Narrow closeout status

| Item | Result / remaining action |
|---|---|
| Disable Cloudflare-injected analytics | **Complete.** Jared selected Disable for .ca RUM and confirmed saving it in his authenticated dashboard. Fresh public HTML contains no injected beacon on all 42 checked pages. |
| Targeted legacy-script purge | **Complete, owner-confirmed.** Jared confirmed the exact-URL custom purge. The script matches the analytics-disabled release hash; no global purge was requested. |
| Verify no unwanted analytics attempts | **Passed.** Fresh Chrome loads of all 41 sitemap pages plus /money/ recorded zero Cloudflare/GA4/Mailtrap attempts. CSP is unchanged on all 42 pages. |
| Search Console indexing/sitemap/error review | **Pending owner-assisted review.** Continue in Jared's browser with the .ca Sitemaps and Page indexing reports. Public sitemap checks below are not a substitute for Google's reports. |
| Demonstrated consequential defects | None found in the scoped public URL/resource check beyond the known beacon cleanup. No runtime correction or deployment made. |

The initial connected browser was headless and inaccessible to Jared. A visible browser was opened, then Jared chose a guided walkthrough in his own authenticated browser and completed the Cloudflare actions there. Dashboard completion is owner-reported; the public effects below were independently checked. Do not request passwords in chat or commit account material.

Exact purge target:

```text
https://jaredgoldberg.ca/assets/js/wiki.js?v=20260707-menu-compass
```

Post-purge command-line response: HTTP 200, `CF-Cache-Status: MISS`; the subsequent fresh browser check returned `HIT` with the same current bytes. SHA-256: `f1a72c65b2ab8620b393d68190839c64f725418ef80b4e67d9e3098005e1d305`, matching the disabled release asset. Earlier release evidence recorded a different cached hash; retain that evidence as historical. Jared confirmed the scoped purge; the subsequent HIT contains the correct release asset.

Cloudflare cleanup is complete and the CSP was retained. Next, in the verified .ca Search Console property, review indexing/exclusion reasons, last sitemap read/status and unexpected URL failures; investigate demonstrated issues before making any changes. No mass indexing or removal requests are part of closeout.

## Public verification before cleanup

A one-time read-only check using the already-installed Chrome/Playwright tooling produced [sanitized evidence](release/evidence/closeout-01/public-check.json). No test suite, dependency, schedule or infrastructure was added.

- Sitemap: HTTP 200, 41 unique same-origin URLs.
- All 41 sitemap pages: HTTP 200, expected canonical, no noindex directive, and no observed same-origin resource errors.
- Robots: HTTP 200, public crawl allowed and sitemap declared. This does not establish Google's indexing state.
- All 42 observed provider attempts: `static.cloudflareinsights.com`, failure `csp`, no provider response. Absence of delivery is not absence of attempts.
- Retained `/money/`: HTTP 200, original 26 resource destinations remain; no migration or student details recorded.
- Protected QA: anonymous request still returns 401. This check does not claim a new authenticated full-QA audit.
- CSP consistently remains `script-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'self'`.

This initial check made no configuration change. Jared subsequently disabled only .ca RUM injection and purged the single script through his dashboard. Nginx configuration, production/QA files, release pointers and mail integration remain unchanged. No disruptive production rollback was run.

## Verification after owner-completed Cloudflare cleanup

[Fresh verification evidence](release/evidence/closeout-01/after-cloudflare-cleanup.json) records all 41 sitemap pages plus the retained resource hub: HTTP 200, no beacon in HTML, zero observed Cloudflare/GA4/Mailtrap request attempts, no same-origin resource errors and unchanged CSP on every checked page. The exact legacy script has the expected disabled-release SHA-256. This was a one-time check using existing tooling, with no new test infrastructure or site deployment.

## Ordinary maintenance, not project blockers

Unsupported Firefox/WebKit automation on the current workstation and remaining manual accessibility checks (physical iOS/Android, touch/orientation/enlargement, VoiceOver/NVDA) remain documented maintenance items. They do not justify rebuilding test infrastructure or reopening the accepted launch. Run appropriate existing/manual checks when a specific change or demonstrated defect warrants them.

Future development is driven by specific content, functionality or business requirements. Keep the existing branch-from-main, local verification, protected QA, review/merge and exact-release workflow. Documentation-only changes do not redeploy production.

Out of scope: infrastructure redesign, backup development, scheduled jobs, new automated testing infrastructure, disruptive rollback rehearsal, unnecessary performance optimization, Money Club resource migration, Mailtrap and GA4 integration. Preserve the existing original root and recovery materials.

Historical acceptance registers and release checklists remain intact as records. Their earlier pending/HOLD/gate language is superseded by the accepted production launch and this closure instruction; the current [roadmap](ROADMAP.md) makes that transition explicit.
