# Deployment architecture · JG-REDESIGN-03B

Owner decision, 2026-12-07: the legacy installation may eventually be sunset. Git, tracked assets and reproducible static artifacts become authoritative. Protected QA activation is authorized; production deployment, routing, analytics activation and merge are not.

## Current integrity gate

`scripts/backup/release_gate.py::deploy` now requires an exact candidate identity, verified existing predecessor, exclusive deployment lock, repeat verification under that lock, atomic activation, post-activation HTTP verification and retained predecessor verification. A durable success record is written before releasing the lock. Failed activation/verification triggers rollback and verifies the restored identity under the same lock. Lock contention, unexpected current identity, changed candidates and invalid predecessors fail closed.

No backup receipt is accepted or required. There is no B2 call, availability/credential dependency, Object Lock prerequisite or mandatory Cloudflare disaster-recovery export. No new backup or scheduled backup is part of staging or production deployment. [JG-BACKUP-01 remains completed successfully](../backup/STATUS.md); its original gate is preserved separately as historical_release_gate.py, with its original fixture tests. Existing snapshot, bucket, credentials and recovery materials are untouched.

## Exact source and package

Commit and push the reviewed branch. Record the full SHA and verify the remote ref. Export that exact tree into a new directory with `git archive <sha>`, then run the following there with `SOURCE_COMMIT` set to that same full SHA:

```sh
npm run build
npm test
npm run build:staging
npm run build:production
npm run test:release
npm run audit:release
python3 scripts/scan-release-secrets.py
python3 scripts/package-release.py staging
```

Node builds need neither Git history nor installed dependencies. Browser checks require the pinned development tools. Package timestamps/ownership are deterministic. Compare a second clean build and verify package SHA-256 independently. `site/` is the only served tree; its sibling artifact manifest, source, tests and internal documentation must remain private. A manifest's SHA claim alone is not authorization: the operator must establish its exact Git-export provenance.

## QA-only host adapter

`scripts/release/qa_host.py` confines operations to `/var/www/jaredgoldberg.ca/qa-releases`, `qa-current` and `shared/qa-*`. There is no production activation command. Install verifies package digest, full source SHA, complete file set and per-file hashes; rejects archive traversal, symlinks, duplicate/extra files and existing release IDs; seals files 444/directories 555. Release IDs combine source SHA and package digest. Root ownership prevents the serving user from changing sealed files.

Activation holds `shared/qa-deploy.lock`, verifies current and retained predecessor, atomically replaces `qa-current` with a same-filesystem symlink to the new `site/`, then checks every served file through trusted TLS at the direct origin with the QA hostname. It verifies noindex/no-store and anonymous/wrong-credential denial. Credentials arrive through encrypted SSH stdin, never password arguments or public logs. Success records live in private `shared/qa-evidence`. The prior release remains in place; no copy or backup is created.

For the first activation, bootstrap creates a small protected maintenance release from scratch as the explicit predecessor. It is not a copy of production or a claim that an earlier staging site existed. Rehearse candidate → maintenance → candidate using the same gate; preserve both artifacts and all evidence.

## Infrastructure sequence

Follow STAGING-PLAN.md. Install the QA-only HTTP bootstrap (ACME challenges only, other paths 503; QA TLS handshake rejected), then QA DNS-only A, QA certificate, origin Basic Authentication and the reviewed HTTPS vhost. Test the full Nginx configuration before reload. No unauthenticated website may be exposed. Compare production document-root and unrelated Nginx hashes before/after; this inventory contains hashes, not backup contents.

## Future production transition — separate authorization

The existing physical `public_html` is retained in place. A later approved migration must verify its identity, preserve it as the initial local fallback, and separately review the root directive transition to immutable release storage. Do not run a new backup first. A production adapter must implement the same gate and durable lock/ledger contract; the QA adapter is not that adapter.

Preserve all existing essay URLs, metadata and SEO signals. Verify replacement student resources before activating the separately approved `/money/` redirect plan. Photography restoration requires its own production routing authorization. Preserve current production analytics until a separate accepted integration/change. No root deletion, global cache purge, unrelated vhost edit or automatic cleanup is authorized.
