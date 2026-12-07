# JG-CLOSEOUT-01 — Project closure and maintenance

**The redesign and production launch are accepted as complete. The redesign project is closed.** Recorded December 7, 2026 from Jared's closeout instruction. The remaining account-dependent cleanup below does not reopen the redesign or authorize more infrastructure work.

Production remains v1.0.0, deployed source `14b44d16969484cf803a1b9377b638d6f2bba326`. Main at the start of closeout was `eba3a77a1fa72483f6b25ecbed03ee7e6b8123c6`. The tag and remote main were checked without changing them. Protected QA, Git history and the existing release workflow are preserved. Closeout documentation uses `maintenance/JG-CLOSEOUT-01`, branched from main; it does not require a website deployment.

## Narrow closeout status

| Item | Result / remaining action |
|---|---|
| Disable Cloudflare-injected analytics | **Waiting for authenticated dashboard access.** The connected dashboard stops at a human-verification challenge. No setting changed; no CAPTCHA bypass attempted. |
| Targeted legacy-script purge | **Not performed; dashboard access required.** The exact URL now returns the expected analytics-disabled bytes from the observed edge. This is not evidence that a purge was performed or that every edge cache was cleared. |
| Verify no unwanted analytics attempts | **Not yet satisfied.** All 42 observed attempts are Cloudflare beacon loads, blocked by CSP before delivery. No GA4 or Mailtrap attempt was observed in this sample. Recheck after disabling injection. |
| Search Console indexing/sitemap/error review | **Waiting for account sign-in.** Connected Search Console leads to Google sign-in. Actual indexing, submitted-sitemap status and unexpected URL-error reports were not accessible. Public sitemap checks below are not a substitute for Google's reports. |
| Demonstrated consequential defects | None found in the scoped public URL/resource check beyond the known beacon cleanup. No runtime correction or deployment made. |

The user was asked to complete dashboard verification and Search Console sign-in in the connected browser. Do not request passwords in chat or commit account material.

Exact purge target:

```text
https://jaredgoldberg.ca/assets/js/wiki.js?v=20260707-menu-compass
```

Latest response: HTTP 200, `CF-Cache-Status: MISS`, SHA-256 `f1a72c65b2ab8620b393d68190839c64f725418ef80b4e67d9e3098005e1d305`, matching the disabled release asset. Earlier release evidence recorded a different cached hash; retain that evidence as historical. A scoped dashboard purge remains requested when access is available. Do not purge the whole site.

Once authenticated, disable beacon injection only for jaredgoldberg.ca, purge that exact URL, verify the setting and fresh browser requests, and record the result here. Keep the CSP unchanged. In the verified .ca Search Console property, review indexing/exclusion reasons, last sitemap read/status and unexpected URL failures; investigate demonstrated issues before making any changes. No mass indexing or removal requests are part of closeout.

## Public verification completed

A one-time read-only check using the already-installed Chrome/Playwright tooling produced [sanitized evidence](release/evidence/closeout-01/public-check.json). No test suite, dependency, schedule or infrastructure was added.

- Sitemap: HTTP 200, 41 unique same-origin URLs.
- All 41 sitemap pages: HTTP 200, expected canonical, no noindex directive, and no observed same-origin resource errors.
- Robots: HTTP 200, public crawl allowed and sitemap declared. This does not establish Google's indexing state.
- All 42 observed provider attempts: `static.cloudflareinsights.com`, failure `csp`, no provider response. Absence of delivery is not absence of attempts.
- Retained `/money/`: HTTP 200, original 26 resource destinations remain; no migration or student details recorded.
- Protected QA: anonymous request still returns 401. This check does not claim a new authenticated full-QA audit.
- CSP consistently remains `script-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'self'`.

No Cloudflare configuration, Nginx configuration, production files, QA files, release pointers, analytics integration or mail integration changed. No disruptive production rollback was run.

## Ordinary maintenance, not project blockers

Unsupported Firefox/WebKit automation on the current workstation and remaining manual accessibility checks (physical iOS/Android, touch/orientation/enlargement, VoiceOver/NVDA) remain documented maintenance items. They do not justify rebuilding test infrastructure or reopening the accepted launch. Run appropriate existing/manual checks when a specific change or demonstrated defect warrants them.

Future development is driven by specific content, functionality or business requirements. Keep the existing branch-from-main, local verification, protected QA, review/merge and exact-release workflow. Documentation-only changes do not redeploy production.

Out of scope: infrastructure redesign, backup development, scheduled jobs, new automated testing infrastructure, disruptive rollback rehearsal, unnecessary performance optimization, Money Club resource migration, Mailtrap and GA4 integration. Preserve the existing original root and recovery materials.

Historical acceptance registers and release checklists remain intact as records. Their earlier pending/HOLD/gate language is superseded by the accepted production launch and this closure instruction; the current [roadmap](ROADMAP.md) makes that transition explicit.
