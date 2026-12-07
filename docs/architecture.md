# Architecture

Vite 8 + React 19 + TypeScript, Tailwind CSS v4, GSAP 3 (ScrollTrigger, SplitText) and Lenis.
No router library: the site is a **multi-page build**, like the reference site.

## Pages and routing

| Page | URL | HTML entry | React page |
| --- | --- | --- | --- |
| Home | `/` | `index.html` (`<body data-page="home">`) | `src/pages/HomePage.tsx` |
| About | `/about/` | `about/index.html` (`<body data-page="about">`) | `src/pages/AboutPage.tsx` |
| Projects | `/projects/` | `projects/index.html` (`<body data-page="projects">`) | `src/pages/ProjectsPage.tsx` |
| A development | `/projects/<slug>/` (today only `/projects/serenova/`) | `projects/<slug>/index.html` (`<body data-page="project" data-project="<slug>">`) | `src/pages/ProjectPage.tsx` (one template for every development) |

- Every page is its own HTML document. Both load the same script (`src/main.tsx`), which reads
  `data-page` (via `src/lib/page.ts`) and renders that page inside the shared shell (`src/App.tsx`:
  loader, header, footer, scroll-to-top, cursor).
- **Why not client-side routing:** the reference navigates between pages with full loads and
  replays its loader each time. Separate documents also give each page static `<title>`,
  description and Open Graph tags that crawlers and link previews can read without running
  JavaScript, and direct URLs, refresh and back/forward work natively. It needs no extra
  dependency.
- `vite.config.ts` lists the pages (`build.rollupOptions.input`). Two small plugins live there:
  - `html-partials` replaces `<!-- @partial name -->` with `src/partials/name.html`. The shared head
    (favicon, viewport, critical loader CSS, fonts) and the loader markup are written once.
  - `page-trailing-slash` redirects `/about` → `/about/` (also `/projects` and every
    `/projects/<slug>`) in `vite` and `vite preview`, so the dev server's fallback never serves the
    homepage for them.
- **Hosting:** serve `dist/` as static files. The host must serve `about/index.html` for `/about/`
  (likewise `projects/index.html`, `projects/<slug>/index.html`) and should redirect `/about` to
  `/about/`. No SPA rewrite is needed. The Serenova brochure request adds a server function at
  `api/brochure-request.ts`, so the deployment for that feature must also run Vercel Functions;
  `vercel.json` selects Vite and `dist/` as the static output. A static-only host will not run the
  endpoint and needs its own function adapter.

### Adding a page

1. Create `<page>/index.html` (copy `about/index.html`; change `data-page`, title, meta, preload).
2. Add it to `pages` in `vite.config.ts`, to `PageId` and `routes` in `src/content/site.ts`, and to
   the `pages` map in `src/main.tsx` (and `currentPage` in `src/lib/page.ts`).
3. Put its copy in `src/content/<page>.ts` and its sections in `src/components/<page>/`.

## Projects

Projects are data, not pages. `src/content/projects/` holds one file per project
(`serenova.ts`), their shared type (`types.ts`) and the registry (`index.ts`: `projects`,
`publishedProjects`, `featuredProject`, `getProject`, `adjacentProjects`). Everything else
reads from there:

| Consumer | Uses |
| --- | --- |
| Homepage `#first-address` (`NewsSection.tsx`) | `featuredProject` (first published project with `featured: true`) |
| Projects page (`ProjectPortfolio`, `ProjectCard`) | `publishedProjects`: one project renders as a single featured card; two or more as the 3-column grid. No empty slots, filters or pagination |
| Project page (`src/components/project/*`) | `getProject(data-project)`; every section returns `null` when its data is missing, so optional fields never leave empty headings |
| Previous / next and other projects (`ProjectMore`) | Rendered only when more than one project is published |
| Header, mobile menu, footer | `routes.projects`, `projectRoute(slug)` in `src/content/site.ts`; *Projects* is `aria-current="page"` on `/projects/` and `"true"` on a project page (`NavLink.section`) |
| `vite.config.ts` | `publishedProjects`: adds a build input per published project, a trailing-slash redirect for it, and fills its `{{project.*}}` tokens |

**Development page metadata.** `projects/serenova/index.html` is a template: its
`<!-- @partial project-head -->` (`src/partials/project-head.html`) and `data-project` are filled at
build time from the project's `seo` and hero image (`projectTokens` in `vite.config.ts`, values
HTML-escaped). Every `projects/<slug>/index.html` is an unchanged copy of it, so crawlers still get
a static title, description, Open Graph tags and a hero preload per development.

Because `vite.config.ts` imports the registry, `src/content/projects/*` must stay free of
`import.meta.env` (do not import `../site.ts` there) and use explicit `.ts` import extensions
(the config is type-checked with `nodenext` resolution).

### Publishing a development

1. Add `src/content/projects/<slug>.ts` (copy `serenova.ts`; leave unconfirmed fields
   `undefined`, never placeholder text) and list it in `projects` in `index.ts`.
2. Copy `projects/serenova/index.html` to `projects/<slug>/index.html` unchanged. The build stops
   with a message if a published project has no page.
3. Register its images in `src/content/assets.ts` (and `/asset-manifest.md`).

Set `published: false` to keep a development out of every page and the build.

## Links, anchors and scrolling

- `src/content/site.ts` builds every cross-page link: `routes.about`, `routes.projects`,
  `projectRoute('serenova')` → `/projects/serenova/`, `homeSection('promise')`
  → `/#promise`, `onThisPage('contact')` → `#contact` (the footer's "Let’s talk about home"
  panel, on every page).
- `useAnchorScroll` (in `App`) intercepts clicks on links to the **current document** (`#x`, or
  `/#x` while on the homepage, or a link to the page itself) and scrolls with Lenis, clearing the
  fixed header. Links to other pages navigate normally. After the loader has gone it also scrolls
  to any `#hash` the page was opened with (e.g. arriving at `/#promise` from the About page).
  Targets with `tabindex` (the skip link's `<main>`) receive focus.
- Active navigation: `NavLink.page` + `ariaCurrent()` set `aria-current="page"`.
- Scroll restoration on back/forward is the browser's own.

## Enquiries (Get in Touch)

Every *Get in Touch* control opens one shared dialog on the page you are on; nothing navigates
to a form. Details, reference audit and the backend contract: docs/enquiry-and-logo-refinement.md.

- `EnquiryProvider` (`src/components/enquiry/`, mounted once in `App`) owns the dialog and gives
  `useEnquiry()` (`src/hooks/useEnquiry.ts`) its opener. `GetInTouchButton` is the trigger used
  by the header, mobile menu, footer panel (`#contact`) and every page CTA. It is a `<button>`
  with `aria-haspopup="dialog"`, not a link.
- Project context: `GetInTouchButton project="…" residence="…"` preselects the project and
  residence type. On a project page every opening defaults to that project
  (`currentProjectSlug`), so the header and footer buttons select Serenova there too.
- `GetInTouchModal` is a native modal `<dialog>` (inert page, focus kept inside, Escape), animated
  with GSAP. It takes a `setScrollLocked` lock, which is reference-counted, so the mobile menu
  can hand over to it. It carries `data-lenis-prevent`, so it scrolls when the form is taller
  than the screen. It never opens while the loader covers the page.
- `EnquiryForm` + `src/lib/enquiry.ts`: validation, payload and submission. It shows success
  only when `VITE_ENQUIRY_ENDPOINT` answers 2xx. With no endpoint set it says the message was
  not sent.

## Serenova brochure request

- `SerenovaBrochureRequest` is mounted in the Serenova `ProjectHero` in place of the *Discover
  Serenova* hero link. It keeps the existing link-arrow styling and opens a native modal dialog.
- The dialog follows the native-dialog, Lenis scroll-lock and GSAP motion patterns used by
  `GetInTouchModal`. Native dialog behaviour provides the focus trap; Escape and backdrop clicks
  close it, and focus returns to its trigger. Motion respects reduced-motion preferences.
- `src/lib/brochure.ts` normalises and validates the name and email in the browser and is also used
  by the server for the same checks. Submission posts to `/api/brochure-request` and cannot include
  a brochure URL or sender supplied by the visitor.
- `api/brochure-request.ts` checks the request origin and size, honeypot, server-side fields and
  per-instance rate limit. It reads the brochure and approved sender from server-only environment
  variables, then calls Resend's email API with a request idempotency key. Provider internals and
  personal information are not logged. An accepted send request is not a delivery receipt.
- `src/emails/SerenovaBrochureEmail.ts` renders separate HTML and plain-text versions using the
  official logo and an email-safe table layout.
- No approved Serenova PDF exists in `public/` or the asset manifest. With no valid
  `SERENOVA_BROCHURE_URL`, the function returns a configuration error without sending. Brochure
  requests are not stored in a database and do not subscribe visitors to marketing. See
  [`brochure-email-setup.md`](brochure-email-setup.md) for provider and deployment setup.

## Loading and motion

- One loader for every page, "Coming home" (`src/partials/loader.html`, critical CSS in
  `src/partials/head.html`, exit in `src/components/layout/Loader.tsx`):
  1. Intro, pure CSS so it plays before any script arrives: on a stone-50 field the official logo
     rises into a mask window (0.05–0.85 s), a brass hairline draws beneath it (0.3–1 s) and the
     tagline settles (0.45–1.1 s). The logo is deliberately small: 128 px wide on phones, 160 px
     from 768 px (it was 260 px until Dec 2026).
  2. Exit, a GSAP timeline that starts once `window.load` has fired (capped at 3.5 s) and the intro
     has played (capped at 1.6 s): the composition lifts away, then two arched doorways (evenodd
     `clip-path`, sized to just clear the viewport) open from the bottom edge, the light front
     layer and then a deep espresso one. The hero settles from scale 1.04, and `onExit` (page
     entrances, `useRevealOnScroll`) fires as the second doorway opens.
  - Scroll is locked (`setScrollLocked`) until the hand-off; `scrollbar-gutter: stable` stops the
    page shifting when it unlocks.
  - Later page loads in the same tab (`sessionStorage` `pp:arrived`, read by an inline script in
    head.html before paint) skip the intro and leave as soon as the page is ready, 1.3× faster.
  - `prefers-reduced-motion`: no intro motion, the loader fades out in 0.3 s.
  - A failed logo request hides the image; a CSS failsafe hides the loader after 10 s if scripts
    never run.
- `useRevealOnScroll(entered)` starts the `data-reveal` entrances only once the loader has left,
  so each page's hero animates in view. Variants: `up`, `right`, `mask` (image frames).
- GSAP effects are wrapped in `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` and
  cleaned up by `useGSAP`. Lenis is disabled for reduced motion.

## Source layout

```text
index.html, about/index.html     page entries (static metadata)
projects/index.html              Projects page entry
projects/<slug>/index.html       project page entries (copies of one template)
scripts/serenova-derivatives.py  WebP derivatives of the supplied Serenova images (Pillow)
vite.config.ts                   pages, html partials, trailing-slash redirect
src/
  main.tsx                       picks the page for this document
  App.tsx                        shared shell (+ EnquiryProvider)
  partials/                      head.html, loader.html, project-head.html (injected at build)
  pages/                         HomePage, AboutPage, ProjectsPage, ProjectPage (section order only)
  components/
    layout/                      SiteHeader, MobileMenu, SiteFooter, Loader, ScrollTopButton, CustomCursor
    enquiry/                     EnquiryProvider, GetInTouchModal, EnquiryForm, GetInTouchButton
    ui/                          Logo, Icon, AssetImage, SectionHeading, CarouselNav, SocialRail
    home/                        homepage sections
    about/                       About sections
    projects/                    Projects page sections + ProjectCard
    project/                     project page sections (one template), SerenovaBrochureRequest
  content/
    site.ts                      routes, anchors, navigation, socials, contact
    footer.ts                    footer copy and link groups (renders only confirmed contact details)
    brand.ts                     reused brand messages (tagline, promises)
    home.ts, about.ts            page copy
    projects-page.ts             Projects page copy
    project-page.ts              labels shared by project pages
    enquiry.ts                   Get in Touch dialog copy, project and residence options
    projects/                    one file per project + types + registry
    assets.ts                    every image / film reference
  hooks/                         useAnchorScroll, useRevealOnScroll, useScrolledPast, useSnapTrack, useEnquiry
  emails/                        SerenovaBrochureEmail (HTML + plain text)
  lib/                           gsap.ts, smooth-scroll.ts, page.ts, reveal.ts, enquiry.ts, brochure.ts
  styles/                        theme.css (tokens), base.css, utilities.css, motion.css
api/                             Vercel Functions (brochure-request.ts)
```

The project keeps content in `src/content/*.ts` (not `constants/*.js`) and styles in `src/styles/`
(not `lib/index.css`); new work follows those existing conventions. `.env.example` documents the
server-only brochure variables; `.env.local` is ignored. The endpoint does not persist leads.
