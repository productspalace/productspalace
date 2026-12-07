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
- **Conclusion used on the site:** Serenova is the pilot development the brand story describes,
  so its planned features are the brand story's. This is an inference from the two sources,
  listed below for confirmation.

**Positioning (Dec 2026).** Serenova is presented as a residential project with its own identity,
not as Products Palace's first, pilot or inaugural development. The project page, its metadata,
the homepage feature and the Projects page describe the place and the life it is planned for, and
never its position in the portfolio. The brand philosophy is carried by the experiences on the
page, not by the company's origin story. The About page and the footer still use the brand
story's "our first address" framing (see *Pending confirmation*).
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

- **Kicker:** Our projects · **H2:** Places to Live. **Room to Become.**
- **Intro:** Every Products Palace development begins with a simple belief: home should give you
  more of the life you’ve worked so hard to build.
- **Link:** Explore all projects → `/projects/`
- **Stage:** image chip *Serenova* (the featured project's name); panel *Featured project*, status *Planned*, H3
  *Serenova*, the project description, details (Residences: two, three and four-bedroom
  maisonettes · Status: Planned), CTA *Explore Serenova* → `/projects/serenova/`, and the
  visualisation note.
- **Strip:** three renders (Coming home · Inside · From above), each opening the Serenova page.
- **Feeling:** "This is real, and it is coming."

## Projects page (`/projects/`)

| # | Section | Copy | Purpose |
| --- | --- | --- | --- |
| 1 | Hero | *Our projects* / **Every great chapter begins somewhere.** / We create places where ambition has room to grow, families find space to flourish, and everyday life becomes something worth coming home to. | Aspiration |
| 2 | How we plan | **We Begin With the People Who Will Live There** + two paragraphs; principles *Peace* (A gate that closes gently behind you), *Room to grow* (Homes for every season of life), *Belonging* (Neighbours who become friends) | The philosophy: the building follows the life |
| 3 | Portfolio | *The portfolio* / **Featured Project** (becomes **Our Projects** once two are published) / Planned around the lives of the people who will call it home. One featured Serenova card: status, name, description, residences, type, status, *Explore Serenova* | Discovery |
| 4 | Closing | **The Life You’re Building Deserves a Place of Its Own** / Get in touch and be among the first to hear as our projects take shape. / *Get in Touch* (→ enquiry dialog) · *Discover Serenova* · tagline | Action |

## Serenova page (`/projects/serenova/`)

| # | Section | Headline | Purpose / feeling |
| --- | --- | --- | --- |
| 1 | Hero | *A residential experience by Products Palace* / **Serenova** / *Where life finds its balance.* / Homes planned for quieter moments, meaningful connections and the freedom to live life on your own terms. CTAs *Get in Touch* (dialog, Serenova selected), *Download Brochure* (request dialog). Fact bar: 2 · 3 · 4 Bedroom maisonettes · Boys’ quarters With every home · Padel court And a play area · Planned Project status | "I want to come home like that." |
| 2 | Welcome | *Welcome to Serenova* / **A Place to Live More Meaningfully**: what makes a home meaningful (space to think, room to grow, moments to share, freedom to step away); privacy, connection and comfort in balance; "the life you are becoming" | Connection: Serenova introduced on its own terms, never through the company's history, and never as though residents already live there |
| 3 | Project summary | *At a glance* / **Project Summary**: Project · Project type (managed residential community) · Residences · With every home (individual boys’ quarters) · Planned amenities · Status (Planned) | Facts, kept apart from the storytelling. No location, price, units, sizes or dates |
| 4 | Residences | *The residences* / **Room for Every Chapter**; tabs: *Space to begin.* (two bedrooms, for new beginnings: privacy, independence, ambition) · *Room to grow.* (three, a growing family) · *Together, across generations.* (four, generations together). Note: floor plans and sizes will be shared once confirmed | Imagination: the visitor finds their season of life |
| 5 | Architecture and design | *Architecture and design* / **Considered Design. Meaningful Living.** (rest, focus, connection, individuality): Together, and apart (a maisonette gives living and sleeping their own floors) · A room for what you are building · Help close by, privacy kept · Room for the whole family. Note: materials, finishes and plans to follow | Understanding. Each principle is written feature → benefit → outcome → everyday life, from confirmed features only. No materials, ratings or technologies are claimed |
| 6 | Life at Serenova | *Life at Serenova* / **The Beauty of Everyday Living**: A game that becomes a friendship (padel) · Let childhood unfold (play area; no safety guarantee) · Your own space. A shared sense of belonging. (managed community: privacy and belonging; an intention, not a guarantee) · An easier end to a long day (parking) · Support, with space for privacy (boys’ quarters; the help has a space of their own) | Belonging. Each amenity marked *Planned* |
| 7 | Gallery | *Explore Serenova* / **Imagine Life Here**, 14 renders, lightbox | Picture it |
| 8 | Closing | *Make room for what matters* / **Your Life. Your Space. Your Serenova.** / Discover a place planned around the way you want to live, the people you want close and the moments you want more of. Get in touch and we’ll share Serenova’s details as they are confirmed. *Get in Touch* (dialog, Serenova selected) · *All projects* | Action |

Community and belonging are carried by the welcome and the managed-community amenity rather than
a separate section. Sections not shown because their data does not exist yet: location /
neighbourhood ("Closer to what matters" once a location is confirmed), the approved brochure
PDF, floor plans, residence specifications, previous / next and other projects (they appear
automatically once a second project is published). The brochure request UI is present, but the
server will not send email until the approved PDF URL and Resend settings are configured.

**Not adopted from the reference:** prices, unit counts, "limited units", distances, a map, an
agent's phone number and the auto-opening enquiry modal (brand voice: invite, don't push).

## Pending confirmation

Nothing in this table appears in the interface. Add each to `serenova.ts` once confirmed.

| Item | Field | Status |
| --- | --- | --- |
| Serenova is the pilot development described in the brand story | Source of its planned features; no longer stated on the project page | INFERRED, please confirm |
| "Our first address" framing still on the About page (`firstAddress` in `about.ts`) and in the footer (`footer.ts`: follow fallback title and register note, shown on every page while no social link is confirmed) | `src/content/about.ts`, `src/content/footer.ts` | Out of scope of the Dec 2026 Serenova refinement; decide whether to align |
| Official name: "Serenova" or "Serenova Heights" (the renders' signage) | `name`, all copy | CONFIRM |
| Location / address (the renders show a city skyline; nothing is stated) | `location` | PENDING; no location UI renders until set |
| Number of homes, availability | none | PENDING; never shown |
| Prices, payment plans | none | PENDING; never shown |
| Residence floor areas, levels, floor plans | `residences.items[].specifications`, `floorPlan` | PENDING |
| Whether every residence type has its own boys’ quarters ("individual") | Residences, amenities | From the brief; confirm |
| How the community will be managed and secured | Amenity *Peace of mind begins at home* | From the brand story; confirm |
| Timeline, construction start, completion, handover | none | PENDING; never shown |
| Approvals, title, consultants, partners | none | PENDING; never shown |
| Brochure (PDF) | `SERENOVA_BROCHURE_URL` | MISSING; no approved PDF in the repository. The request endpoint refuses to send until configured. |
| Whether the interiors show a specific residence type | `imageIsOfResidence` | Not stated; captioned as illustrative |
| Brochure email provider, verified sender and production endpoint | `docs/brochure-email-setup.md` | PENDING external account, DNS, Vercel and environment setup |
| Production domain (canonical and `og:url`) | `projects/index.html`, `src/partials/project-head.html` | PLACEHOLDER |
| Enquiry backend | `src/lib/enquiry.ts` (`VITE_ENQUIRY_ENDPOINT`) | No submission endpoint yet |
