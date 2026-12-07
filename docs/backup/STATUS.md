# Backup policy history

JG-BACKUP-01 completed successfully. Its implementation, verified encrypted Backblaze snapshot, independent restoration evidence, credentials and recovery materials remain intact. See VERIFICATION.md and evidence/verified-backup-2026-12-06.json.

On 2026-12-07, JG-REDESIGN-03B superseded mandatory future backups. The static Git tree, tracked assets and reproducible release artifacts become authoritative. Deployment no longer requires Backblaze availability/credentials, Object Lock observations, Cloudflare disaster-recovery exports or backup receipts. No new backup is to be created before staging or production; no schedule is introduced. The existing bucket, credentials and snapshot must not be deleted or altered by this work.

The prior gate is preserved byte-for-byte as `scripts/backup/historical_release_gate.py`; historical fixture tests exercise it. Other backup implementation and evidence remain historical recovery tools, not steps in the current deployment path. The current `release_gate.py` verifies source/artifact identities, locks activation, retains the predecessor in place and rolls back on failed verification. It neither imports backup code nor invokes remote backup operations.

Current operational instructions: [deployment](../release/DEPLOYMENT.md), [rollback](../release/ROLLBACK.md). Earlier mandatory-backup language in dated backup records describes the policy at completion, not a continuing prerequisite. This policy change does not characterize completed backup work as failed or incomplete.
