# Projects reference audit

Rendered audit (Playwright, Chromium, Dec 2026) of the Palton Morgan Holdings project pages, used as
**visual, structural and interaction** references for the Products Palace homepage project feature,
Projects listing page and Serenova page. Nothing was copied: no text, code, branding, project data
or images. Products Palace keeps its own tokens, typography, colour, motion and copy.

| Page | URL | Height at 1440 px |
| --- | --- | --- |
| Homepage (project showcase) | https://paltonmorgan.com/ | 8 127 px |
| Projects listing | https://paltonmorgan.com/projects | 3 263 px |
| Project, primary reference | https://paltonmorgan.com/projects/grenadines-homes/l5-banana | 8 282 px |
| Project, supporting | https://paltonmorgan.com/projects/grenadines-homes/claren-villas | 7 308 px |
| Project, supporting | https://paltonmorgan.com/projects/grenadines-homes/paramount-twin-towers | 8 078 px |

Captured at 1920, 1440, 1024, 768 and 390 px (viewport and full-page screenshots, after scrolling
the page through so lazy images and entrances had fired), plus a DOM dump of every top-level section
at 1440 and 390 px (heading fonts and sizes, image boxes and aspect ratios, link targets, widget
types). Screenshots were kept outside the repository (they contain the reference's proprietary
imagery). How to rerun: see the `reference-audit-tooling` note (cached Playwright path, slow loader).

---

## 1. Observed

### 1.1 Homepage project showcase

Recorded in detail in `docs/homepage-reference-audit.md` (section 3): a light-grey inset panel, a
kicker + one-line H2 header row with an "explore all" text link, then a 56 / 44 stage (image left
with a blurred label chip and caption; white info panel right with "Featured development", a pin
+ location line, ≈ 60 px serif H3, 52 × 3 px gold rule, description, two-column details with a top
hairline, a full-width gold CTA bar), autoplaying through several developments.

That layout already lives in this project as `ProjectShowcase.tsx` (now "Seasons of life").

### 1.2 Projects listing (`/projects`)

| Element | Observed |
| --- | --- |
| Hero | 694 px tall (1440), full-bleed dark photograph under a strong blue-black tint; transparent header over it. Centred: wide-tracked gold kicker, H1 80 px light serif (44.8 px at 390), 18 / 29 px paragraph at 80 % white, max 600 px. Breadcrumb widget present |
| Grid | Boxed container, 3 columns from desktop (2 at 768, 1 at 390). Image 367 × 268 (≈ 1.37 : 1), `object-fit: cover`, 10 px radius. Under it: name, serif 25 px light; location, serif 18 px bold grey with a gold pin icon. No price, status or description on the card |
| Links | Image and name both link to the project page (two links per card); the location is not a link |
| Count | 11 projects; the last row is left part-empty (no filler) |
| Hover | No transform or filter on the card image (computed `transform: none` while hovered); only colour changes on links |
| Below the grid | Newsletter band ("stay informed"), then the shared footer |
| Filters / pagination | None |
| Motion | Elementor entrances: `fadeInUp`, 400 ms delay (4 blocks); one `fadeInRight` (300 ms) |

### 1.3 Project page (L5 Banana; Claren Villas and Paramount Twin Towers use the same template)

| # | Section | Observed (1440 px) | At 390 px |
| --- | --- | --- | --- |
| 1 | Hero | 618–668 px, full-bleed dusk aerial under a dark tint. Centred: gold kicker (wide tracking), H1 80 px light serif, 18 px paragraph (max 500 px), outlined gold button ("book an inspection"). **Fact bar** pinned to the hero's foot: 107 px, `rgba(0,0,0,.35)`, four equal columns split by hairlines; each a 35 px serif value over a 12.8 px tracked uppercase label | H1 44.8 px; fact bar hidden |
| — | Modal | An enquiry form modal opens automatically over the hero on load | Same |
| 2 | Introduction | White, 608–755 px. Text left (gold kicker + trailing hairline, H2 57.6 px with the last word gold, 16 / 26 px body max 500 px, dark "download brochure" button), image right 645 × 403 (1.6 : 1) | Stacked, centred text, image below |
| 3 | Project summary | Grey `#f5f5f5` band, 1 055 px. Centred kicker + H2. A white rounded card split into two columns of label / value rows, each row with a hairline below and a gold line icon right; labels 12.8 px tracked uppercase, values 16 px semibold sans. Below: a two-column "available units" block (big uppercase serif title left, two paragraphs right) | One column; rows keep icon right |
| 4 | Location / design | Split: image left flush to the viewport edge, 744 × 800 (portrait, 0.93 : 1); right, two stacked text blocks with 57.6 px H2/H3s ("The Location", then the project name / "The Design") | Image 390 × 800 first, text centred |
| 5 | Features & amenities | Grey band. Kicker + H2 + intro paragraph (max 600 px). 6 × 2 grid of line icons with 16 px serif captions, separated by hairline borders | Two columns |
| 6 | Neighbourhood | Text and an "approximate distance" check list; an embedded map; address block with "get direction" and a "call our agent" row | Stacked |
| 7 | Gallery | Kicker + H2, "Photos / Videos" tabs right. Two-up image carousel, 655 × 410–546 per slide, 10 px radius | One-up |
| 8 | Project navigation | Hairline, then "Previous project" name left, a 4-dot grid icon centre, "Next project" right | Same |
| 9 | Register interest | 80 px H2, contact details left ("catch us here"), a form right (name, email, phone, preferred property, payment method) | Stacked |
| 10 | Other projects | 3 listing cards (400 × 268) | Stacked |

Typography throughout: Cormorant Garamond (light 300) for headings, a geometric sans for body.
Entrances: `fadeInUp` with a 400 ms delay on almost every block (19 on L5), one 500 ms, one
`fadeInRight`; one SplitText heading. Gallery slides use no hover filter.

### 1.4 Responsive behaviour (all pages)

- Hero text centred at every width; H1 80 → 44.8 px.
- Fact bar: four columns ≥ 1024 px, hidden on phones.
- Splits stack below 1024 px with text centred; edge-bleed images become full-width.
- Listing grid: 3 → 2 → 1 columns.

---

## 2. What Products Palace takes, and what it changes

Decisions, not observations. Each keeps the Products Palace system (Newsreader + Manrope, ink /
stone / brass tokens, square buttons, `data-reveal` entrances, the shared loader).

| Reference pattern | Products Palace adaptation | Why |
| --- | --- | --- |
| Homepage showcase stage (56 / 44 image + info panel, gold CTA bar) | Used for the **Serenova feature** in the homepage's first-address slot (`#first-address`). One development, so no autoplay, dashes or arrows; instead a strip of three supporting renders | Brief: no artificial carousel. "Seasons of life" keeps the original showcase slot |
| Listing hero: dark photo, centred kicker / H1 / paragraph | Same centred composition at every width, using a Serenova render under the existing ink tint | Matches the reference; consistent with the About banner's darkening |
| Listing grid of 367 × 268 cards | A `ProjectCard` that renders **featured** (wide, image-led, 1 column) when there is one project, and the 3-column grid card once there are several. No empty slots, filters or pagination | Brief: one project must not look like a sparse grid |
| No hover transform on cards | Adds the site's existing `media` zoom (scale 1.05, 1.1 s) and a nudging arrow | The Products Palace hover language, already used on the homepage |
| Project hero with fact bar | Kept: full-bleed hero, kicker, H1, line, two CTAs, and a fact bar with only confirmed facts (residences, planned amenities, status). Location and prices are omitted | Accuracy rules: no invented location, price or unit counts |
| Auto-opening enquiry modal | **Not adopted.** CTAs scroll to the footer's register form (`#contact`) | Brand voice: invite, don't push |
| Intro split + brochure button | Intro split ("Welcome to Serenova"); the brochure button renders only when `brochure` is set (it is not) | No brochure supplied |
| Project summary card (label / value rows with icons) | Same two-column card of label / value rows, without icons (the icon set has no matching glyphs); only confirmed metadata | Hide unconfirmed metadata |
| Location / design split with edge-bleed portrait image | Used for "Designed around the rhythm of life" (architecture). There is no location section | Location not confirmed |
| Amenities icon grid | Replaced by an editorial list: each planned amenity with a headline and the life it supports (feature → benefit → outcome) | Brief: not a generic icon grid |
| (not in reference) | **Residences** section with accessible tabs (2, 3, 4 bedrooms) | Brief; the reference only lists bedroom counts in the summary |
| Neighbourhood + map + distances | **Omitted** until the site is confirmed | No location, no commute claims |
| Gallery: two-up carousel with Photos / Videos tabs | Two-up scroll-snap gallery with round arrows (existing `useSnapTrack` + `btn-round`), with a lightbox. No Videos tab (no film) | Reuses existing carousel primitives |
| Previous / next project | Rendered only when there is more than one published project | One project today |
| Register interest form on the page | The shared footer's register panel (`#contact`) | One enquiry path site-wide |
| Other projects | Rendered only when other published projects exist | One project today |

## 3. Limits of this audit

- Scroll-linked behaviour was read from Elementor settings and screenshots, not frame by frame.
- The reference's hero tint and spacing were measured at 1440 and 390 px; 1920, 1024 and 768 px
  were checked visually only.
- The homepage showcase was not re-measured; the November audit's figures were reused.
