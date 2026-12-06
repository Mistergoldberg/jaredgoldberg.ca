# Consequential decisions

## 2026-12-05 · Preview build over an intact static baseline

Evidence: existing repository, static Nginx configuration and release records; sampled live `.ca` pages have no WordPress markers. No active `.ca` WordPress/Elementor/Rey backend was identified. Keep HTML as the editorial source for now; no CMS migration or CMS removal is justified by this audit. Revisit only when a currently used editorial backend is identified.

Use Node built-ins to render a few shared components into a preview artifact. The site needs reusable page pieces, not client-side application state. No framework or server runtime is introduced into the rendered site. The legacy sources remain an independently readable baseline.

## Master reference

The requested `(1)` filename was not found; use `landing-prototype.html` with the latest user-approved copy/image changes. Freeze its CSS/assets and screenshots in Git. Working styles start as an exact copy in `src/styles/`, then receive additive essay rules. Never silently substitute a new aesthetic.

## Content preservation

Read the selected essay’s existing HTML through a narrow adapter with explicit structure checks. Do not copy/paste it into a second editable content store or convert all essays at once. Preserve the original body markup, metadata and continuation. New editorial category/deck are from the existing landing. Keep the existing date and SEO image metadata; social-card redesign is a later explicit decision.

## Shared data and compact cards

One project dataset supplies full homepage cards and compact essay cards. Compact cards display image/category/title/link without inventing shorter descriptions. A list of IDs supports editorial subsets. Related writing is manual, not algorithmic. Two related essays share the row equally.

## Existing contact and professional content

Keep `/contact/` and its existing Calendly booking link. No form backend needed. About and all four professional destinations already contain content; preserve it and record progressive redesign work rather than producing placeholders or fictional case studies.

## Photography

Keep the independent application. Its current local folder was untracked and its gallery script had been removed from the main branch during archival. Recover the exact original JS from Git `669dbfb` in a clearly marked source location; copy it into preview output. Only generated navigation changes. Existing main navigation labels are supplied from the same data used by the new pages. Do not regenerate source images or optimize away transitions.

Do not silently commit ~98 MB of pre-existing untracked gallery assets. Record their hashes and require the local folder. This limits fresh-clone reproducibility until a durable asset strategy is agreed. No release can proceed with this limitation unresolved.

## Preview boundary

Preview only: noindex HTML, disallow robots, noindex HTTP header, disabled analytics initialization. Explicitly reject production builds, rather than offering a production option that could carry preview restrictions into an indexable release. Future production support needs its own tests and approval. Git commits do not imply design acceptance or release authorization.

## `.org` adaptations

Inspected local `.org` `src/components/page.mjs`, `navigation.mjs`, content modules, CSS organization and build script; sampled public homepage as a secondary reference.

- Adapted: small build-time render functions, separate content data, canonical route discipline, local image dimensions, environment separation and checksum-based preservation.
- Retained from `.ca`: Raleway, red accent, split portrait hero, grid proportions, image treatments, navigation simplicity and editorial voice.
- Deferred: content-hashed asset packaging until a release builder is required.
- Rejected for this cycle: copying `.org`’s branding, large overlay navigation, motion system, entire stylesheets, deployment tooling, or application dependencies. No runtime dependency on the sibling repository.

## 2026-12-05 · Phase 1B decisions superseding the asset blocker

Track the exact runtime gallery HTML and 240 explicitly referenced, unique optimized derivatives (16.9 MB); exclude originals and working directories. Replace only generated JPEG fallback URLs with their existing largest WebP equivalents. This makes clean-checkout previews reproducible without a new asset service or LFS dependency. No source application is overwritten.

Preserve original five-arc order and categories (including nulls); add six evidence-backed browsing themes as a separate reviewable layer. Use progressive enhancement for filtering, not client-rendered content. Retain the full non-arc index introduction/foreword at a dedicated preview route.

Use a large feature, limited illustrated selection, investigation disclosures and a typographic full archive to vary visual scale. The source collection does not justify forcing every provisional theme from the brief into the taxonomy.

Connect the first essay to one relevant project through an explicit candidate relationship and grounded bridge copy. Related writing stays within its source arc. Other possible connections are recorded with evidence, not applied indiscriminately.

Re-inspected `.org` content-patterns/page components and section/figure CSS. Adapted the separation of optional media/caption from text, data-driven sibling relationships and list-based collection entry patterns. Kept `.ca` typography, image framing and grid. Did not import the `.org` motion/overlay-navigation system, media placeholders, branding or runtime. Its gallery patterns informed caption support, not a rewrite of photography.
