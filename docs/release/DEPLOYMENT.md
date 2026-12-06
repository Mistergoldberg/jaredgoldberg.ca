# Deployment preparation — no remote apply authorized

03A produces local artifacts and a reviewable procedure. It does not install a CI workflow, deploy script, default-branch change or live endpoint. No repository-root upload is appropriate: it would expose documents/configuration and bypass build safeguards.

## Exact source and local package

After the candidate is committed/pushed, record full source SHA, branch and unchanged main SHA. For protected QA the approved redesign SHA is eligible; production should eventually use an approved merged main SHA. Verify remote refs immediately before activation. Export that exact tree to a fresh directory; no .git/history or environment files are needed inside it.

```sh
# Local preparation only. Use an actual recorded 40-character approved source SHA.
release_sha='<approved-full-sha>'
release_export='/private/tmp/jg-approved-release-export'
mkdir "$release_export"
git archive "$release_sha" | tar -x -C "$release_export"
cd "$release_export"
SOURCE_COMMIT="$release_sha" npm run build
npm test
SOURCE_COMMIT="$release_sha" npm run build:staging
SOURCE_COMMIT="$release_sha" npm run build:production
npm run test:release
npm run audit:release
python3 scripts/scan-release-secrets.py
python3 scripts/package-release.py staging
python3 scripts/package-release.py production
```

Build/test uses no dependencies; browser suites need `npm ci` and installed browsers. Packages contain `site/` and its private sibling manifest. gzip/tar timestamps, ownership and modes are deterministic. The full SHA must match the actual export; a manifest supplied by an untrusted party is not authorization. Independently verify package and file hashes before activation.

## Protected QA activation — execute only after explicit authorization

Follow STAGING-PLAN.md first. Resolve identity, authentication/TLS and vhost checks before exposing content. Acquire a QA-only deployment lock (e.g. `flock` on `shared/qa-deploy.lock`) across upload, switch, verification and rollback. Refuse an existing release ID; use a new immutable directory such as `/var/www/jaredgoldberg.ca/qa-releases/<UTC>-<sha12>/`. Upload the package into a private staging directory, extract it there, verify the entire file set and manifest hashes, then move the validated release into qa-releases. Reject symlinks/traversal and never overwrite a prior release. Seal files 444/directories 555 with appropriate ownership after verification.

Set `qa-current` to the release's **site** subdirectory, keeping the manifest outside the web root. Record the previous target and its verified hash. On the server, under the lock:

```sh
# Illustrative authorized-server commands; values must come from the verified ledger.
qa_base='/var/www/jaredgoldberg.ca'
qa_release='<verified-release-id>'
test -d "$qa_base/qa-releases/$qa_release/site"
ln -s "$qa_base/qa-releases/$qa_release/site" "$qa_base/qa-next"
mv -T "$qa_base/qa-next" "$qa_base/qa-current"
```

Refuse stale qa-next and unexpected/current targets rather than overwriting blindly. Both links must be on the same filesystem. On a first activation there is no accepted predecessor: use a verified protected maintenance artifact, or withdraw the link if checks fail. Do not invent a previous working release.

Run unauthenticated/authenticated HTTP gates and browser checks described in STAGING-PLAN.md, including the full 41-page artifact, loaded gallery media, no external analytics, no form submission, and forbidden/private paths. Record source SHA, config SHA, manifest SHA, prior/current target, test receipts and timestamp in `shared/qa-evidence`, outside the web root. Mark success only after all post-switch checks pass. On failure, rollback under the same lock; if SSH fails, do not claim rollback completed.

## Production preparation — separate future change

Production currently uses a physical `public_html` directory, so it cannot safely be treated as an existing symlink deployment. Before a first cutover:

1. Resolve all acceptance/release gates and obtain explicit deployment authorization. Refresh the origin checksum inventory and Cloudflare rules; stop on drift. Create and verify a complete document-root/config backup and an off-host copy. Rehearse restoration separately.
2. Prepare `/var/www/jaredgoldberg.ca/releases/<id>/site` and a `current` link using the same immutable/hash-verified process. Point `current` initially at the captured legacy artifact. Review a separate one-line Nginx root change from public_html to current; test before reload. This migration is not included in the photography patch and must not occur implicitly.
3. Apply only independently approved route changes from the proposed patch: two photography locations and the three Money Club redirect variants. Preserve all other 410 paths, old essay mappings, HTTPS/www behavior, ACME root and TLS configuration. Retain the original public_html and old config for rollback.
4. Activate the approved production `site/` with an atomic current switch. No production noindex header, QA auth rule or QA CSP should leak into the public vhost. Analytics remains disabled unless a separate integration is accepted. Verify response/body/canonical/robots/sitemap behavior at the origin and Cloudflare edge.
5. Test all 27 essay URLs, legacy projects, metadata and fragments, `/photography/`, Money Club redirects, contact booking destination and exclusion of internal files. Verify indexability and actual Cloudflare cache behavior; purge only approved affected public URLs if needed, never an unreviewed zone-wide change. Keep the previous release until the agreed observation/rollback window ends.

## Photography restoration specifically

Current rules: exact `/photography` 410 and prefix `/photography/` 410. The proposed patch changes only those rules to trailing-slash redirect and static try_files. It does not restore `/media`, `/food`, `/art.html` or `/essays/art.html`. The gallery's original runtime and 240 curated derivatives stay independent; no application rewrite or recompression is involved. Validate 200 HTML, every manifest asset, MIME/cache behavior, desktop keyboard and mobile orientation/swipe, visible navigation, image proportions, reduced motion and absence of analytics. Check Cloudflare for matching retirement/cache rules; Nginx restoration alone is insufficient if an edge rule still returns 410. Rollback both route lines to the recorded vhost and validate 410 again, without touching other retired paths.
