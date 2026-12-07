# Analytics preparation

The deployed public `assets/js/wiki.js` matches the original source and identifies **G-ZRH4L4ENS0**. The original homepage loads `analytics-placeholders.js`, which uses the same ID. These are the site's existing GA4 initializers, not an identifier borrowed from another property. The source initializes gtag, sends config, dynamically loads the Google tag and shares `window.__siteAnalyticsInitialized` to avoid duplicate setup. Legacy interaction helpers include section/scroll events. The newer editorial pages currently have no analytics loader.

This verifies the deployed measurement ID, **not** account ownership, property permissions, Enhanced Measurement settings, consent configuration or approval to change tracking. No analytics admin session was available. Cloudflare-side beacon/Zaraz injection and cache rules also require account inspection. Public HTML sampling alone cannot exclude every edge rule.

## 03A configuration

All three builds explicitly disable analytics. Legacy ensureAnalytics functions retain their early return, and no new loader is added. The production candidate therefore represents an **analytics-off initial release proposal**; this is a deliberate outstanding release decision, not accidental loss of analytics. Non-disabled ANALYTICS_MODE is rejected. No live tracking or measurement-property changes are authorized or performed. Staging additionally denies connection requests in its proposed CSP.

## Future integration after verification and authorization

1. Verify .ca web stream, measurement ID, hostnames, admin ownership and current collection settings. Record a non-secret property/stream confirmation; do not copy sibling IDs. Decide whether analytics-off is accepted for initial launch.
2. Review the actual site's consent/privacy policy before implementation. No consent banner, storage policy or opt-in state should be invented from this technical audit. A conservative integration must not load tracking before required consent. Denial/revocation and storage clearing must be specified and tested; do not assume Consent Mode implies permission to send cookieless events.
3. Use one shared production-only integration point for editorial, legacy and gallery documents. Remove/disable competing legacy initialization, guard apex hostname and environment, and choose one page-view owner. Google documents that product routing/configuration and events have distinct responsibilities ([official tag documentation](https://developers.google.com/tag-platform/gtagjs/configure)); inspect current property settings before choosing automatic or explicit page views.
4. Validate with a fake gtag/transport locally: exactly one page-view per eligible document navigation, none for fragment scrolling, menu toggles, repeated initialization or consent denial; define back/forward-cache behavior. Never send form values, emails, names, resource links or unsanitized query strings. Strip query/fragment from reported page locations unless expressly needed and approved.
5. Outbound project/contact events are a separate decision. If authorized, use a minimal allowlist of destination domain/category, and deduplicate against GA Enhanced Measurement. Calendly clicks are not completed bookings. Do not report them as leads. Photography slide/navigation interactions are optional; define aggregate events without image/user identifiers only if there is a demonstrated need.
6. After a separately authorized staging simulation and production validation window, verify the approved stream in DebugView/Realtime and network inspector, first/return navigation, consent choices and one event per intended interaction. No test in 03A sends GA events. Ensure QA and loopback traffic never reaches the real property.

Release gates: explicit analytics-off acceptance OR a separately reviewed integration with verified property/consent behavior. Current absence of live analytics is recorded in the acceptance register.

## 04 accepted launch decision

The owner approved analytics-disabled production. Previous GA4 collection with measurement ID G-ZRH4L4ENS0 ceases with this release. No replacement tracker or property change. Production CSS/JS references carry content-based versions to bypass cached legacy initializers; a narrowly scoped production CSP additionally denies external scripts and connection/form delivery, including from older cached scripts in the retained student hub. The ID and existing integration findings above are preserved for a separately scoped future increment. Mailtrap remains deferred.

Live 04 verification distinguishes provider transmission from browser request events blocked by CSP. Cloudflare's injected beacon and the retained hub's older cached analytics initializer produced CSP-blocked attempts only; no provider response or delivery was observed. Removing those residual attempts is a future cleanup, not a claim that edge injection is already disabled. Keep the production CSP intact. Detailed evidence is in evidence/04/public-browser.json.
