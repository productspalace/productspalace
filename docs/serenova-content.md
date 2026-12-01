# Serenova and the project pages: content

The project experience: the homepage feature, the Projects page (`/projects/`) and the Serenova
page (`/projects/serenova/`). The copy lives in code; this document explains it and tracks what is
still unconfirmed. If the two disagree, the code is current.

| What | Where |
| --- | --- |
| Serenova's facts, copy, images and SEO | `src/content/projects/serenova.ts` |
| Project data shape (every field, which are optional) | `src/content/projects/types.ts` |
| Project registry (published, featured, order) | `src/content/projects/index.ts` |
| Projects page copy | `src/content/projects-page.ts` |
| Labels shared by every development page | `src/content/project-page.ts` |
| Homepage feature framing | `firstAddress` in `src/content/home.ts` |
| Images | `serenovaImages` in `src/content/assets.ts`; `/asset-manifest.md` ("Serenova") |
| Layout reference | `docs/projects-reference-audit.md` |
| Voice rules | `docs/brand-voice.md` |

## Sources and what they establish

- **Products Palace Brand Story** (via `docs/brand-voice.md` §13): a planned pilot development of
  two, three and four-bedroom maisonettes, each with boys' quarters, a padel court, a children's
  play area, generous parking, and a secure, managed community.
- **Project brief (Dec 2026):** Products Palace currently has one development, Serenova; it is the
  current development, and the supplied images are Serenova's.
- **Conclusion used on the site:** Serenova is the pilot development the brand story describes
  (it is the only development, and the site already called the pilot "our first address"). Its
  planned features are therefore the brand story's. This is an inference from the two sources,
  listed below for confirmation.
- No other Serenova documentation exists in the repository.

**Planned means planned.** Every home and amenity is written as planned ("will", "planned",
"we are planning"), never as built or available. A "Planned" status appears on the homepage
feature, the Projects card, the hero fact bar, the summary and every amenity.

## Imagery

All supplied images are renders. Every page that shows them says so: a "Design visualisation"
caption on single images, and "Design visualisations of the planned development. Final homes,
finishes and landscaping may differ." on the gallery, the homepage feature and wherever several
appear together. Residence images are captioned as illustrative, not type-specific. No image is
used for an amenity it does not show. Details: `/asset-manifest.md`.

## Homepage: "Our first address" (`#first-address`, `NewsSection.tsx`)

Replaces the three placeholder planned-feature cards. Keeps its anchor and its place in the story
(trust, after the 7:15 pm moment), and takes the reference's featured-project stage.

- **Kicker:** Our developments · **H2:** Places to Live. **Room to Become.**
- **Intro:** Every Products Palace development begins with a simple belief: home should give you
  more of the life you’ve worked so hard to build.
- **Link:** Explore our developments → `/projects/`
- **Stage:** image chip *Our first address*; panel *Featured development*, status *Planned*, H3
  *Serenova*, the project description, details (Residences: two, three and four-bedroom
  maisonettes · Status: Planned), CTA *Explore Serenova* → `/projects/serenova/`, and the
  visualisation note.
- **Strip:** three renders (Coming home · Inside · From above), each opening the Serenova page.
- **Feeling:** "This is real, and it is coming."

## Projects page (`/projects/`)

| # | Section | Copy | Purpose |
| --- | --- | --- | --- |
| 1 | Hero | *Our developments* / **Every great chapter begins somewhere.** / We create places where ambition has room to grow, families find space to flourish, and everyday life becomes something worth coming home to. | Aspiration |
| 2 | How we plan | **We Begin With the People Who Will Live There** + two paragraphs; principles *Peace* (A gate that closes gently behind you), *Room to grow* (Homes for every season of life), *Belonging* (Neighbours who become friends) | The philosophy: the building follows the life |
| 3 | Portfolio | *The portfolio* / **Our First Address** (becomes **Our Developments** once two are published) / Where everything we believe about home becomes something you can walk through and live in. One featured Serenova card: status, name, description, residences, type, status, *Explore Serenova* | Discovery |
| 4 | Closing | **The Life You’re Building Deserves a Place of Its Own** / Register your interest and be among the first to hear as our developments take shape. / *Register your interest* (→ footer form) · *Discover Serenova* · tagline | Action |

## Serenova page (`/projects/serenova/`)

| # | Section | Headline | Purpose / feeling |
| --- | --- | --- | --- |
| 1 | Hero | *The first address by Products Palace* / **Serenova** / *Come home to a fuller life.* / Planned for quieter evenings, meaningful connections and everything you are working towards. CTAs *Register your interest*, *Discover Serenova*. Fact bar: 2 · 3 · 4 Bedroom maisonettes · Boys’ quarters With every home · Padel court And a play area · Planned Development status | "I want to come home like that." |
| 2 | Welcome | *Welcome to Serenova* / **A Home That Gives Something Back** | Connection: the first physical expression of the brand's philosophy, written as a scene the visitor pictures ("Picture leaving the demands of the day behind…"), never as though residents already live there |
| 3 | Development summary | *At a glance* / **Development Summary**: Development · Project type (managed residential community) · Residences · With every home (individual boys’ quarters) · Planned amenities · Status (Planned, our pilot development) | Facts, kept apart from the storytelling. No location, price, units, sizes or dates |
| 4 | Residences | *The residences* / **Room for Every Chapter of Life**; tabs: *A place to begin together.* (two bedrooms, for a first home together) · *Space for life to grow.* (three, a growing family) · *Together, across generations.* (four, generations together). Note: floor plans and sizes will be shared once confirmed | Imagination: the visitor finds their season of life |
| 5 | Architecture and design | *Architecture and design* / **Designed Around the Rhythm of Life**: Together, and apart (a maisonette gives living and sleeping their own floors) · A room for what you are building · Help close by, privacy kept · Room for the whole family. Note: materials, finishes and plans to follow | Understanding. Each principle is written feature → benefit → outcome → everyday life, from confirmed features only. No materials, ratings or technologies are claimed |
| 6 | Life at Serenova | *Life at Serenova* / **More Reasons to Come Home**: A game that becomes a friendship (padel) · Let childhood unfold (play area; no safety guarantee) · Peace of mind begins at home (managed community; an intention, not a guarantee) · An easier end to a long day (parking) · Support, with space for privacy (boys’ quarters; the help has a space of their own) | Belonging. Each amenity marked *Planned* |
| 7 | Gallery | *Gallery* / **Picture Serenova**, 14 renders, lightbox | Picture it |
| 8 | Closing | **Picture the Evenings Ahead** / Register your interest and we’ll share Serenova’s details as they are confirmed: the location, the homes in full and the timeline. *Register your interest* · *All developments* | Action |

Sections not shown because their data does not exist yet: location / neighbourhood, brochure
button, floor plans, residence specifications, previous / next and other developments (they
appear automatically once a second development is published).

**Not adopted from the reference:** prices, unit counts, "limited units", distances, a map, an
agent's phone number and the auto-opening enquiry modal (brand voice: invite, don't push).

## Pending confirmation

Nothing in this table appears in the interface. Add each to `serenova.ts` once confirmed.

| Item | Field | Status |
| --- | --- | --- |
| Serenova is the pilot development described in the brand story | Copy across the site ("our pilot development") | INFERRED, please confirm |
| Official name: "Serenova" or "Serenova Heights" (the renders' signage) | `name`, all copy | CONFIRM |
| Location / address (the renders show a city skyline; nothing is stated) | `location` | PENDING; no location UI renders until set |
| Number of homes, availability | none | PENDING; never shown |
| Prices, payment plans | none | PENDING; never shown |
| Residence floor areas, levels, floor plans | `residences.items[].specifications`, `floorPlan` | PENDING |
| Whether every residence type has its own boys’ quarters ("individual") | Residences, amenities | From the brief; confirm |
| How the community will be managed and secured | Amenity *Peace of mind begins at home* | From the brand story; confirm |
| Timeline, construction start, completion, handover | none | PENDING; never shown |
| Approvals, title, consultants, partners | none | PENDING; never shown |
| Brochure (PDF) | `brochure` | PENDING; the button renders once set |
| Whether the interiors show a specific residence type | `imageIsOfResidence` | Not stated; captioned as illustrative |
| Production domain (canonical and `og:url`) | `projects/index.html`, `src/partials/project-head.html` | PLACEHOLDER |
| Register-interest backend | `SiteFooter.tsx` | No submission endpoint yet (unchanged) |
