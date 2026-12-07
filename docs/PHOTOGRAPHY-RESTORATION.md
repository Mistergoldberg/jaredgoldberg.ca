# Photography restoration plan · production HOLD

Read-only public check on 2026-12-05 returned HTTP **410** for `https://jaredgoldberg.ca/photography/`. No production settings were changed.

The recorded `deploy/nginx/jaredgoldberg.ca.conf` explicitly contains:

```nginx
location = /photography { return 410; }
location ^~ /photography/ { return 410; }
```

The prefix location blocks both the page and every image below it. Uploading HTML alone will not restore the gallery.

## Local preparation completed

- Tracked runtime HTML and all 240 required optimized derivatives, with checksums.
- Reused original gallery JavaScript recovered from `669dbfb`; main/nav supporting scripts remain unchanged.
- Shared Projects / About / Writing / Contact menu plus a persistent home link.
- Existing portrait/landscape source sets and transitions retained; JPEG fallbacks use the largest existing WebP in the generated preview.
- All 17 slides loaded at desktop and portrait mobile widths without gallery resource failures. Physical-device gesture/performance testing still belongs in release preparation.

## Future authorized release sequence

1. Confirm the deployed Nginx configuration against the recorded file; identify its current revision, Cloudflare rules, cache state and origin document root. Back up exact files and configuration. Record checksums and the prior 410 response.
2. Prepare a **production** artifact with approved content, complete gallery assets, canonical metadata, appropriate indexing, sitemap inclusion and the intended analytics configuration. The current preview artifact is noindex and must not be uploaded.
3. Review the smallest routing change: remove the blocking `/photography/` prefix and replace the exact `/photography` 410 with a 301 to `/photography/`. Let the existing static `try_files` rules serve the gallery. Decide separately whether `/photography/index.html` should canonicalize; do not silently add redirects.
4. Test on staging: page and every AVIF/WebP URL return 200 with correct MIME types; missing files return 404; navigation and all slides work; existing unrelated 410 and legacy essay redirects remain intact. Check desktop, physical mobile, reduced motion, keyboard, and image-loading performance.
5. Obtain explicit deployment authorization for the reviewed artifact **and** routing change. Validate Nginx configuration before any reload. No such action has been taken here.
6. Verify origin first, then edge; purge only affected cached 410 entries if needed. Check the apex, trailing slash, intended canonical URL, direct assets, robots, sitemap and analytics.
7. Rollback: restore the exact prior Nginx configuration and artifact, validate/reload through the authorized procedure, and verify the original 410 behavior and unaffected site routes. Record deployment and rollback evidence.

This document is a plan, not an approved release or an executable deployment script.
