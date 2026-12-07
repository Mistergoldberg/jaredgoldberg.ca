# JG-BACKUP-01 verification

**Backup and disaster recovery gate: PASS.** The initial real encrypted B2 upload and isolated local restoration succeeded on 2026-12-06. A separate recovery invocation then downloaded and restored the recorded version without any SSH or production-root access. This is not authorization for staging activation, production deployment, Nginx/DNS/Cloudflare changes or PR merge.

## Real verification

The complete source identity is `78f0fb7abc108c6c544d10ef56bf1ddc3d0e908cdeafcb487ccebf9c0934b985`. It covers source content and metadata plus captured configuration; it does not assert a deployed Git commit. The identity was unchanged before capture, after capture and after remote restoration.

The final initial snapshot from implementation `9595019` uploaded 863,675 bytes of age ciphertext. B2 size/SHA-1 and independent file-info passed; the exact uploaded version was downloaded, ciphertext SHA-256 matched, decryption/archive/manifest checks passed, and all 125 restored entries verified. It includes 69 document-root files (including hidden entries and `/money/`), 42 document-root directories, seven configuration files, the enabled Nginx symlink and six recovery/metadata files. Infrastructure version inventory and complete recovery instructions are inside the ciphertext. [Final sanitized receipt](evidence/verified-backup-2026-12-06.json). Both verified local predecessors are retained; the earlier 124-entry snapshot was refreshed only to finalize initial recovery metadata, with no intervening deployment.

Numeric ownership is verified against tar headers and manifest; the macOS extraction does not claim to apply Linux UID/GID. Restored bytes, file set, modes, nanosecond timestamps and symlink target are verified. The dedicated recovery identity is outside Git on the operator workstation and was used successfully without production-server access. An additional offline/password-manager escrow copy is recommended but not claimed.

The existing B2 key is confined to `jaredgoldberg-ca-backups`; no permissions or lifecycle policy changed. Authenticated metadata confirmed latest-only version expiration. The owner independently confirmed Object Lock disabled; the key cannot read that field. This evidence source is explicit and expires for deployment purposes after 24 hours. Restore-only access does not require a fresh observation.

Cloudflare was inspected through the owner's signed-in Chrome session with GET requests only. The private export contains three DNS records, 56 settings, five rulesets with details, zero page rules and zero Worker routes. TLS mode is strict. No settings were modified. The export and all student materials/manifests remain outside Git and are included only inside the encrypted backup.

## Acceptance matrix

| Condition | Result | Evidence |
|---|---|---|
| Complete backup creation | PASS | Real source snapshot including hidden entries and full configuration scope |
| Local encryption/validation | PASS | Real age encryption, decryption, manifest and extracted-file verification before upload |
| Encrypted upload | PASS | Real fixed-name B2 upload; returned size/SHA-1 and independent file-info verified |
| Remote download/restoration | PASS | Exact uploaded version downloaded, SHA-256/decryption/extraction/full manifest verified |
| Recovery without production root | PASS | Standalone restore command; no SSH/source reads |
| Independent key accessibility | PASS | Workstation-held 0600 identity used for remote restoration |
| Incorrect/unavailable credentials | PASS | Simulated unauthorized response, missing file and failed transport; no activation |
| Interrupted upload | PASS | Simulation aborts and retains locally verified predecessor; no success receipt |
| Archive corruption | PASS | Truncated archive rejected |
| Checksum mismatch | PASS | Tampered plaintext and downloaded ciphertext rejected |
| Ownership/symlink mismatch | PASS | Altered archive owner/link target rejected |
| Insufficient disk space | PASS | Simulated zero free space aborts before snapshot |
| Deployment lock contention | PASS | Local test plus real second SSH lock refused while first lock held |
| Backup failure prevents activation | PASS | Executable release-gate test refuses activation after interrupted backup |
| Post-activation rollback | PASS (isolated simulation) | Same gate retains predecessor and rolls back without another backup |
| Wrong candidate/source identity | PASS | Invalid candidate or unexpected predecessor aborts |

## Reproducible local checks

```sh
python3 -B tests/backup-preflight.test.py -v
python3 -B tests/backup-recovery.test.py -v
npm run build
npm test
```

The recovery suite requires verified `age` and sibling `age-keygen` binaries. It uses temporary fixture identities and an in-memory B2 transport; set `JG_TEST_AGE` if not installed in PATH or the private tools directory. It never reads the real B2 key or deploys a real site. The real backup/restore receipts separately establish actual B2 interoperability.

Current counts: 16 preflight tests, 20 recovery/deployment tests and 24 publication-preservation tests. No public UI/build behavior changed, so no browser presentation checks are implicated. The earlier 03A browser/device/staging gates remain separate.

Private run storage is `~/.local/state/jg-backup/`; configuration/identity are under `~/.config/jg-backup/`. Sanitized receipts are in `docs/backup/evidence/`. Earlier preflight HOLD evidence is historical, not the final gate. Never commit raw archives, configuration exports, manifests, application keys or student materials.

The proposed workflow now has an executable transaction-bound backup gate. A live activation adapter and the first physical-root migration remain future authorized production work; this task did not install a production deployment path. The [03B handoff](../release/JG-REDESIGN-03B-HANDOFF.md) carries the verified recovery baseline into protected-staging planning.
