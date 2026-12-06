# JG-REDESIGN-03B protected-staging handoff

JG-BACKUP-01 resolves the 03A incomplete-production-backup gate. A complete encrypted production snapshot is stored in the dedicated B2 bucket under `jaredgoldberg-ca-production-latest.tar.gz.age`, with a verified local predecessor and successful independent remote restoration. See [verification](../backup/VERIFICATION.md) and the final sanitized evidence under `docs/backup/evidence/`.

The work continues on `redesign/JG-REDESIGN-01`; retain draft PR #1. No merge, production deployment, staging activation, DNS/Cloudflare/Nginx changes or backup schedule occurred. The earlier three-file backup is historical evidence, not the recovery authority.

Before the separately authorized 03B activation:

1. Obtain explicit protected-staging activation authorization. Follow STAGING-PLAN.md for the QA-only directory/identity, authentication, DNS/certificate/vhost and shared-host protections.
2. Revalidate the chosen exact-SHA staging artifact and its complete manifest. Keep the original production document root/configuration unchanged.
3. Use a QA-specific lock and immutable release directories. Prove anonymous and wrong-credential denial for every route/asset and origin access, authenticated noindex/no-store responses, and blocked POSTs.
4. Rehearse QA candidate → predecessor → candidate and failed validation rollback on isolated QA storage. Keep the production verified recovery copy available; do not replace its B2 object with a staging or post-deployment snapshot.
5. Run the remaining actual protected-host, cross-browser, physical-device, assistive-technology and performance gates. Backup PASS does not accept pending editorial decisions or substitute for those checks.

For any later production release, wire the reviewed host adapter through `scripts/backup/release_gate.py::deploy` and `backup_locked` under the same production lock. Reconfirm expected source identity, refresh Object Lock and authenticated Cloudflare observations within 24 hours, create/verify the pre-deployment backup and receipt, then activate only after all checks pass. The physical `public_html` → immutable-root/Nginx migration still needs separate authorization; no live activation adapter was introduced here.

Recovery materials and age identity remain on the operator workstation outside Git. Preserve the protected receipt and local predecessor. See [RESTORE.md](../backup/RESTORE.md) for source-independent recovery and [SECURITY.md](../backup/SECURITY.md) for provider/certificate/credential dependencies.
