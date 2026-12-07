# Editorial conventions · approved direction

The unmodified landing prototype is the master. `design-system.html` documents the original components; working styles are `src/styles/editorial-system.css` plus the essay, Field Guide and professional extensions in `src/styles/`.

- Raleway, locally served. Body 18px; desktop essay body 20px/1.75; mobile 18px. Rem units preserve reader settings.
- Ink #191919, supporting text #626262, accent #ff0033 (JGCA-03), paper white, essay-band surface #F3F4F3. Frozen references retain their original palette.
- Maximum outer frame 80rem, fluid 20–56px insets. Twelve tracks and a shared 32px gutter (24px at <=1024px).
- Homepage split 5/7; projects 6/6; essays 4/4/4; paired related essays 6/6. Compact essay projects use four columns, two at <=1024px, one at <=768px.
- Images, category labels, titles, paragraphs and links fill their assigned columns. Use natural ragged text, never justification or ad hoc text-only padding.
- Shared card rows use CSS subgrid; the fallback stays readable. No fixed text heights.
- Media frames 16:10. Hero illustration retains its intrinsic ratio, with no forced crop. Portrait retains prototype treatments.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80px. Thin rules separate editorial groups.
- Buttons at least 48px; text navigation touch height at least 44px. Visible red keyboard outline; reduced motion disables project-image zoom.

## Essay extension

Hero: title/deck/metadata beside illustration, stacked on mobile. Dates come from the source structured data. Category and deck currently reuse the prototype’s editorial framing, not newly invented taxonomies. Reading time counts body words at 220 wpm and rounds up; it is an estimate, not a measured reading duration.

Body: 12-track layout with a three-track contents column and an eight-track reading column beginning at track five and ending at the final grid line. The reading column always reaches the hero media's outer right edge; do not narrow it at wider breakpoints or add a text-only width cap. On mobile, media and reading content use the full single column. Reading blocks inherit both column edges, with natural ragged text rather than justification. Source headings, paragraphs and IDs remain intact. In the approved numbered heading treatment, generated spans hide leading decorative emoji while small red section numbers introduce headings and contents entries. The source markup is recoverable byte-for-byte by removing those spans. The contents list links to the original IDs.

Long-form CSS supports h2/h3, lists, blockquotes, figures/captions, references/footnotes, tables and media. Use a `.table-scroll` wrapper for a wide table. There is no new embed service, arbitrary third-party embed activation, or chart library. The first selected source has no footnotes or embedded charts; verify those patterns with real sources before adopting them broadly.

After the body: original continuation links, compact Selected Projects, manually selected related writing, contact CTA. Compact cards omit long descriptions; those descriptions remain in the single project dataset.

This cycle preserves copy and the landing visual direction. Later page-specific layouts should be reviewed through screenshots and working previews rather than treated as permanent rules prematurely.

## Field Guide conventions (accepted in 01D)

The Field Guide combines a large 7/5 illustrated feature, three existing essay-card components, a quiet surface for the five investigations, and typographic archive rows. Reuse the landing type/spacing/rules; avoid a wall of identical image cards. Six theme buttons filter only the archive and announce the count. Without JavaScript all 26 entries remain visible. Native details elements expose chapters by keyboard. On narrow/enlarged-text layouts, chapter counts sit below the investigation title.

The essay hero now links to its original arc. A focused Selected Projects variant uses one full-width row (five tracks of image, seven of shared project text), preceded by an explicitly authored relationship note. The first essay connects to Money Club, with related essays from its own arc. The homepage retains all four projects and its existing curated writing cards.

`editorialFigure` supports optional captions/credits and intrinsic image dimensions. This follows the `.org` figure/caption separation without importing its styles or imposing a new content format on legacy essays. Existing inline HTML remains untouched.

Current primary sections use a red underline in addition to `aria-current`; descendants use `location`, exact index pages use `page`. Direct investigation links reveal the native disclosure without moving keyboard focus.


## Professional composition (direction accepted in 01D)

The index uses a 7/5 introduction and image-led feature followed by five record rows on a 1/4/7 grid: sequence number, organization/context, and source excerpt/destination. Mobile keeps the number alongside the title, with the excerpt aligned beneath it. All five experiences remain connected; only one case is newly rendered.

The case has a wide display title, a four-column definition list for context, and a 2:1 contextual photograph (4:3 on mobile). A wrapping in-page index leads to eight source-driven sections. Each section has a 5/7 heading/prose grid; the intervention and implementation share a pale surface. Mobile stacks heading above prose. Context fields use content-aware columns and wrap at enlarged text sizes. No fixed-height text boxes or empty template sections.

The existing photograph remains client-unspecified. Captions distinguish contextual imagery from evidence of a particular commission. Proposed image and related-reading associations require editorial confirmation. Reuse the shared project component and data for the photography connection.

Work joins the shared primary navigation. Mobile navigation wraps when text enlargement requires it. GitHub review captures include full pages and separate 390 × 844 opening/content views; the latter are easier to read without scaling a long document to a thumbnail.

## 01D authoritative editorial imagery

Homepage composition, essay template, Field Guide layout/themes, professional/China direction, numbered headings and contents are approved. Retain them; see [creative acceptance](CREATIVE-ACCEPTANCE.md).

All essay imagery resolves by slug through `src/content/editorial-images.mjs` and `image-associations.json`. Components must not store image filenames. Each essay has one title-matched user-confirmed source with responsive WebP derivatives. Card frames retain 16:10 and use `object-fit:contain` so no important source content is cropped. Hero images retain the original aspect ratio; the Field Guide feature retains its existing contained frame. Typography-only related cards and archive rows remain typography-only.

The image, heading and read action are separate sibling links to the same essay URL. Image links have meaningful accessible names, descriptive image alt text, native keyboard navigation and the shared red focus outline. Hover/focus reduces image brightness to 96% over 180ms; reduced-motion disables the transition. No zoom, overlay, shadow or new geometry is introduced.

Use card/hero/featured/legacy sizing contexts from the resolver. All images carry intrinsic dimensions, `srcset`, `sizes`, and async decoding. Cards default to lazy loading; the page hero and Field Guide feature are eager with high fetch priority. The 25 legacy pages receive a contained, intrinsically proportioned hero without adopting the new template.

## 02A complete Field Guide

The accepted split hero, numbered h2 sections, contents sidebar, intrinsic hero imagery, shared projects/related reading and “Have a problem to solve?” CTA apply across the collection. Source h2 headings are associated with their actual containing section, including a heading inside an opening section. Existing h3 numbering remains authored text; h3 entries nest beneath the correct contents item, with reversible generated anchors where source IDs are absent. Decorative flags receive the same quiet treatment as other heading symbols.

All essay text stays in its original source wrappers. Lists receive the same long-word wrapping as paragraphs so 200% text does not overflow on narrow screens. General Selected Projects is used when no specific connection is established. Explicit Money Club mentions use the shared Money Club component/data; related writing otherwise stays within the source investigation. These connections do not claim historical collaboration or change image provenance.

No tables, charts, inline illustrations, embedded media, blockquotes or footnotes occur in the current essay bodies. Do not add bespoke patterns for hypothetical content. Audit real new structures and preserve their markup before extending the shared adapter. The build must stop on unsafe heading structure; see [publishing](PUBLISHING.md) and [migration inventory](ESSAY-MIGRATION.md).

Essay hero category labels reuse accepted manual framing, an explicit registration category or original metadata when available. When none exists, use the neutral “From the field guide” label; keep the original investigation in the separate linked series line. This does not populate unknown original categories.

## 02B editorial profile

About extends the accepted grid through an asymmetric portrait hero, question band, alternating narrative/image sections, a quiet surface for independent practice and a numbered three-part method. Existing Raleway, tokens, white/ink/red palette and focus states remain. Narrative sections are not cards or a résumé timeline. The compact Selected Projects component and illustrated essay cards retain their established behavior. Portrait and narrative imagery retain intrinsic proportions; no invented documentary photography. Mobile stacks in reading order; context links wrap at enlarged text sizes.

These additions are a review candidate, not newly approved creative conventions. Source prose, metadata and historical fragments remain. Proposed copy/image connections are recorded in review/02B.md. Essays outside `/writing/` may retain their published canonical route while identifying Writing as their navigation section.

## 02C professional accounts

Loblaw, Walmart and Canadian Tire extend the accepted China template with typography-led heroes. The existing reading grid, numbered section navigation, white/ink/red palette, focus states and quiet surface emphasis remain. Source sections retain their sequence; contextual labels distinguish responsibilities, observations, interpretation and ongoing objectives rather than forcing intervention/result boxes. Portfolio amounts stay in the original responsibility paragraphs.

A shared navigation strip connects the professional index, four accounts and About, retaining historical directory fragments. Source continuation links remain separate and prominent. One illustrated essay recommendation uses the shared card’s `essay-grid--single` composition: image/text columns above 48rem, stacked below. It keeps contained 16:10 imagery, lazy delivery, meaningful image-link labels and visible focus. Existing multi-card and typographic compositions are unchanged. China keeps its accepted hero, typography and typographic related reading.

These are review-candidate extensions of the accepted system, not a new creative acceptance record.

## Contact · 02D candidate

The contact introduction uses the approved “Have a problem to solve?” and shared supporting copy. A 1.35:1 editorial split pairs a labelled inquiry prototype with direct booking and restrained typographic inquiry categories; below 800px the content follows its source order. No illustration, decorative card treatment or embedded widget is added. Scoped contact styles retain the shared grid, Raleway and ink/red palette. Input labels, error summaries, inline descriptions, visible keyboard focus and polite status messaging belong to the contact component. A prominent prototype notice is necessary until an authorized backend exists. The homepage's “Need a hand?” remains unchanged. Composition and proposed category framing remain for review.

## 03C independent photography navigation

The gallery retains its full-screen stage. Its sole menu trigger is a semantic `jaredgoldberg.ca` wordmark button, using local Raleway and the editorial wordmark weight, with a dark surface for photographic contrast. The slide-out menu uses shared destinations with an explicit Home link; it is not the standard editorial header. Title-case labels, visible focus, background inertness, focus containment and restoration support keyboard navigation. Previous and pause controls complement the existing next preview; reduced motion disables automatic advance and transitions. The accessible “Behind the Camera” h1 is visually hidden. Browser zoom is unrestricted.

Preview source sizing must account for the image's cover-crop proportions. A narrow but full-height strip may need a desktop-sized source. Preserve the original stage proportions and decode the next full-stage source before transition. Do not reintroduce first-srcset-candidate selection in either initialization or subsequent updates.

### Owner refinement after 03C

The owner requested removal of the visible Previous and Pause buttons and a left-side gallery menu. The menu now anchors to the left and enters from that side. The wordmark remains its trigger. Existing next-preview, swipe/wheel and arrow-key navigation remain; reduced-motion handling remains. This supersedes the earlier 03C visible-control presentation.
