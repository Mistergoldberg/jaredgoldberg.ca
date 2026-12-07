# Restore the production snapshot

Use a trusted workstation and a private, non-served directory. Obtain the separately held age recovery identity and Backblaze access from [SECURITY.md](SECURITY.md). The original production root is not required. Never restore directly over a serving directory during rehearsal.

1. Retrieve the private successful `backup-receipt.json`; record `upload.file_id`, `upload.sha256`, size, predecessor identity and manifest SHA-256. Download the exact recorded B2 version while it remains available, or reconcile the fixed latest object with its corresponding receipt. Stop if the version/receipt does not match. The native API uses header-based authentication; never put the key/token in a URL or shell argument.
2. Verify ciphertext size and SHA-256 against that receipt. Use the standalone download command below when credentials and the private receipt are available; it authenticates and verifies the exact version without acquiring a production lock or reading the source server.
3. Decrypt using the independent local identity, then verify/extract with `snapshot.py`. Use a new destination that does not exist. Keep plaintext private.

```sh
# Commands run from the checked-out tools; no production source access is needed.
python3 scripts/backup/restore.py --receipt '/private/path/backup-receipt.json' --destination '/private/path/new-recovery'

# For an already downloaded ciphertext verified against its receipt:
~/.config/jg-backup/tools/age -d -i ~/.config/jg-backup/recovery.agekey -o '/private/path/recovered.tar.gz' '/private/path/remote-downloaded.age'
python3 scripts/backup/snapshot.py verify '/private/path/recovered.tar.gz' --destination '/private/path/new-extraction'
```

The verifier first validates the entire archive: exact manifest/member set, safe paths, no duplicates or unsupported members, ownership/mode/time metadata, file SHA-256 and link targets. It rejects paths beneath symlinks. It then creates directories/files and finally links, restores modes/timestamps, and verifies extracted files. Absolute symlinks are preserved only when their target is also captured under `rootfs`; they are never followed during extraction. Synthetic parent directories are private scaffolding, not extra production files.

On a Linux recovery host, invoke the verifier as root with `--apply-ownership` to apply and validate numeric UID/GID. The initial macOS rehearsal validates ownership information in the archive and manifest but deliberately leaves extracted files owned by the local operator. Review UID/GID mappings before activation. The current production owners include 0:0 and 501:50; do not blindly replace them with www-data.

The extracted `rootfs/var/www/jaredgoldberg.ca/public_html` includes `/money/` and hidden entries. Site/shared configuration is under `rootfs/etc/`. Additional evidence/instructions are in `metadata/`; the archive also contains its standalone verifier in `recovery/snapshot.py`. Do not execute a verifier taken from an untrusted archive before validating the ciphertext against a trusted receipt; use the reviewed repository copy first.

Recreate the documented OS/Nginx dependencies, restore the reviewed configuration and reissue certificates through the authorized ACME process. The shared default-deny listener references another site's certificate: do not copy its private key from this snapshot (it is excluded); provide appropriate separately recovered or newly issued shared-listener material. The snapshot does not contain other enabled sites, so do not deploy its shared nginx.conf onto a multi-site host blindly. Validate a complete isolated Nginx configuration before any authorized activation.

Use the archived Cloudflare/DNS export to reconcile the zone. Reapplying DNS, TLS/cache policies, redirects or other rules requires separate authorization. No restoration tool changes Cloudflare or Nginx, reloads a service, schedules a job or activates a site.

Write and preserve the restoration receipt, original successful backup receipt and verified local predecessor. Actual recovery activation uses the approved deployment lock and [ROLLBACK.md](../release/ROLLBACK.md). Never overwrite the pre-deployment B2 object as part of rollback.
