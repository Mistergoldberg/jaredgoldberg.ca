# Rollback · JG-REDESIGN-04

Immediate rollback retains the previous deployed release in place. No backup service, fresh backup, remote receipt, Object Lock observation or Cloudflare export is required. Completed JG-BACKUP-01 recovery evidence and its existing snapshot remain available and untouched; see ../backup/STATUS.md.

## Protected QA

Use the same exclusive QA deployment lock. Verify expected current identity, predecessor manifest and all predecessor bytes. Refuse missing/changed predecessors, unknown paths or pointers outside QA release storage. Atomically replace `qa-current` with a temporary same-filesystem symlink to the verified predecessor's `site/`. Recheck trusted TLS, authentication, noindex/no-store and every file through the origin. Record successful restoration before releasing the lock. Preserve both releases and evidence; no Nginx reload is needed for a symlink switch.

The gate automatically attempts this restoration after activation or validation failure. If restoration or remote access fails, report rollback as unverified, not successful. Isolated tests must cover contention, source/artifact mismatch, failed post-switch validation and real filesystem pointer protection.

First QA deployment uses an explicitly identified protected maintenance artifact as predecessor. The host rehearsal must exercise candidate → maintenance → candidate; it does not claim a prior full website deployment. For infrastructure failure, use the tracked QA bootstrap configuration, run nginx -t and reload only on success. It serves no website content. Preserve production and other vhosts; DNS deletion, certificate deletion and unrelated changes are not part of rollback.

## Historical 03B production planning — superseded by the 04 implementation below

A future production adapter must retain the prior immutable release, verify identities under its production lock and use the same atomic/HTTP-verified restoration contract. For the initial physical-root transition, retain original `public_html` in place and the original root directive as fallback; do not delete or overwrite it. A rollback to that root must be explicitly reviewed with its configuration transition and nginx -t.

Photography and `/money/` routing changes remain independent units. Do not remove student-resource access, silently retire published URLs, alter analytics or purge Cloudflare globally. Existing B2 recovery material is historical disaster-recovery evidence, not a mandatory deployment dependency. No new backup is required before deployment or rollback.

## Evidence

Record the exact candidate/predecessor source and manifest identities, transaction IDs, protected-host checks and actual outcome in JG-REDESIGN-03B-HANDOFF.md. Local simulations are not a substitute for a real staging rollback rehearsal. Manual production recovery and physical-device tests must remain explicitly outstanding until performed.

## 04 authorized production workflow — supersedes the earlier future-only section

The production adapter implements the same gate, independently of QA. Initial fallback is the original physical `/var/www/jaredgoldberg.ca/public_html`, with its full hash inventory in private `shared/production-evidence/legacy-identity.json`; it is not moved, overwritten or copied. The baseline Nginx config is the already tracked original, validated against the running file before activation. Subsequent fallbacks are retained immutable production releases.

Run `production_host.py rollback --release legacy --expected <current-source:manifest>` for the initial root, or use a retained production release ID. Rollback uses the same exclusive lock, candidate/predecessor checks, atomic pointer/config transition, full nginx -t before reload, origin/public verification and durable private receipt. An activation that fails any critical verification automatically follows this path. Nothing deletes a release, original root or backup. Physical live rollback is not claimed unless a receipt records it; filesystem failure simulations are identified separately.
