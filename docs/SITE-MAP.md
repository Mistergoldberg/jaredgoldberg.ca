# Existing and evolving page relationships

Primary navigation source: `src/content/editorial.mjs`.

| Destination | Existing status | Phase 1 preview / future direction |
|---|---|---|
| `/` | Published static hub | New landing generated from master prototype |
| `/#projects` | New landing anchor | Four projects; independent platforms remain external |
| `/about/` | Substantial existing page and portrait | Preserved; new editorial presentation in Phase 2 |
| `/writing/` | Existing Field Guide introduction, arcs and links | New illustrated index with all 26 essays, five arcs and theme browsing |
| `/writing/if-luck-is-structural/` | Complete published essay | First new template at unchanged route |
| Other 25 `/writing/{slug}/` URLs | Existing essays | Preserved legacy content; migrate after template review |
| `/work/` (also `/work/index.html`) | Existing professional overview | 01C five-experience editorial index; source file preserved |
| `/work/loblaw.html` | Existing professional essay | Preserve URL and copy; progressive portfolio development |
| `/work/walmart.html` | Existing professional essay | Same |
| `/work/canadian-tire.html` | Existing professional essay | Same |
| `/work/china.html` | Existing professional essay | 01C representative case study; all eight source sections and anchors retained |
| `/contact/` | Existing Calendly link | Reused by both new page CTAs; no new endpoint |
| `/photography/` | Local standalone gallery; public route 410 | Tracked curated preview bundle with shared menu and persistent home link; explicit production routing decision required |
| `/projects/` | Existing project overview | Preserved legacy route |
| `/projects/the-money-club/` and `/projects/capital-works/` | Existing local project narratives | Preserve; homepage links independent projects externally |
| `https://the-money-club.org/` | Independent education platform | External destination; not recreated |
| `https://duchamped.com/` | Independent art/theatrical platform | External destination |
| `https://picarty.com/` | Independent software/art project | External destination; Mashup history preserved |
| `https://jaredgoldberg.org/` | Connected practice | Footer destination and secondary reference |

The complete URL/title/metadata/link inventory is `audit/content-inventory.json`. Local and sampled public sitemap URL sets match (39 URLs). The candidate essay’s public HTML was re-fetched and compared with local source; no diff. The root homepage bytes differ from the recorded local baseline, so this cycle is not authority to overwrite the live origin.

All proposed professional destinations already exist: no empty placeholder pages were created. Root `money/` is pre-existing untracked legacy content outside this build. All navigation from the redesigned pages resolves locally; legacy pages retain their historical secondary content/navigation while their dynamic main menus use the shared primary destinations.

Phase 1B adds `/writing/foreword/` as a local preview of retained original index prose and `/review/images/` as a protected development-only contact-sheet review. No published essay route changes.

Phase 1C adds no routes: Work becomes a primary navigation destination, and the existing index and China URLs receive generated editorial presentations. About and the other three work accounts keep their existing presentation.
