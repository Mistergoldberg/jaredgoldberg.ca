# JG-BACKUP-01 verification

**Disaster recovery gate: HOLD.** Work started from `f3e4435` on `redesign/JG-REDESIGN-01`; draft PR #1 remains open. No production/staging activation, Nginx/DNS/Cloudflare change, schedule, lifecycle change or PR merge is authorized.

## Evidence obtained

- Read-only origin check counts 69 regular files (1,623,910 bytes), 42 directories including the root, no symlinks/special files or xattrs, and numeric owner pairs 0:0 and 501:50. Modes are 0644/0755. `/money/` exists; the enabled Nginx vhost is a symlink. This full traversal includes hidden entries, unlike the earlier 63-file non-hidden inventory. The historical 03A three-file snapshot remains insufficient; no complete replacement is yet verified.
- Reviewed existing Duchamped backup implementation and located protected Restic configurations for Duchamped, Picarty and TSA. Those unrelated systems were not changed.
- Owner entered the existing B2 key through hidden local prompts. Protected configuration is outside Git. Authenticated B2 discovery confirms one private bucket, `jaredgoldberg-ca-backups`, endpoint `https://s3.us-east-005.backblazeb2.com`, and the bucket-wide latest-only lifecycle rule.
- The application key lacks `readBucketRetentions`. Object Lock metadata is explicitly unreadable, not disabled. No permissions were changed. Bucket-setting confirmation is pending.
- No authenticated Cloudflare configuration source has been identified. Public DNS and 03A observations cannot establish configured rules, TLS mode or cache policies.
- The read-only preflight suite covers credential absence, simulated HTTP 401, bucket scope, each required capability, endpoint mismatch/exfiltration, redirects, lifecycle overlap/current-version expiration, unknown Object Lock, private-file permissions, symlinks and Git-contained storage.

## Required acceptance matrix

| Condition | Result | Evidence / remaining action |
|---|---|---|
| Credential storage | PASS | Owner-enrolled 0600 file in 0700 directory outside Git; no secrets printed |
| Application key authentication and bucket scope | PASS | Real B2 authorization, one dedicated bucket |
| Lifecycle behavior | PASS | Authenticated matching rule: hidden deletion 1 day, current expiration null |
| Object Lock | HOLD | Read capability absent; independently confirm bucket settings |
| Complete production snapshot | NOT RUN | Policy prerequisite remains open |
| Local archive encryption and verification | NOT RUN | No archive created |
| Encrypted B2 upload | NOT RUN | No remote mutation performed |
| Remote download and restoration | NOT RUN | No verified recovery copy |
| Independent encryption-key access | NOT RUN | Recovery identity not yet generated/escrowed |
| Incorrect/unavailable credentials | PASS (local simulation) | Missing-file and simulated unauthorized-response tests; real key separately authenticated |
| Interrupted upload | NOT RUN | Required after upload implementation |
| Archive corruption | NOT RUN | Required after archive implementation |
| Checksum mismatch | NOT RUN | Required after verifier implementation |
| Insufficient disk space | NOT RUN | Required after snapshot implementation |
| Deployment lock contention | NOT RUN | Required after deployment integration |
| Backup failure prevents activation | NOT RUN | Required in isolated release harness; no live deployment |

Run available tests with `python3 -B tests/backup-preflight.test.py -v`. They do not substitute for the requested end-to-end failure matrix or a real remote restoration.

## Next gated work

Confirm Object Lock; obtain zone-specific Cloudflare evidence; implement and test snapshot, encryption, upload and isolated restoration; generate/verify an independent age identity; execute the authorized initial manual backup; connect the verified backup receipt to the proposed deployment workflow under one lock; run all requested failure simulations. Only then assess PASS and prepare the JG-REDESIGN-03B handoff. Production deployment and protected staging activation remain separately unauthorized.
