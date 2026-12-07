# Release checklist · 04

**JG-CLOSEOUT-01:** Production launch is accepted and the redesign project is closed. This checklist is retained as release history. Outstanding browser/manual accessibility checks are ordinary maintenance, not closure blockers. Current narrow follow-up scope: [closeout record](../JG-CLOSEOUT-01.md).

The owner authorized and accepted the initial production launch in 04. Current execution evidence: [04 handoff](JG-REDESIGN-04-HANDOFF.md). Earlier 03B/03C checkboxes below retain historical decisions; the final 04 gate register is controlling. Analytics delivery is disabled and Mailtrap remains deferred.

## Owner policy and completed history

- [x] JG-BACKUP-01 completed successfully, including independent encrypted B2 restoration. Its evidence and original gate remain preserved.
- [x] Owner superseded mandatory future Backblaze backups, Object Lock verification and Cloudflare disaster-recovery exports on 2026-12-07.
- [x] Current activation has no backup receipt/credential/availability dependency. No new backup, backup schedule, bucket deletion or recovery-material deletion.
- [x] Exact-source/artifact checks, locking, immutable releases, atomic activation, predecessor retention and verified rollback remain required.
- [x] Isolated current gate and real filesystem tests, plus historical backup fixture regressions.

## Protected staging gates

- [x] QA-only activation authorized; origin host identity and production/config hash inventory recorded.
- [x] QA bootstrap denies website access pending certificate/authentication; full Nginx configuration passes.
- [x] Unique credentials outside Git; QA-only origin password file prepared.
- [x] QA DNS-only A record verified.
- [x] QA certificate, SAN, expiry and renewal configuration verified.
- [x] Full HTTPS authentication vhost tested and active.
- [x] Exact committed/exported artifact independently reproduced and uploaded/hash-verified.
- [x] All 41 pages/425 files authenticated; anonymous/wrong credentials/direct origin denied; noindex/no-store and non-GET restrictions verified.
- [x] Candidate → protected maintenance → candidate rollback rehearsal completed.
- [x] Production document-root and unrelated Nginx hashes unchanged after QA activation.
- [x] Existing local browser suites and protected-host Chromium checks completed. Firefox/WebKit remain outstanding: pinned tooling does not support this mac12-arm64 workstation.

## Historical pre-launch gates (superseded where explicitly resolved in 04)

- [ ] Resolve every pending decision in ACCEPTANCE-REGISTER.md; QA does not imply editorial acceptance.
- [ ] Accept Calendly-only and analytics-off launch, or separately authorize alternatives. Existing production analytics stays unchanged during QA.
- [ ] Manual VoiceOver/NVDA review, physical iOS/Android touch/swipe/orientation, enlarged text, reduced motion and slow-network checks. 03C removes gallery zoom restrictions and supplies its accessible heading; physical pinch/assistive-technology validation remains outstanding.
- [ ] Review measured performance; lab results do not establish real-user INP or physical-device performance.
- [ ] Reconcile Search Console indexed URLs and preserve legitimate published destinations.
- [ ] Verify replacement student resources before separately authorized `/money/` activation; preserve current hub meanwhile.
- [ ] Separately authorize photography restoration and initial production physical-root migration. Retain original root in place as fallback; no new backup prerequisite.
- [ ] Re-run integrity, security and browser checks on the exact release SHA.
- [ ] Explicit production deployment/merge/config authorization. No automatic cleanup or legacy-root deletion.

## Validation commands

`python3 -B tests/release-gate.test.py`, `python3 -B tests/qa-host.test.py`, historical `tests/backup-preflight.test.py` and `tests/backup-recovery.test.py` (isolated fixtures only), `npm test`, `npm run test:release`, `npm run audit:release`, `python3 scripts/scan-release-secrets.py`, existing browser suites and protected-host checks.

Use `REVIEW_PHASE=03b` to preserve earlier screenshots/receipts. QA browser credentials are loaded from a private file by `scripts/review-browser.mjs`, scoped only to https://qa.jaredgoldberg.ca. Never place passwords in URLs, Git, command-line arguments or reports. Contact prototype tests run against local preview; QA contact is deliberately Calendly-only and cannot submit.

## 03C gallery increment

- [x] Public caption matches owner wording; internal attribution limitations retained.
- [x] Wordmark menu, local Raleway, Home/shared destinations, focus handling, accessible h1 and zoom-lock removal.
- [x] All sources/responsive selections audited; no upscaling or source modifications; full-size decode before activation.
- [x] Existing preservation/release and local browser checks; gallery axe checks with menu open/closed.
- [ ] Physical-device and supported-platform Firefox/WebKit checks; manual assistive technology and owner visual acceptance.
- Contact and Mailtrap are explicitly deferred by the owner. Keep QA POST denial, authentication, CSP, noindex/no-store and analytics disabled. No mail credential setup is required for this gallery release.
- Current artifact/deployment/rollback evidence: [03C handoff](JG-REDESIGN-03C-HANDOFF.md). Earlier checked 03B gates remain historical evidence, not a claim about new files. Use `REVIEW_PHASE=03c` for current receipts.

- [x] 03C exact Git export reproduced twice; 41 pages/495 files verified on protected HTTPS, including anonymous/wrong-credential denial for every file.
- [x] Candidate → prior full 03B website → candidate rollback passed; all 141 protected production/configuration entries unchanged.
- [x] Hosted gallery functional and axe checks pass; existing QA security configuration and deployment tools unchanged.

## 04 launch decision and gates

Owner GO supersedes previous no-production/no-merge statements. The accepted QA composition is frozen for initial launch; contact is Calendly-only and analytics disabled. Main merge/default change, photography restoration and production activation are authorized. No new backup or deletion.

Current execution status, exact identities and PASS/FAIL/HOLD/outstanding gates: [04 handoff](JG-REDESIGN-04-HANDOFF.md). Firefox/WebKit are unsupported on this workstation; manual accessibility, physical devices and Search Console indexed-URL reconciliation remain outstanding limitations. Automated checks do not certify complete accessibility or cross-browser compatibility.

## Final 04 gate register

| Gate | Status | Evidence/limit |
|---|---|---|
| Source/QA reconciliation | PASS | Accepted QA bytes unchanged; exact merged main export |
| Preservation/release/security/local browsers | PASS | Original sources, 27 heroes, all accounts and 41 pages |
| Production adapter/locking/rollback readiness | PASS | 18 failure/filesystem tests; retained physical root identity; no live production rollback claimed |
| Production artifact/activation/origin/public edge | PASS | 495 file hashes; package reproduced; complete nginx -t before reload |
| Public pages/assets/gallery/resources | PASS | Live Chrome, responsive imagery, 26 resource destinations retained |
| Analytics/mail isolation | PASS with documented limitation | All observed provider attempts CSP-blocked before transmission; residual edge/legacy attempts remain |
| Technical SEO/indexability | PASS | Metadata/canonicals/robots/sitemap/legacy routes verified |
| QA independence/unrelated-site preservation | PASS | QA unchanged/authenticated; only authorized production vhost hash changed |
| Merge/main default/tag/Release | PASS | PR #1 merged; v1.0.0 points to exact deployed SHA |
| Firefox/WebKit, physical devices, manual AT | OUTSTANDING | Unsupported workstation/manual reviews not performed |
| Search Console indexing status/field performance | OUTSTANDING | No authenticated report/field sample; no mass requests |
| Edge beacon/legacy blocked-attempt cleanup | OUTSTANDING, non-critical | Current CSP prevents delivery; retain it |

No unresolved critical deployment gate. No new backup, legacy deletion or unrelated-site modification.
