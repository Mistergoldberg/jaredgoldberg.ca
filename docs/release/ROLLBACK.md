# Rollback plan

No production rollback or deployment was executed. JG-BACKUP-01 now provides a complete encrypted production snapshot, off-host B2 copy and independent restore verification. The older September three-file snapshot is historical and insufficient. Every future production release must refresh the verified pre-deployment backup under the shared lock.

## Baseline capture after authorization

Under a deployment lock, record current root type/target, complete file hashes, ownership/modes, active vhost/include hashes, public TLS metadata, redirect/robots behavior and relevant Cloudflare rule IDs/settings. Capture the complete current document root and site-specific Nginx config to a timestamped private backup. Do not copy TLS private keys, passwords or unrelated vhosts into Git or public artifacts. Keep any necessary secret backup inside the established restricted backup system. Verify archive integrity and an extracted file-by-file checksum comparison; keep a protected off-host copy and document retention. A backup is not verified merely because a command exits zero.

## QA rollback

Use the same lock as deployment. Verify the current target still equals the failed candidate and the recorded predecessor is under qa-releases with a matching manifest. Refuse path traversal, symlinks to production, unknown targets or changed predecessor files. Create qa-next pointing at the predecessor's site, then atomically rename it over qa-current. Re-run authentication, TLS, noindex/no-store, all manifest/route checks and a browser smoke test. Record the failed candidate and rollback outcome without deleting either release. No Nginx reload is needed for a symlink-only switch.

On first deployment without a verified predecessor, withdraw qa-current or select the pre-verified protected maintenance artifact. If infrastructure activation itself fails, restore the backed-up QA-only vhost (or remove the newly created QA-only enabled link), run nginx -t, then reload only if the full configuration passes. Remove only the newly added QA DNS record after explicit approval; preserve apex/www and other QA hosts. Do not delete the certificate or shared ACME material during incident recovery.

## Production rollback

For ordinary release rollback after the separately approved root migration, verify current equals expected candidate and predecessor matches its manifest; atomically switch current back under the production lock. Recheck homepage, 27 essays, projects, metadata/canonicals, robots, contact, gallery and existing redirects at both origin and edge. Restore only reviewed relevant Cloudflare settings/cache state, with explicit authorization.

For the initial root migration or photography restoration failure, restore the exact recorded Nginx file/root directive and test the full configuration before reload. The original public_html remains intact as fallback; do not replace it with an unverified partial backup. Revert the two photography locations to their original 410 forms if that change is the failing unit. The Money Club redirect is independently reversible by removing only its three added exact-match locations; retain the original money file until the approved migration/retention decision is complete.

Do not automate irreversible cleanup. If remote access is lost, report rollback as unverified and use the existing host recovery channel; never claim an atomic local plan guarantees remote recovery. Keep ledger, HTTP/browser evidence and both artifacts until the observation window is explicitly closed.

## Rehearsal acceptance

Before activation, demonstrate candidate → predecessor → candidate on isolated QA storage and verify exact hashes after each switch; test wrong expected-current, missing manifest, checksum failure and failed post-switch verification. Complete a full production-backup extraction rehearsal in a non-served directory. Local packaging/integrity tests in 03A do not substitute for these host-specific exercises. Record operator, full source hashes and results in the private ledger.

## JG-BACKUP-01 recovery requirement

The pre-deployment B2 snapshot must be remotely restored and verified before any production activation. Follow [backup architecture](../backup/ARCHITECTURE.md) and [restore procedure](../backup/RESTORE.md); the current disaster-recovery gate is [PASS](../backup/VERIFICATION.md).

Retain a verified local predecessor, its configuration and the successful backup receipt under the same production deployment lock used by activation. Rollback must not create a post-deployment backup, replace the remote pre-deployment object, or delete a verified recovery copy. Use the local predecessor for fast rollback; use the verified B2 archive for disaster recovery when local storage is unavailable. Reverify bytes, identity and configuration after rollback. Never claim success from a link switch alone.

The first production migration still requires explicit authorization because `public_html` is a physical directory. Preserve it and the old Nginx configuration until the migration and observation window are accepted. The JG-BACKUP-01 initial backup authorization does not authorize this migration or any activation.
