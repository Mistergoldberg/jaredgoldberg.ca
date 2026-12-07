# Consequential decisions

## 2026-12-05 · Preview build over an intact static baseline

Evidence: existing repository, static Nginx configuration and release records; sampled live `.ca` pages have no WordPress markers. No active `.ca` WordPress/Elementor/Rey backend was identified. Keep HTML as the editorial source for now; no CMS migration or CMS removal is justified by this audit. Revisit only when a currently used editorial backend is identified.

Use Node built-ins to render a few shared components into a preview artifact. The site needs reusable page pieces, not client-side application state. No framework or server runtime is introduced into the rendered site. The legacy sources remain an independently readable baseline.

## Master reference

The requested `(1)` filename was initially unavailable locally. In 01C the independently supplied attachment Git blob hash matched `landing-prototype.html` exactly; provenance is resolved. Freeze its CSS/assets and screenshots in Git. Working styles start as an exact copy in `src/styles/`, then receive additive essay rules. Never silently substitute a new aesthetic.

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


## 2026-12-05 · 01C professional practice

Inspect About, Work index, and all four work accounts before choosing a representative case. China contains the clearest documented constraint, intervention (parallel brands, segmented offers and controlled cannibalization), implementation (Innovation Lab) and qualitative outcome. Walmart and Canadian Tire are strong organizational accounts but do not yet document a comparable completed intervention/outcome chain. Loblaw describes substantial responsibilities and learning; retain its original account for now.

Read index excerpts and all eight China prose sections from existing HTML. Do not create a second editable copy of accomplishments. Preserve source order, IDs and case metadata. The source itself reports dominant European market share without a numerical measure; retain it as part of the first-person account, not a metric badge or independently verified result. Optional hero, next account, essays and projects are renderer inputs; absent inputs produce no empty slots. Additional case adapters must follow actual source needs.

Use a wide image and four-part context row, followed by independently gridded numbered sections. A pale band joins the constraint/intervention and implementation sections. This composition shares the editorial type and outer frame without using the essay’s persistent left contents column. The index combines one large feature with five text records. Family wholesale links to its substantial About context instead of inventing a case study.

Revisited the public `jaredgoldberg.org` homepage and local `src/components/content-patterns.mjs`, `src/styles/components.css`, `src/styles/section-pages.css`, and section-page data. Adapted record rows with separate title/context, excerpt and destination; optional intrinsic-dimension media and captions; explicit sibling destinations. Kept `.ca` Raleway, red, white space and grids. No `.org` runtime, overlays, motion, image placeholders or framework dependencies imported.

The existing photography project explicitly locates its commercial portfolio in the China years. Reuse its tracked image as contextual editorial media, labelled with client unspecified. Its pairing to the case remains inferred/pending; it is not presented as a Bestway commission. The four Field Guide image records and five arcs are unchanged. Related essays and the photography connection are explicit proposed editorial relationships.

The first essay’s leading heading emoji are wrapped and hidden in generated output, with matching numbered headings/contents. The source is untouched; a test removes only the presentation wrappers and compares the entire original body byte-for-byte. No other essay has been adapted. This visual alternative remains subject to Jared’s acceptance.

Add Work to the single shared navigation dataset so the professional index is discoverable beyond the homepage. Existing routes remain available, including `/work/index.html` and `/work/china.html`. Mobile navigation wraps at enlarged type sizes.

## 2026-12-06 · JG-REDESIGN-01D

- Recorded explicit creative acceptance in `CREATIVE-ACCEPTANCE.md`; retain approved composition, essay/Field Guide/professional direction and numbered headings/contents.
- Replaced inferred essay image proposals with 26 title matches to the user-designated Hero-Image-Collection. Exact aliases explain published title variants. Maiden Voyage is unmatched; no new essay/route is inferred. All source images are read-only.
- Tracked optimized derivatives rather than 52 MB of originals. Builds verify the derivative hashes and require neither Sharp nor SynologyDrive; explicit imports use pinned Sharp. Source hashes and the source audit make the selection reviewable.
- Introduced one slug-based image resolver for cards, feature and heroes. Card images link separately to their essay with an accessible name and existing focus outline; typography-only cards remain unchanged. Contained media retains the approved frame dimensions and full source composition.
- Added only a media adapter to 25 unconverted essays so their heroes can be consistent now without migrating templates. Tests remove the added figure and compare original main markup exactly; source metadata and files are preserved.
- Preserved historical inferred contact sheets as audit evidence; the preview review route now shows the authoritative collection. No production release actions.

## 2026-12-06 · JG-REDESIGN-02A

- Retained the accepted direction and migrated the complete collection through five controlled groups of five, after auditing every remaining source. The first group covers opening-section headings, nested subheadings, inline citation markup, a stale localhost link and external references; subsequent groups retain original arc order.
- Contents now derive from actual heading/section structure. Roman Law's opening h2 previously defeated the positional `.slice(1)` assumption. Five authored h3 subsections get reversible IDs and nested contents, retaining their source numbering. The Canada flag is treated like the other decorative heading symbols.
- Building Infrastructure contains an authored localhost:5500 URI. Generated output uses the corresponding existing `/writing/if-luck-is-structural/` path, with the original URI in `data-original-href`; preservation tests reverse the correction exactly. No source URL or prose is edited.
- The representative group passed all checks. The next group exposed a long-word overflow in a list at 200% text; inherited paragraph wrapping did not reach li elements. A shared list wrapping rule resolved it before that batch was accepted.
- Original continuation sections remain verbatim, including cross-arc navigation and project links. The old duplicated site-navigation panel is replaced by shared site components; its `adventure` fragment remains addressable. The protected source files retain the complete original markup.
- Specific project connections require source evidence and reuse projects.json. General selections are the fallback. Related reading defaults to other entries in the original investigation; no new intellectual or commercial claims are invented.
- Future essays are explicitly registered in essay-publications.json, preserving the historical index. The existing inventory/import/build/test tools remain the publishing workflow; no CMS or new runtime is introduced. Maiden Voyage remains unmatched as instructed.

## JG-REDESIGN-02B · 2026-12-06

About retains every original biographical paragraph and its distinctive title. Three new connective paragraphs and the narrative labels are explicit editorial proposals. Reuse the original portrait and existing client-unspecified China photograph; keep projects and essay imagery in shared components. Replace the copied directory with contextual routes and preserve `#intro`/`#adventure`. The institutional index informed narrative hierarchy and image scale, not a replacement visual system.

Maiden Voyage exists at a published project route, with body identical to first publication `08b59fe`. Extend the publishing registration with an optional existing source path and derive routing from its canonical, rather than duplicating or moving the source. Append its proposed Arc IV placement visibly while retaining original project-series metadata and continuation. The user’s exact new image filename resolves two normalized-title matches with different hashes; record the older file as superseded and untouched. Default ambiguous matching still fails.

## JG-REDESIGN-02C · 2026-12-06

The three remaining professional narratives contain no source imagery and no substantiated employer-specific image association in the approved records or named historical materials. Use typography-led heroes. Keep China’s client-unspecified photograph unchanged. Do not introduce stock photography, private employer material or company logos as documentary evidence.

Extract the real `#next` continuation as a separate source structure; preserve its href and quieted source label. Reject unmapped continuation prose or reordered content sections. Replace `#adventure` with shared cross-account navigation, retaining all source fragments.

Keep original prose and portfolio amounts verbatim. Labels clarify source claim types; Canadian Tire’s challenge is an objective, not a delivered result. Essay connections were confirmed by reviewing the actual accounts and essays, with exact supporting excerpts stored in professional.json. Shared single-card rendering supplies responsive illustration without maintaining another image mapping.
