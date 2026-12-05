# Editorial conventions · evolving, not locked

The unmodified landing prototype is the master. `design-system.html` documents the original components; working styles are `src/styles/editorial-system.css` plus `src/styles/essay.css`.

- Raleway, locally served. Body 18px; desktop essay body 20px/1.75; mobile 18px. Rem units preserve reader settings.
- Ink #191919, supporting text #626262, restrained red #B52D20, paper white, essay-band surface #F3F4F3.
- Maximum outer frame 80rem, fluid 20–56px insets. Twelve tracks and a shared 32px gutter (24px at <=1024px).
- Homepage split 5/7; projects 6/6; essays 4/4/4; paired related essays 6/6. Compact essay projects use four columns, two at <=1024px, one at <=768px.
- Images, category labels, titles, paragraphs and links fill their assigned columns. Use natural ragged text, never justification or ad hoc text-only padding.
- Shared card rows use CSS subgrid; the fallback stays readable. No fixed text heights.
- Media frames 16:10. Hero illustration retains its intrinsic ratio, with no forced crop. Portrait retains prototype treatments.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80px. Thin rules separate editorial groups.
- Buttons at least 48px; text navigation touch height at least 44px. Visible red keyboard outline; reduced motion disables project-image zoom.

## Essay extension

Hero: title/deck/metadata beside illustration, stacked on mobile. Dates come from the source structured data. Category and deck currently reuse the prototype’s editorial framing, not newly invented taxonomies. Reading time counts body words at 220 wpm and rounds up; it is an estimate, not a measured reading duration.

Body: 12-track layout with a three-track contents column and a seven-track reading column beginning at track five; at very wide viewports the body uses six tracks. Reading blocks inherit both column edges. Original headings (including emoji), paragraphs, IDs and HTML remain intact. The contents list links to those IDs.

Long-form CSS supports h2/h3, lists, blockquotes, figures/captions, references/footnotes, tables and media. Use a `.table-scroll` wrapper for a wide table. There is no new embed service, arbitrary third-party embed activation, or chart library. The first selected source has no footnotes or embedded charts; verify those patterns with real sources before adopting them broadly.

After the body: original continuation links, compact Selected Projects, manually selected related writing, contact CTA. Compact cards omit long descriptions; those descriptions remain in the single project dataset.

This cycle preserves copy and the landing visual direction. Later page-specific layouts should be reviewed through screenshots and working previews rather than treated as permanent rules prematurely.
