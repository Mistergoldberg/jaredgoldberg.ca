# Production baseline · JG-REDESIGN-03A

Audit date: 2026-12-06. Starting review commit `156aed8673aee8f79482c3b69c346a342a17483d`, branch `redesign/JG-REDESIGN-01`, draft PR #1. Read-only origin investigation and local release preparation only. No deployment, merge, DNS, Cloudflare, Nginx or analytics activation occurred.

## Git reconciliation

Authoritative `git ls-remote --symref origin` confirmed:

| Reference | SHA | Meaning |
|---|---|---|
| Remote HEAD / `refactor/year-windowed-archive` | `5c90b7bde6508d910c766405e9d16ae65ba22b90` | Older photography application default; not the current publication baseline |
| Local and remote `main` | `142a22fd79d062616999e8eb9904227522d371cd` | September publication/SEO baseline |
| Local and remote redesign at start | `156aed8673aee8f79482c3b69c346a342a17483d` | 02D review candidate |
| Other local worktree: `release/seo-integration-09-2026` | `9751ebe` | Historical SEO worktree; not changed |

The older default and main share ancestor `84e0e03`. Main adds the SEO integration, Money Club source, clarified property role and restored About portrait; the older default contains historical application branches. A wholesale merge from the default would reintroduce unrelated application history/content. Keep this PR based on main. After approval, main should own original sources, the checksummed inventories, `src/`, configuration and tooling; a release must build an exact approved main SHA. Generated `out/production/site/` is the deployable artifact, not repository root and not another generated-content branch. Change GitHub's default to main only in a separately authorized action. No ref or default was changed here.

## Verified origin and public edge

SSH used the existing `duchamped-prod` alias with strict host-key checking. Host: `ubuntu-4gb-ash-1`; established shared origin `5.161.223.134`. Static Nginx serves `/var/www/jaredgoldberg.ca/public_html`, currently a physical directory, not a release symlink. No CMS, backend or contact handler is involved in the .ca vhost. [Origin file inventory](evidence/origin-files.json) records all 63 non-hidden regular files; no private credential contents were read.

**All 62 origin files represented in main match main byte-for-byte.** The remaining file is the external/local ignored `/money/index.html` hub, which matches the existing local copy. There is no version marker or deployed Git checkout identifying a unique commit. Describe production as a checksum match to main's publication files, not as proof that a particular commit was deployed. [Comparison](evidence/origin-comparison.json).

No public-source drift from the redesign baseline was found. Differences in public HTTP response hashes can come from edge processing; origin hashes are the comparison authority. [Public route audit](evidence/public-baseline.json) confirms all 43 normal curl requests returned 200 and matched local source bytes (39 HTML pages plus robots, sitemap and two analytics scripts). The initial Python HTTP client received 403 for the same routes; that evidence is retained separately. Actual search-engine indexing requires Search Console access; a successful HTTP response or sitemap inclusion does not prove indexing.

The active site configuration SHA-256 is `176ba05a105b75aeadaa82011c982b7e0d43d946bf08ab1ea62dc6166cdad65b`, matching `deploy/nginx/jaredgoldberg.ca.conf`. Nginx configuration test passes with pre-existing shared-listener protocol warnings. `/photography/` remains 410; food/media/art retirements and historical essay redirects remain. [Configuration evidence](evidence/origin-configuration.txt).

DNS uses Cloudflare nameservers `braelyn.ns.cloudflare.com` and `peyton.ns.cloudflare.com`; apex A/AAAA resolve to Cloudflare edge addresses, not the origin. Public HTTPS works. HTTPS www → apex returns one 301 and preserves a test query. `qa.jaredgoldberg.ca` returns NXDOMAIN. The origin's Let's Encrypt certificate covers apex + www, valid 2026-10-24 through 2027-01-22; it does **not** cover QA. Certbot's renewal timer is enabled. These public/certificate observations do not establish Cloudflare's configured SSL mode, rule IDs, Access policy, cache overrides or account permissions. No Cloudflare account API access was used; dashboard/API review remains required.

## Deployment and recovery evidence

The September operation record describes selective per-file uploads/checksums and a backup under `/var/backups/jaredgoldberg.ca/20260929T210228Z-17fefbb/`. That directory is **absent now**. A narrower existing backup was found at `/var/www/jaredgoldberg.ca/backups/20260929T013008Z-91fbd8b/`, containing `index.html` (17,906 bytes), `about/index.html` (14,485 bytes), `assets/css/components.css` (16,767 bytes) and `MANIFEST.sha256` (252 bytes). A full-depth read-only listing confirmed these three backed-up content files. It is not a complete rollback snapshot. No automated .ca deployment workflow or full verified backup mechanism was established by the audit. Require a new complete snapshot, config copy and restore rehearsal before any production change. See [deployment](DEPLOYMENT.md) and [rollback](ROLLBACK.md).

The old origin also serves README, Search Console setup instructions and a deploy configuration under its document root. These are not public-site assets and are excluded from the proposed artifact. Their omission is an explicit security cleanup proposal, not an unreported content migration. `/money/` contains student-resource links and uses an external canonical. Jared explicitly requested planning a redirect to the Money Club site; `https://the-money-club.org/money/` was verified 200 (slashless redirects there). No student links were copied into Git or the candidate. The exact route proposal drops queries and remains unapplied.
