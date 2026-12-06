# JG-BACKUP-01 — deployment-integrated recovery

The owner's deployment-only decision supersedes recurring-backup proposals. Run a backup only during an explicitly authorized production update or an explicitly invoked manual backup. No cron, systemd timer, scheduled retention script, or post-deployment overwrite is permitted. Existing backups for other sites are outside this change.

## Implementation gate

Confirm bucket lifecycle and Object Lock before implementing the snapshot/upload workflow. The initial disaster-recovery gate passes only after a real encrypted upload, independent remote download, decryption, extraction and complete manifest verification. A successful credential preflight is not a backup receipt. Current evidence and unfinished work are in [VERIFICATION.md](VERIFICATION.md).

## Confirmed destination

Read-only authenticated discovery on 2026-12-06 identified the private bucket `jaredgoldberg-ca-backups` and S3 endpoint `https://s3.us-east-005.backblazeb2.com`. The existing application key is restricted to this bucket with no filename-prefix restriction. The fixed remote object is:

```text
jaredgoldberg-ca-production-latest.tar.gz.age
```

Never add a timestamp to the remote name. UTC run identifiers belong inside the encrypted manifest and in private local run directories. Do not delete or hide the previous object before uploading its replacement. Retain verified local copies even after a replacement upload succeeds.

The observed bucket-wide lifecycle rule has `daysFromHidingToDeleting: 1` and `daysFromUploadingToHiding: null`. A new version of the same name supersedes the previous version; hidden versions become eligible for expiration after one day. The latest version has no age-based expiration. Expiration is asynchronous, and Object Lock may delay it. This is not an immediate one-object purge. See [Backblaze lifecycle documentation](https://www.backblaze.com/docs/cloud-storage-lifecycle-rules). No lifecycle changes are authorized.

Object Lock was unreadable with this application key (`isClientAuthorizedToRead: false`, `value: null`). That does not mean disabled. Resolve this through independently recorded bucket settings or read-only inspection before backup implementation. Never add retention-management or governance-bypass privileges.

## Snapshot contract

Capture the entire active production document root, including hidden entries, `/money/`, every page/asset, directory metadata and symlinks. No source/build allowlist may trim the backup. Record numeric UID/GID, modes, timestamps, link targets, regular-file sizes and SHA-256 for every entry. Detect changes during capture with before/after inventories and abort if they differ. Identify the legacy production state by content/configuration digest; the origin has no release marker proving a deployed Git SHA.

Include only site-relevant configuration: active Nginx vhost, its enabled link, route/redirect rules, referenced non-secret includes, deployment configuration/ledger and release identity. Inventory shared dependencies separately instead of copying unrelated vhosts. Record ACLs/xattrs if present; preserve them or explicitly block completion if the implementation cannot restore them. Reject unexplained external document-root symlinks until their target content and recovery treatment are reviewed.

Inside the encrypted archive include:

- UTC capture timestamp and tool/source version.
- Production release/content identity and active-root mapping.
- Complete file inventory, SHA-256, ownership, modes, timestamps and symlink targets.
- Configuration inventory and dependency/recovery mapping.
- Zone-specific DNS records, Cloudflare rules/redirects, TLS and cache settings; mark public observations separately from authenticated configuration.
- Deployment procedure and standalone recovery instructions.

Exclude other sites, unrelated private material, B2/Cloudflare credentials, SSH keys, TLS private keys and the age recovery identity. Certificates, provider access and secrets use the separate procedures in [SECURITY.md](SECURITY.md). Detect unexpected secrets inside the actual document root; do not silently omit production files and call the result complete.

## Encryption and independent verification

Create a private local archive, validate its inventory, encrypt with age, then decrypt a local verification copy and compare the complete manifest before upload. Use protected directories (0700) and files (0600), never a public web root. Reserve sufficient disk for capture, encryption, download and isolated extraction before starting. No plaintext archive or manifest enters Git or B2.

Upload the verified ciphertext under the fixed name. Verify returned size and digest, download the exact uploaded version, compare ciphertext SHA-256, decrypt, and verify all extracted bytes, paths, metadata and links. The restoration verifier must work without source document-root access. A portable rehearsal may validate numeric ownership from archive metadata; a Linux privileged rehearsal must additionally demonstrate applying numeric ownership and modes. Distinguish those results in the receipt.

Keep the source archive and a verified local predecessor through deployment and rollback. An ambiguous/interrupted upload requires remote reconciliation; no receipt or activation is allowed merely because an upload request was sent. Remote retention is not a substitute for a local verified predecessor.

## Deployment contract

Under one production deployment lock: validate candidate, verify expected current identity, capture predecessor, encrypt/local-verify, upload/remote-restore-verify, durably record receipt, recheck current identity, activate candidate, validate activation, retain predecessor. Any failure before activation aborts activation. Failure afterward invokes rollback under the same lock using the verified predecessor. Never refresh the remote backup automatically after activation or during rollback.

The current origin uses a physical `public_html` directory. First migration to immutable release directories and a `current` symlink needs its own authorized Nginx/root migration; a backup command must never perform it implicitly. See [deployment](../release/DEPLOYMENT.md) and [rollback](../release/ROLLBACK.md).

## Existing tooling assessment

The Duchamped, Picarty and TSA integrations use protected root-owned Restic credentials; Duchamped also uses operation locking and recovery validation. Reuse those protection and verification practices. Do not reuse their schedules, credentials, scope lists or Restic repository layout: a multi-object repository does not satisfy this task's single encrypted replacement-object contract.
