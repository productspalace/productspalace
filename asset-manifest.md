# Asset manifest

Every image, film and logo on the site (homepage, About, Projects and every development page) is referenced from **`src/content/assets.ts`**. To replace an
asset, drop the final file into `public/assets/…` and change the `src` (and `width`/`height`, and
`position` if the crop needs it) of that entry. No component or layout changes are needed as long
as the aspect ratio below is respected (every slot uses `object-fit: cover` unless noted).

Temporary photography comes from Unsplash (Unsplash License: free commercial use, no attribution
required) and lives in `public/assets/placeholders/`. The logo and favicon are the official
Products Palace artwork (see Brand below).
Nothing was taken from the reference website.

Status key: **TEMP** = placeholder in use · **MISSING** = slot falls back to a placeholder until supplied.

## Brand

Every brand path lives in `brandAssets` (`src/content/assets.ts`). `vite.config.ts` writes the same
values into the HTML partials (favicon links, loader logo), so nothing is hard-coded twice.
Masters: `public/logo.png` and `public/favicon.png` (500 × 500 transparent canvases, as supplied).
The derivatives below only trim the empty transparent margin or resize; artwork, colours and
proportions are untouched. Regenerate them from the masters if the artwork changes, then bump
`brandAssets.version` (cache-busts favicons).

| ID | Where | File | Size | Ratio | Status |
| --- | --- | --- | --- | --- | --- |
| `logo` | Sticky desktop header, mobile bar, mobile menu, loader | `public/assets/brand/logo-lockup.png` (trimmed from `logo.png`) | 495 × 115 | 4.30 : 1 | OFFICIAL |
| `mark` | Transparent desktop header and footer (stand-in for a reversed logo), decorative badges (film, exclusivity statement, moment cards, first-address cards) | `public/assets/brand/logo-mark.png` (trimmed from `favicon.png`) | 433 × 350 | 1.24 : 1 | OFFICIAL |
| `logoReversed` | Transparent desktop header, footer | none | Vector (SVG) preferred | ≈ 4.3 : 1 | MISSING: needs an approved light/reversed lock-up; the black wordmark is unreadable on dark surfaces |
| `favicon` | Browser tab | `public/favicon.png` (master) + `public/favicon.ico` (16/32/48) | 500 × 500 | 1 : 1 | OFFICIAL |
| `apple-touch-icon` | iOS home screen | `public/apple-touch-icon.png` (mark on stone-50, since iOS fills transparency with black) | 180 × 180 | 1 : 1 | OFFICIAL |

The supplied logo's visible artwork is only 495 px wide, so it is slightly soft on 3× screens at
loader size. A vector (SVG) or ≥ 1500 px master of both lock-ups would fix that.

## Hero

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hero-film` | Hero background (≥ 768 px) | none: `heroFilm.src` is `undefined`, so the slideshow plays instead | Brand film, muted loop, 15–30 s (no burned-in copy: the headline is HTML and sits bottom-left) | 1920 × 1080 (also 1280 × 720 encode) | 16 : 9 | MP4 (H.264) + WebM, ≤ 8 MB | Cover; keep key subject in central 60 % (cropped to 4:3 on tablets) | MISSING |
| `hero-01` | Hero slideshow / film poster | `placeholders/hero/hero-01.jpg` | Hero still (also the video poster) | 2400 × 1350 | 16 : 9 | WebP/AVIF + JPG | Cover, centre; mobile crops to ≈ 0.9 : 1 | TEMP |
| `hero-02` … `hero-04` | Hero slideshow (phones, and desktop until the film exists) | `placeholders/hero/hero-0{2,3,4}.jpg` | 3 further hero stills | 2400 × 1350 | 16 : 9 | WebP/AVIF + JPG | Cover, centre | TEMP |

## About

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio (desktop tile) | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `about-01` | Mosaic, top-left (7/12 cols, 38 % height) | `placeholders/about/lifestyle-01.jpg` | Lifestyle photo | 1000 × 600 | ≈ 1.68 : 1 | WebP + JPG | `center 48%` | TEMP |
| `about-02` | Mosaic, top-right (5/12) | `placeholders/about/lifestyle-02.jpg` | Interior detail | 720 × 600 | ≈ 1.19 : 1 | WebP + JPG | centre | TEMP |
| `about-03` | Mosaic, bottom-left (4/12, 62 %) | `placeholders/about/lifestyle-03.jpg` | Portrait lifestyle photo | 520 × 900 | ≈ 0.58 : 1 | WebP + JPG | centre | TEMP |
| `about-04` | Mosaic, bottom-right (8/12) | `placeholders/about/lifestyle-04.jpg` | Wide amenity photo | 1000 × 860 | ≈ 1.17 : 1 | WebP + JPG | `center 55%` | TEMP |

The mosaic height is fixed per breakpoint (590 / 510 / 420 / 340 px), so tiles crop; keep subjects central.

## Seasons of life (people carousel)

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `people-building` | Slide 1: the one who is building | `placeholders/process/step-02.jpg` | A professional at a desk by a window, at home and calm | 1400 × 1220 | ≈ 1.15 : 1 (desktop); crops to ≈ 0.5 : 1 on tablet and ≈ 1 : 1 on phones | WebP + JPG | Cover, `center 35%`; image slowly zooms to 107 % | TEMP |
| `people-newlyweds` | Slide 2: the newlyweds | `placeholders/about/lifestyle-03.jpg` | A couple cooking together on a Friday night | 1400 × 1220 | as above | WebP + JPG | Cover, centre | TEMP |
| `people-family` | Slide 3: the growing family | `placeholders/process/step-04.jpg` | A child on a bicycle in a safe shared space, parents nearby | 1400 × 1220 | as above | WebP + JPG | Cover, centre | TEMP |
| `people-arrived` | Slide 4: the family that has arrived | `placeholders/expertise/film-poster.jpg` | Three generations gathered at home | 1400 × 1220 | as above | WebP + JPG | Cover, centre | TEMP |

Lifestyle photography of Nigerian households suits this section far better than architecture.

## Expertise

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `expertise-film` | Statement band background loop, and the lightbox | none: `expertiseFilm.src` is `undefined`, so the poster is shown and the play control and lightbox are not rendered | Brand / amenities film | 1920 × 1080 | 16 : 9 (band ≈ 1.94 : 1 desktop, ≈ 0.8 : 1 phone; drawn 20 % taller for the drift) | MP4 + WebM | Cover, centre | MISSING |
| `expertise-film-poster` | Statement band photograph ("Luxury, Redefined." is set over its lower half) | `placeholders/expertise/film-poster.jpg` | Calm interior or arrival scene with a quiet lower third for the headline | 1920 × 1080 | 16 : 9 | WebP + JPG | Cover, centre | TEMP |

## Our promise

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `promise-safety` … `promise-quality` | Five promise cards (decorative, under a dark gradient), same order as `promises` in `src/content/brand.ts` | `hero/hero-01.jpg`, `about/lifestyle-02.jpg`, `projects/project-03.jpg`, `about/lifestyle-03.jpg`, `projects/project-04.jpg` | One photo per promise: arrival at the gate · a quiet room · neighbours together · dinner at home · a crafted detail | 640 × 900 | ≈ 0.7 : 1 (≈ 0.55 : 1 in the 5-column desktop grid) | WebP + JPG | Cover, centre; text sits on the lower half | TEMP |

## Our first address

| ID | Section | Temporary asset | Required final asset | Recommended size | Ratio | Format | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| (removed, Dec 2026) | Three first-address cards | — | — | — | — | — | — | REPLACED: the section now shows the featured development's own renders (see **Serenova** below). The placeholder files remain in `public/assets/placeholders/` for the other slots that use them |

**Accuracy:** the brand story plans no swimming pool. Several placeholders (the hero slides and
two of the about mosaic tiles) show pools. Replace them before launch so the imagery does not
promise an amenity that is not planned.

## About page

All About imagery is **TEMP**: existing pool-free placeholders re-used in the slot whose moment
they suit best (new stock could not be downloaded in this build). No image shows the Products
Palace development. Final photography should show people and everyday life, ideally Nigerian
households, more than architecture. Every frame uses `object-fit: cover`.

| ID | Section | Temporary asset | Intended emotional message | Required final asset | Recommended size | Ratio (frame) | Positioning | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `about-hero` | Hero banner (darkened ≈ 50 %, text on the left) | `expertise/film-poster.jpg` | Home as the place that gives something back: calm, warm, unhurried | A lived-in living room in warm evening light, or someone arriving home and setting their bag down; quiet left third for the headline | 2400 × 1350 | ≈ 2.2 : 1 desktop (1440 × 666), ≈ 0.95 : 1 phone | `center 60%`; keep the subject in the right two-thirds | TEMP (also used on the homepage) |
| `about-story` | Our story, image 718 × 700 | `hero/hero-01.jpg` | The day letting go: a home with the lights already on | A home at dusk, lights on inside, or the moment at the front door | 1500 × 1460 | ≈ 1 : 1 desktop; ≈ 0.6 : 1 tablet (bleeds right); ≈ 1 : 1 phone (full-bleed 400 px) | `40% center` | TEMP (also the first homepage hero slide) |
| `about-belief` | Our belief, image 718 × 600 | `about/lifestyle-02.jpg` | Luxury as the freedom to rest | A calm bedroom or a quiet reading corner in soft light | 1440 × 1200 | 1.2 : 1 (≈ 1.05 : 1 tablet, ≈ 1 : 1 phone) | centre | TEMP (also a homepage promise card) |
| `about-promise` | Our promise, full-width dark band backdrop (decorative, under an 86 % ink tint, drifts on scroll) | `projects/project-03.jpg` | Neighbourliness and a safe, settled street | Homes or a quiet street at dusk; detail matters little under the tint, so avoid bright skies | 2400 × 1600 | ≈ 1.6 : 1 desktop band (≈ 1440 × 925); ≈ 0.25 : 1 phone (drawn 20 % taller) | centre | TEMP (also a homepage promise card) |
| `about-people-building` | The lives: the one who is building | `process/step-02.jpg` | Focus and calm: a private workshop for ambition | A professional at a desk by a window at home, early morning | 1100 × 880 | 1.25 : 1 desktop sticky frame (502 × 400); ≈ 1.2–2 : 1 inline below 1200 px | `center 30%` | TEMP (also on the homepage) |
| `about-people-newlyweds` | The lives: the newlyweds | `about/lifestyle-03.jpg` | Evenings that belong to the two of them | A couple cooking together on a Friday night | 1100 × 880 | as above | centre | TEMP (shows only a kitchen, no people) |
| `about-people-family` | The lives: the growing family | `process/step-04.jpg` | Safe play, childhood memories close to home | A child on a bicycle in a safe shared space, parents nearby | 1100 × 880 | as above | centre | TEMP (shows a suburban house) |
| `about-people-arrived` | The lives: the family that has arrived | `projects/project-05.jpg` | Gathering generations; the reward of years of work | Three generations around a table at home | 1100 × 880 | as above | centre | TEMP (shows architecture only) |
| `about-first-address` | Our first address, image 718 × 600 | `serenovaImages.facade` (see **Serenova**) | A real place being planned | — | — | 1.2 : 1 frame (master 1.91 : 1, cropped at the sides) | centre | SUPPLIED render, captioned "Serenova. Design visualisation, not a photograph." |

The households' images double as the sticky desktop frame, so they need to work at 1.25 : 1 and
when cropped wider on tablets. Replace them by editing `aboutPeopleImages` in `src/content/assets.ts`.

## Serenova

**Brochure PDF: MISSING.** No approved Serenova brochure was found in the repository, and no PDF
is added to the asset manifest. Do not point the email at a project image or an unapproved file.
Upload the approved PDF to its final HTTPS host, then configure `SERENOVA_BROCHURE_URL` as
described in [`docs/brochure-email-setup.md`](docs/brochure-email-setup.md). The request endpoint
will not send until this value is valid.

Supplied by Products Palace (Dec 2026) in `public/assets/serenova/` (the folder name is lower-case
on disk; URLs must match it). **Every file is an architectural render or interior design
visualisation, not a photograph**: wherever one is shown, the page labels it ("Design
visualisation", or the note "Design visualisations of the planned development. Final homes,
finishes and landscaping may differ."). The exterior renders show the name "Serenova Heights" on
the entrance signage; the site uses "Serenova" (name to confirm, see `docs/serenova-content.md`).

**Masters are never modified, renamed or moved.** The site serves WebP derivatives from
`public/assets/serenova/web/`, made by `scripts/serenova-derivatives.py` (Pillow): resized to
640 / 1080 / 1600 px wide (or the master's width when narrower), never cropped or upscaled, WebP
quality 80. Registry: `serenovaImages` in `src/content/assets.ts` (`srcSet` + a `sizes` hint at
each use; only the hero loads eagerly, and it is preloaded in `projects/serenova/index.html`).
Weight fell from 2.2–3.2 MB (PNG) or 0.2–1 MB (JPEG) per master to 14–330 KB per derivative.

Every image was inspected visually before it was assigned; filenames were not trusted (three
describe "a man on a balcony", but the subject is the facade).

### In use

| Registry key (`serenovaImages.`) | Master file | Web files | Size | Category | Page · section | Intended experience | Alt text (abridged) | Optimisation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `evening` | `Evening balcony with standing man-3.png` | `web/exterior-evening-{640,1080,1600}.webp` | 1735 × 906 | Exterior render, dusk | Serenova · **hero** and gallery; homepage · feature strip ("Coming home") | Returning home after a demanding day, lights already on | "…Serenova at dusk: the residences lit warmly from within…" | WebP ×3; eager, preloaded, `fetchpriority=high` on the hero only |
| `entranceCorner` | `Serenova Heights Limestone Entrance View-6.png` | `web/exterior-entrance-corner-*.webp` | 1448 × 1086 | Exterior render, entrance | Homepage · **featured project** stage | A real place: the first proof | "…looking up at a Serenova residence block above its limestone entrance" | WebP ×3, lazy |
| `green` | `Serenova Heights Limestone Entrance Panorama-2.png` | `web/exterior-green-*.webp` | 1734 × 907 | Exterior render, panorama with people | Projects · **portfolio card**; Serenova · gallery | Belonging; neighbours outdoors | "…seen across a green, with people walking and resting on benches" | WebP ×3, lazy |
| `aerialEstate` | `Serenova Heights, Tropical Urban Living-1.png` | `web/aerial-estate-*.webp` | 1536 × 1024 | Aerial render | Projects · **hero** (under a 60 % tint); homepage · strip ("From above"); `og-projects.jpg` | The whole community at once: a chapter beginning | "Aerial … the three Serenova residence blocks along a landscaped road…" | WebP ×3; eager and preloaded on the Projects hero |
| `entrancePortal` | `Serenova Heights Entrance Portal-1.png` | `web/exterior-entrance-portal-*.webp` | 1734 × 907 | Exterior render, arrival | Serenova · **Welcome** | The gate closes, the noise fades | "…the limestone entrance … two residents walking home…" | WebP ×3, lazy |
| `aerialStreet` | `Serenova Heights Aerial Property View-2.png` | `web/aerial-street-*.webp` | 1735 × 906 | Aerial render | Serenova · **Project summary**; gallery | Orientation: the shape of the place | "Aerial … a residence block and its entrance beside a tree-lined road" | WebP ×3, lazy |
| `corner` | `Daytime estate corner with realistic scale-7.png` | `web/exterior-corner-*.webp` | 1448 × 1086 | Exterior render, residence block | Serenova · **Architecture and design** (edge-bleed frame, drifts on scroll); gallery | Considered design; room to breathe | "…a Serenova residence block from the street corner…" | WebP ×3, lazy |
| `entranceDrive` | `Serenova Heights Limestone Entrance-5.png` | `web/exterior-entrance-drive-*.webp` | 1734 × 907 | Exterior render, drive and covered parking | Serenova · **Life at Serenova** (sticky frame); gallery | An easier arrival | "…the drive into Serenova … covered parking beneath the residences" | WebP ×3, lazy |
| `facade` | `Man enjoying the balcony view-1.png` | `web/exterior-facade-*.webp` | 1735 × 906 | Exterior render, day | Serenova · gallery; About · **Our first address** | Everyday life on the balconies | "…the Serenova facade by day…" | WebP ×3, lazy |
| `doubleHeight` | `image_13.jpeg` | `web/interior-double-height-*.webp` | 1518 × 1036 | Interior render, living room and stair | Homepage · strip ("Inside"); Serenova · gallery | Two-level family living | "…a double-height living room with a staircase…" | WebP ×3, lazy |
| `kitchen` | `image_05.jpeg` | `web/interior-kitchen-*.webp` | 1504 × 1046 | Interior render, kitchen | Serenova · **Residences**, two-bedroom tab (illustrative); gallery | Friday dinners made together | "…a bright kitchen with an island…" | WebP ×3, lazy |
| `livingStair` | `image_07.jpeg` | `web/interior-living-stair-*.webp` | 1535 × 1024 | Interior render, living room and stair | Serenova · **Residences**, three-bedroom tab (illustrative) | Conversations that carry on after dinner | "…a living room beside an open staircase…" | WebP ×3, lazy |
| `diningLiving` | `image_02.jpeg` | `web/interior-dining-living-*.webp` | 1537 × 1023 | Interior render, dining | Serenova · **Residences**, four-bedroom tab (illustrative) | The table where generations gather | "…a dining table for six…" | WebP ×3, lazy |
| `living` | `image_06.jpeg` | `web/interior-living-*.webp` | 1517 × 1037 | Interior render, living room | Serenova · **closing**; gallery | The evening at home you are working towards | "…deep sofas, warm wood shelving and soft cove lighting" | WebP ×3, lazy |
| `diningKitchen` | `image_08.jpeg` | `web/interior-dining-kitchen-*.webp` | 1520 × 1035 | Interior render | Serenova · gallery | Shared meals | "…a dining table in front of a glazed kitchen…" | WebP ×3, lazy |
| `diningStair` | `image_10.jpeg` | `web/interior-dining-stair-*.webp` | 1537 × 1023 | Interior render | Serenova · gallery | Everyday family rooms | "…a wooden dining table near the staircase…" | WebP ×3, lazy |
| `bedroomLight` | `image_04.jpeg` | `web/interior-bedroom-light-*.webp` | 1536 × 1024 | Interior render, bedroom | Serenova · gallery | Rest | "…a calm bedroom with sheer curtains…" | WebP ×3, lazy |
| `bedroomArt` | `image_03.jpeg` | `web/interior-bedroom-art-*.webp` | 1520 × 1035 | Interior render, bedroom | Serenova · gallery | Privacy | "…an upholstered headboard wall, a reading chair and framed artwork" | WebP ×3, lazy |
| `dressing` | `image_01.jpeg` | `web/interior-dressing-*.webp` | 1536 × 1024 | Interior render, dressing area and en-suite | Serenova · gallery | Unhurried mornings | "…a dressing area with lit wardrobes leading to an en-suite bathroom" | WebP ×3, lazy |
| (social) | `Evening balcony with standing man-3.png` | `web/og-serenova.jpg` | 1200 × 627 | Open Graph image | `projects/serenova/` `og:image` | — | — | JPEG q82; same ratio as the master, no crop |
| (social) | `Serenova Heights, Tropical Urban Living-1.png` | `web/og-projects.jpg` | 1200 × 627 | Open Graph image | `projects/` `og:image` | — | — | JPEG q82; centre-cropped to 1.91 : 1 |

Full alt texts are in `src/content/assets.ts`; each begins "Design visualisation…", "Aerial
design visualisation…" or "Interior design visualisation…".

The residence tabs use interior scenes that suit each story; **none is confirmed to show that
residence type**, so that frame is captioned "Illustrative of the intended feel, not of a
specific residence type". Set `imageIsOfResidence: true` on a residence only for an image
confirmed to show it. No image shows the padel court, the play area or the boys' quarters, so
those amenities have no image of their own.

### Not used, and why

| Master file | Reason |
| --- | --- |
| `Serenova Heights limestone entrance-3.png` | Near-duplicate of `Entrance Portal-1` (mean pixel difference 4.9 / 255) |
| `Steep Upward View of Modern Architecture-8.png` | Near-duplicate of `Limestone Entrance View-6` (6.5 / 255) |
| `Man on balcony in daylight-2.png` | Near-duplicate of `Man enjoying the balcony view-1` (2.9 / 255) |
| `image_14.jpeg` | Smaller re-save of `Serenova Heights, Tropical Urban Living-1.png` (0.5 / 255) |
| `image_11.jpeg` (kitchen), `image_12.jpeg` (bedroom) | Their windows show hills and valleys, which could mislead about the setting before the location is confirmed |
| `image_09.jpeg` (dressing corridor) | Very close to `image_01`, and it features a recognisable designer collectible figure |

### Still needed

Floor plans, residence-specific interiors, the padel court, the play area, the boys' quarters, a
site plan, and photography once anything is built. None were supplied, and none were drawn or
generated.
