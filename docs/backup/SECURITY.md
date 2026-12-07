# Credentials and recovery dependencies

Use the existing dedicated B2 application key. Never paste a key into chat, a shell command, environment assignment, log, screenshot, PR or document. Shell tracing and HTTP debug logging must remain off. Authentication values stay in process memory and request headers; errors suppress raw responses.

## Local credential setup

Run from a private interactive terminal:

```sh
python3 scripts/backup/preflight.py configure
python3 scripts/backup/preflight.py inspect
```

`configure` accepts the key ID and application key through non-echoing prompts. It authenticates with B2 and derives the exact restricted bucket name and S3 endpoint. It creates `~/.config/jg-backup/credentials.json` with mode 0600 in a 0700 directory outside Git. It refuses replacement of an existing file, Git-contained paths and symlink paths. Do not run this through a recorded terminal or screen share. The script cannot protect a compromised workstation or a terminal recorder.

`inspect` makes only authorization and bucket-metadata calls. It verifies the dedicated bucket, object-prefix scope, private access, lifecycle rules and Object Lock visibility. Endpoints must be HTTPS Backblaze hosts; redirects and environment HTTP proxies are disabled. Timestamped private preflight receipts sit beside the credentials and contain no key or session token. Snapshot, encrypted upload and restoration commands are documented in ARCHITECTURE.md and RESTORE.md; none activates a site.

The saved key authenticates and is bucket-scoped. Its existing capabilities include permissions beyond this workflow, including bucket writes and file deletion; the implementation must never invoke them. The task does not authorize automatic key replacement or permission changes.

| Capability | Demonstrated use |
|---|---|
| `listBuckets` | Read the one restricted bucket's configuration |
| `readBucketRetentions` | Read Object Lock enabled/default-retention settings; currently absent |
| `readFiles` | Download uploaded ciphertext for restoration verification |
| `writeFiles` | Upload the encrypted replacement object |

The owner confirmed Object Lock disabled in the dashboard on 2026-12-06. If API inspection is unavailable, renew that independent observation immediately before a later deployment with `python3 scripts/backup/preflight.py confirm-object-lock-disabled` after checking the dashboard. The observation expires after 24 hours. Do not treat null as disabled. Adding a read-only inspection capability would need a demonstrated need; no write-retention, delete, key-management or bypass capability is needed. [Backblaze documents the visibility restriction](https://www.backblaze.com/apidocs/b2-list-buckets).

## Encryption identity

Generate a dedicated age recovery identity on the operator's trusted workstation, outside Git and outside the production server. Keep it 0600 in the private credential directory, and retain an additional protected recovery copy in an owner-controlled password manager or offline encrypted storage when available. Only the public recipient is needed to encrypt. Never put the private identity in its own backup archive or upload it to B2. Prove access to the independent identity by decrypting a remotely downloaded snapshot, not by recording a checkbox alone.

The official age v1.4.0 macOS arm64 distribution was downloaded to temporary local tooling and matched its published SHA-256 `4df1e454ac5385da12332df159e74c1c834cd59aac80dc084d0dcac3a9ce4876`. Verified binaries are installed in the private credential directory under `tools/`. A dedicated post-quantum age identity was generated locally at `~/.config/jg-backup/recovery.agekey`; successful remote decryption proves it is accessible independently of the production server. No private identity was sent to production or B2. A second password-manager/offline escrow copy is recommended and is not claimed to exist. [Official release](https://github.com/FiloSottile/age/releases/tag/v1.4.0).

## Infrastructure recovery outside the archive

- SSH/hosting access: owner-controlled host account and key recovery; never archive other sites' access materials.
- TLS: reissue apex/www certificates through the existing ACME process after authorized DNS/origin recovery; restore reviewed non-secret TLS settings, then test issuance/renewal. Do not package `/etc/letsencrypt` wholesale or copy private certificate keys.
- Cloudflare: separately recover the account and read-only/export credentials. Archive only this zone's configuration, never its API token. Reapply settings only through a separately authorized recovery action.
- Backup credentials: retain/reissue a bucket-scoped key through the owner's Backblaze account. The age identity remains a separate dependency; B2 access alone cannot decrypt ciphertext.
- Permissions: restore numeric ownership from the manifest on Linux, review account mappings, apply modes/ACLs/xattrs and verify symlinks before serving. Do not indiscriminately map all files to the operator's workstation UID.

All student materials, inventories, raw receipts and decrypted recovery trees remain private. Commit only reusable source and deliberately sanitized evidence. File exclusions in Git are defense in depth, not permission to put private data in the checkout.

## Cloudflare observation freshness

The initial export was read from the owner's existing Chrome session using GET requests only, then saved as `~/.config/jg-backup/cloudflare.json` (0600). It contains this zone's DNS, settings, page rules, rulesets/details and Worker routes, with an observation timestamp. It contains no session cookies or API tokens. A backup requires a complete export less than 24 hours old; before future releases refresh it through authenticated read-only access. If access is unavailable, the deployment gate stops. The browser export is operator-assisted; no unattended account session or scheduled token refresh was installed.

Restore-only access needs a bucket-scoped `readFiles` key. `restore.py` does not require current lifecycle inspection, write permission or access to the production server; this prevents a stale dashboard observation from blocking disaster recovery. It verifies the exact version and ciphertext against the protected successful receipt.

To refresh through an authenticated browser, execute the reviewed `scripts/backup/cloudflare-export.js` in the Cloudflare dashboard tab. Wait for `window.__jgBackupExport.state` to become `complete`, then save `JSON.stringify(window.__jgBackupExport.data)` directly to the private `cloudflare.json` file through trusted local browser automation with umask 077. Do not print the export into a shared conversation or screenshot. Check every endpoint succeeded and pagination is complete; `backup.py` enforces these checks and the 24-hour observation limit. The script is fixed to jaredgoldberg.ca and makes GET requests only. Browser authentication remains manual when required.
