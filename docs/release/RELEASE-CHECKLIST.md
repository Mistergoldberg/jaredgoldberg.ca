# Release checklist · 03A

## JG-BACKUP-01 — required before production activation

**Backup/disaster recovery: PASS.** See [verification and acceptance matrix](../backup/VERIFICATION.md). The owner's deployment-only policy replaces recurring backup/retention proposals; no scheduled job is permitted.

- [x] Store the existing B2 credentials outside Git through hidden input and verify dedicated bucket scope.
- [x] Obtain exact bucket/endpoint and confirm latest-only lifecycle behavior without changing the policy.
- [x] Confirm Object Lock configuration: owner dashboard observation says disabled; API remains unreadable with the existing key.
- [x] Capture relevant authenticated Cloudflare configuration and DNS records.
- [x] Create the complete production snapshot, including `/money/`, configuration, release identity, ownership, permissions and symlinks.
- [x] Encrypt and verify locally; prove independent recovery-identity access.
- [x] Upload under the fixed name and verify exact remote size/integrity.
- [x] Download, decrypt, extract and verify the complete restoration without the original document root.
- [x] Implement the shared deployment lock and transaction-bound fail-closed receipt gate; verify predecessor retention in isolated activation/rollback tests. The live host adapter remains future authorized migration work.
- [x] Pass interrupted-upload, corruption, checksum, disk-space, lock-contention and activation-prevention simulations without a live deployment.
- [x] Record a real PASS receipt before preparing the JG-REDESIGN-03B protected-staging handoff.

**Protected staging activation: HOLD.** Local architecture/artifacts are prepared, but DNS/certificate/vhost/authentication activation is not authorized or executed. Production is also HOLD pending editorial acceptance and operational gates. This is not a request to merge or deploy.

## Completed local/read-only work

- [x] Remote default/main/redesign refs and sibling worktree reconciled without changing branches/defaults.
- [x] Origin inventory, Nginx hash/config test, DNS/TLS observations, backup gaps and existing analytics ID recorded.
- [x] Historical Git dependencies replaced by checksummed tracked inventory; all 438 original preview files identical before release changes.
- [x] Explicit preview/staging/production configuration and isolated artifact roots; production contact defaults to Calendly and rejects prototype mode.
- [x] Production/staging metadata, canonical, sitemap, fragments, image assets and internal links validated; review/internal materials excluded.
- [x] Local manifest/integrity and environment tests; non-delivery/analytics-off defaults and secret-pattern scan.
- [x] Existing high-severity Sharp development dependency patched to 0.35.6 without image regeneration; npm audit reports zero remaining vulnerabilities. No production Node dependencies are deployed.
- [x] Exact photography and Money Club route proposals prepared without applying changes.
- [x] Separate acceptance register and deployment/rollback/authentication steps documented.

The final validation receipt records browser completion, exact commit and no-history reproducibility. Do not treat an unchecked host/device gate as passed because a local test succeeded.

## Gates requiring authorized infrastructure work

- [ ] Approve QA-only activation and confirm relevant host/DNS permissions.
- [ ] Refresh/check Cloudflare rules, TLS mode, cache policies and any analytics injection; avoid changes to apex/www or unrelated properties.
- [ ] Create separate QA directory/identity/ledger and unique reviewer credentials outside Git.
- [ ] Issue QA certificate, verify renewal and test complete candidate Nginx configuration.
- [ ] Prove anonymous/wrong-credential denial for HTML/assets/robots/sitemap and direct origin; authenticated noindex/no-store responses and blocked POSTs.
- [ ] Verify exact uploaded hashes and rehearse atomic activation/rollback, including first-release failure and wrong-target guards.
- [x] JG-BACKUP-01: complete encrypted production/B2 snapshot and independent extracted restoration verified. Existing three-file selective backup is superseded; refresh the complete backup before any future production activation.

## Browser, accessibility and performance gates before production

- [ ] Safari/WebKit and Firefox on actual protected staging, not merely Chromium emulation.
- [ ] Physical iOS Safari and Android Chrome: portrait/landscape, touch/swipe gallery, text enlargement, slow network, back/forward, orientation and reduced motion.
- [ ] Manual VoiceOver/NVDA: landmarks/headings, keyboard order, focus visibility, contact booking, investigation disclosures, gallery controls and screen-reader announcements. Review the legacy gallery's inherited zoom-lock behavior as an accessibility concern; 03A does not redesign its runtime.
- [ ] Representative throttled mobile tests: homepage, essay, Field Guide, contact and gallery; assess LCP ≤2.5s, CLS ≤0.1 and INP ≤200ms as release targets, not local measured claims. Record actual device/network/cache conditions. Bundle total (~30.5 MB, largely lazy gallery assets) is not initial page weight.
- [ ] Verify caching/compression/MIME over HTTPS at origin and Cloudflare; no accidental immutable caching of unhashed edited files.

## Production authorization gates

- [ ] Resolve every pending editorial decision in ACCEPTANCE-REGISTER.md.
- [ ] Accept Calendly-only and analytics-off initial release, or separately review/authorize alternatives.
- [ ] Confirm Search Console property and reconcile indexed URLs not in the observed root/sitemap.
- [ ] Approve first root migration, photography restoration, Money Club redirect and intentional internal-file exclusions; do not silently retire other routes.
- [ ] Re-run security advisory/secret scans, all tests and exact-SHA artifact integrity immediately before release; review changes since this receipt.
- [ ] Explicit authorization for merge, default-branch change if desired, production deployment and any edge/config actions. None is implied by 03A.

## Evidence and commands

`npm test`, `npm run test:release`, `npm run audit:release`, `python3 scripts/scan-release-secrets.py`, `npm run test:browser`, `npm run test:contact`, `npm run test:professional`, `npm run test:about`, `REVIEW_PHASE=03a ESSAY_BATCH=all npm run test:essays`, and `node scripts/verify-release-browser.mjs` (local servers 4174/4175 required).

Read-only scans cover defined patterns and current advisory data, not every possible secret/vulnerability. No live analytics, email, booking or form submissions occur during testing. External requests in release browser checks are intercepted. Host authentication and TLS remain separately verified activation gates.

Local review: [Calendly-only production contact desktop](../screenshots/phase-3a/production-contact-1440.png) · [mobile](../screenshots/phase-3a/production-contact-390.png). [Release browser receipt](evidence/release-browser.json) covers both 41-page artifacts; [essay receipt](../audit/essay-batch-all-03a.json) covers all 27 essays. Existing 02D, professional and About suites were rerun successfully; earlier screenshots remain historical rather than being overwritten with nondeterministic recaptures.


## Final local receipt

[03A validation](evidence/validation-03a.json) records implementation `1539889`: a Git-free export with no node_modules built all three environments, passed 24 preservation and four release tests, and reproduced the workspace's public files exactly. All existing browser suites and both 41-page release browser runs passed. Packaging is deterministic and rejects a tampered file or unexpected extra file. The production package is 29,558,555 bytes and contains 425 public files plus its private sibling manifest; its SHA-256 is `bd3b1c6670d5039480b4994794f26e232d19d9406378e389edf773b3ebe292d4`.

Local artifacts are ignored by Git: `out/production/candidate.tar.gz`, `out/production/candidate.tar.gz.sha256`, `out/production/site/`, and the analogous staging paths. Rebuild/package from the recorded implementation SHA to reproduce these exact packages. Later documentation-only commits do not change site bytes, but supplying a new SOURCE_COMMIT changes the package manifest and package hash.
