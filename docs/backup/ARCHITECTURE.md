# JG-BACKUP-01 — deployment-integrated recovery

Backups run only during an explicitly authorized production update or an explicitly invoked manual command. This supersedes recurring-backup proposals. No cron, systemd backup timers, scheduled retention, or post-deployment overwrite is installed. Other sites' backups remain separate.

## Destination and lifecycle

Authenticated discovery confirmed private bucket `jaredgoldberg-ca-backups`, S3 endpoint `https://s3.us-east-005.backblazeb2.com`, and a single-bucket application key with no filename restriction. Native API/upload/download endpoints come from authenticated B2 responses. The one remote object name is:

```text
jaredgoldberg-ca-production-latest.tar.gz.age
```

UTC run identifiers occur only inside the ciphertext and private local directories. Uploading a new version supersedes the previous version without an explicit delete/hide call. The observed lifecycle rule is `daysFromHidingToDeleting: 1`, `daysFromUploadingToHiding: null`, prefix empty. Hidden versions expire asynchronously after eligibility; the latest version has no age-based expiration. [Backblaze lifecycle behavior](https://www.backblaze.com/docs/cloud-storage-lifecycle-rules). No policy change is made.

Object Lock is **disabled according to the owner's dashboard confirmation on 2026-12-06**. The key lacks `readBucketRetentions`, so API null remains unreadable, not proof of disabled state. The tool records that distinction and accepts the independent observation for at most 24 hours. Subsequent deployments require fresh dashboard confirmation or an independently authorized read-capable inspection key. No key permissions were broadened.

## Executable workflow

```sh
python3 scripts/backup/preflight.py inspect
python3 scripts/backup/backup.py identity
python3 scripts/backup/backup.py manual --expected-identity '<recorded-content-identity>'
```

`manual` is explicitly invoked; it does not activate a release. It takes a workstation lock and the production host's `/run/lock/jaredgoldberg-ca-deploy.lock`, checks expected identity, snapshots, encrypts, locally restores, uploads, downloads and restores again, checks unchanged source identity, then writes a durable PASS receipt. A failed step returns nonzero and retains private local copies. No background scheduler or cleanup service exists.

`release_gate.deploy()` is the permanent executable gate for the proposed production workflow. A trusted host adapter supplies candidate validation, the same lock, `backup_locked(..., transaction_id=...)`, identity/activation checks and rollback. The gate checks a durable receipt bound to this transaction and predecessor, revalidates the retained local archive/ciphertext, rechecks current identity, then permits activation. Post-activation failure triggers rollback under the same lock. It never performs a post-deployment backup or cleanup. Tests use an isolated adapter. A live activation adapter is intentionally absent: the existing physical-root migration still requires separate authorization and implementation.

## Exact capture scope

- Complete `/var/www/jaredgoldberg.ca/public_html`, including all hidden entries, `/money/`, pages and assets: observed 69 regular files, 42 directories including root.
- `/etc/nginx/sites-available/jaredgoldberg.ca` and its enabled symlink.
- Shared `nginx.conf`, `mime.types`, `conf.d/99-client-max-body-size.conf`, `conf.d/00-default-deny.conf`, non-secret Let's Encrypt TLS options and DH parameters.
- Zone-specific authenticated Cloudflare export: DNS records, settings, page rules, rulesets/details and Worker routes, with observation time and source.
- Deployment configuration/procedure, tool hashes, expected predecessor identity, complete recovery instructions and standalone verifier.

The shared default-deny configuration references another site's certificate. That private key/certificate material is excluded; recreate the shared default listener with separately recovered or newly issued certificates in an authorized host recovery. No unrelated website document root or vhost is captured.

The scope guard rejects unreviewed Nginx includes/global files/modules, a changed physical-root layout, external symlink targets, special files, hardlinks or source ACLs/xattrs. Currently no source ACLs/xattrs/hardlinks were found. Supporting new metadata/dependencies requires a reviewed scope extension, never silent omission. The current `.env.example` is included only when it matches the reviewed, empty/placeholder tracked template checksum; a modified template or other credential-like filename stops capture.

## Manifest, integrity and retention

`MANIFEST.json` inside the ciphertext records UTC capture time, source/content identity, platform, exact file/configuration inventory, SHA-256, sizes, numeric UID/GID, modes, nanosecond mtimes and symlink targets. Production has no deployed Git marker; its identity is a digest of the complete source metadata/content inventory, not a claim about a deployed commit. The source inventory must match before and after capture and again after remote restoration.

Age v1.4.0 encrypts on the operator workstation before any upload. A full local decrypt/extract/check must pass before the B2 replacement. B2 upload SHA-1/size and independent file-info checks precede download of the exact new version. Ciphertext SHA-256, decrypted archive SHA-256, manifest identity, every file and all recorded metadata/links must then match. Restoration is standalone and does not read the original production document root. The initial macOS rehearsal verifies numeric ownership metadata; it does not claim root-level ownership application. `--apply-ownership` is available for a privileged Linux recovery.

Private run directories under `~/.local/state/jg-backup/` retain the source archive, ciphertext, downloaded ciphertext, decrypted archive, extracted verification trees and receipts. All are inside 0700 storage outside Git. No automatic deletion exists. Keep at least one verified predecessor throughout deployment/rollback and never remove the only recovery copy. A failed or ambiguous upload cannot produce a successful receipt; reconcile its remote result before retrying. `upload-pending.json` records a confirmed upload awaiting restoration. The reviewed single-part size limit is 512 MiB; larger snapshots stop for a streaming/multipart design review.

Existing Duchamped/Picarty/TSA Restic integrations supplied proven protected-credential, locking and restore-verification practices. Their schedules, credentials and multi-object repository layout were not reused. See [security](SECURITY.md), [restore](RESTORE.md), [verification](VERIFICATION.md), and [deployment](../release/DEPLOYMENT.md).
