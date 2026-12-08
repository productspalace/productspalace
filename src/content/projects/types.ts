/**
 * Shape of a Products Palace development. One file per project in this folder,
 * registered in ./index.ts. The listing page, the homepage feature and the project
 * page all render from this data, so a new development needs no new components.
 *
 * Every optional field is optional on purpose: a section whose data is missing is not
 * rendered (no empty headings, no "TBC" in the interface). Unconfirmed facts are
 * left out and tracked in the project's content doc instead (docs/serenova-content.md).
 *
 * This module (and ./index.ts) is also read by vite.config.ts to create each project
 * page and its metadata, so it must not import ../site.ts (which reads import.meta.env).
 */
import type { ImageAsset } from '../assets.ts'

/** Where a development stands, when a status is displayed. */
export type ProjectStatus = 'in-development' | 'available' | 'completed'

/** A short fact: the hero's fact bar, the summary card. */
export type ProjectFact = {
  label: string
  value: string
  /** Optional supporting line under the value. */
  note?: string
}

export type Residence = {
  id: string
  /** e.g. "Two-bedroom maisonette". */
  name: string
  /** Short tab label, e.g. "2 bedrooms". */
  shortName: string
  bedrooms: number
  /** The season of life it is designed around (brand story households). */
  season: string
  headline: string
  text: string
  /** What the home makes possible, in a few words. */
  gives?: string
  /**
   * A scene that suits the copy. Only set an image that truly shows this residence type
   * when `imageIsOfResidence` is true; otherwise the page captions it as illustrative.
   */
  image?: ImageAsset
  imageIsOfResidence?: boolean
  /** Confirmed specifications only (floor area, levels…). None are confirmed yet. */
  specifications?: ProjectFact[]
  /** Floor plan, once supplied. Never drawn or invented. */
  floorPlan?: ImageAsset
}

/** An amenity, written as the life it makes possible. */
export type Amenity = {
  id: string
  /** The plain fact: "A padel court". */
  name: string
  /** The life it supports: "A game that becomes a friendship." */
  headline: string
  text: string
  /** Only set when the image genuinely shows this amenity. */
  image?: ImageAsset
}

/** A design intention, written feature → benefit → outcome → everyday life. */
export type DesignPrinciple = {
  title: string
  text: string
}

export type ProjectSeo = {
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  /** Social preview image (root-relative). */
  ogImage: string
}

export type Project = {
  id: string
  /** URL segment: /projects/<slug>/ */
  slug: string
  name: string
  /** Unpublished projects are built into nothing and listed nowhere. */
  published: boolean
  /** Shown on the homepage feature. The first published featured project is used. */
  featured?: boolean
  /** Optional development status; omit when no status badge or row should be shown. */
  status?: ProjectStatus
  /** Optional human wording for the status. */
  statusLabel?: string
  /** e.g. "Residential community". */
  type?: string
  /** Leave undefined until confirmed. Nothing location-related renders without it. */
  location?: { label: string; detail?: string }

  /** One line for cards and previews. */
  summary: string
  /** Short emotional description (listing card, homepage). */
  description: string
  /** The homes in one line, e.g. "Two, three and four-bedroom maisonettes". */
  residenceSummary?: string
  /** Hero kicker, e.g. "A residential experience by Products Palace". */
  kicker: string
  /** Hero line under the name. */
  headline: string
  /** Hero supporting sentence. */
  intro: string

  images: {
    /** Homepage feature (and the listing card when `card` is not set). */
    featured: ImageAsset
    /** Listing card, when a wider composition suits it better than `featured`. */
    card?: ImageAsset
    /** Project page hero (preloaded). */
    hero: ImageAsset
    /** Supporting images on the homepage feature, each with a short label. */
    previews?: { label: string; image: ImageAsset }[]
    gallery?: ImageAsset[]
  }
  /** Caption shown wherever the images are renders (e.g. "Design visualisations…"). */
  imageNote?: string

  /** Hero fact bar. Confirmed facts only. */
  facts?: ProjectFact[]

  story?: {
    kicker: string
    title: string
    /** Word(s) of `title` set in the accent colour (must appear in the title). */
    highlight?: string
    paragraphs: string[]
    image: ImageAsset
    imageCaption?: string
  }

  summaryCard?: {
    kicker: string
    title: string
    intro?: string
    facts: ProjectFact[]
    image?: ImageAsset
  }

  residences?: {
    kicker: string
    title: string
    intro: string
    items: Residence[]
    /** Caption for illustrative (not type-specific) imagery. */
    imageNote?: string
    /** What is still to come (plans, sizes). */
    note?: string
  }

  architecture?: {
    kicker: string
    title: string
    intro: string
    principles: DesignPrinciple[]
    image: ImageAsset
    imageCaption?: string
    note?: string
  }

  lifestyle?: {
    kicker: string
    title: string
    intro: string
    amenities: Amenity[]
    /** Shown beside the list when no amenity has its own image. */
    image?: ImageAsset
    imageCaption?: string
  }

  galleryCopy?: { kicker: string; title: string; note?: string }

  closing?: {
    /** Short label above the title, e.g. "Make room for what matters". */
    kicker?: string
    title: string
    text: string
    image: ImageAsset
  }

  /** Downloadable brochure. Renders a button only when set. */
  brochure?: { label: string; href: string }

  /** The enquiry action. Its button opens the shared enquiry dialog with this project selected. */
  enquiry: {
    label: string
    /** Supporting line near the call to action. */
    note?: string
  }

  seo: ProjectSeo
}
