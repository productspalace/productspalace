/**
 * About page copy, metadata and photographic timeline configuration.
 *
 * Every photograph points to a verified local asset inside `public/assets/about/`.
 * Intrinsic dimensions match the supplied PNG files to prevent layout shift, and
 * framing overrides preserve the compositions established in the reference blueprint.
 */
import { brand } from './brand'
import { onThisPage, routes, type Link } from './site'

export type AboutChapterId =
  | 'water'
  | 'civil'
  | 'facilities'
  | 'refurbishment'
  | 'residences'
  | 'interiors'
  | 'outdoors'

export type TimelinePhotoKind = 'work' | 'location' | 'staged'

export type TimelinePhoto = {
  id: string
  title: string
  src: string
  alt: string
  width: number
  height: number
  /** Uses 'contain' on dark mat where panoramic or square frames must remain uncropped. */
  fit?: 'cover' | 'contain'
  /** CSS object-position focal crop (desktop, or both viewports when mobilePosition is unset). */
  position?: string
  /** Optional mobile (< md) CSS object-position override. */
  mobilePosition?: string
  /** Distinguishes site/construction works from geographical location views or illustrative staging. */
  kind?: TimelinePhotoKind
}

export type TimelineChapter = {
  id: AboutChapterId
  navLabel: string
  eyebrow: string
  heading: string
  photos: TimelinePhoto[]
}

export type PhotoAttribution = {
  title: string
  sourceUrl: string
  author: string
  licenceLabel: string
  licenceUrl: string
  note: string
}

/** Section anchors on the About page. */
export const aboutAnchors = {
  top: 'top',
  archive: 'archive',
  closing: 'closing',
} as const

/** Mirrors the static tags in about/index.html (crawlers read those, not this). */
export const aboutMeta = {
  title: `About ${brand.name} | Built well, from the ground up.`,
  description:
    'Selected photographs from our founder’s previous construction experience — from water infrastructure and groundworks to finished residences — shaping how Products Palace builds today.',
  ogTitle: 'About Products Palace | Built well, from the ground up.',
  ogDescription:
    'Care in the work you see, and in the work you don’t. Explore selected experience from ground to finish.',
}

const ABOUT_ROOT = '/assets/about'

const aboutPhoto = (
  folder: string,
  file: string,
  meta: Omit<TimelinePhoto, 'src'>,
): TimelinePhoto => ({
  ...meta,
  src: `${ABOUT_ROOT}/${folder}/${file}`,
})

/* -------------------------------------------------------------------------- */
/* Section 01 — Hero                                                          */
/* -------------------------------------------------------------------------- */

export const aboutHero = {
  eyebrow: `About ${brand.name}`,
  headlineLines: ['Built well,', 'from the ground up.'] as const,
  subtitle: 'Care in the work you see, and in the work you don’t.',
  cta: {
    label: 'Explore the timeline',
    href: onThisPage(aboutAnchors.archive),
  } satisfies Link,
  image: aboutPhoto('05-residential-exteriors', '04-the-front-elevation-ai-retouched.png', {
    id: 'about-hero-elevation',
    title: 'The front elevation',
    alt: 'A white contemporary residence framed by palms and dark-framed glazing',
    width: 1578,
    height: 996,
    position: '56% 50%',
    mobilePosition: '55% 50%',
  }),
}

/* -------------------------------------------------------------------------- */
/* Section 02 — Selected Experience Introduction                              */
/* -------------------------------------------------------------------------- */

export const selectedExperienceIntro = {
  eyebrow: 'Selected Experience',
  headlineLines: ['From ground', 'to finish.'] as const,
  note: 'Scroll through selected photographs from our founder’s previous construction experience — from civil groundworks to finished residences. These works precede Products Palace and inform how we build today.',
}

/* -------------------------------------------------------------------------- */
/* Section 03 & Chapters 01–07 — Photographic Timeline                        */
/* -------------------------------------------------------------------------- */

export const timelineChapters: TimelineChapter[] = [
  {
    id: 'water',
    navLabel: 'Water & Pipelines',
    eyebrow: 'Water & Pipelines',
    heading: 'Water & pipelines.',
    photos: [
      aboutPhoto('01-water-pipelines', '01-ogun-river-location-view.png', {
        id: 'photo-ogun',
        title: 'Ogun River · Location view',
        alt: 'Sunset view across the Ogun River providing geographical context for water infrastructure works',
        width: 1600,
        height: 1067,
        kind: 'location',
      }),
      aboutPhoto('01-water-pipelines', '02-site-excavation-original.png', {
        id: 'photo-146',
        title: 'Site excavation',
        alt: 'Open site excavation earthworks prepared for utility and water infrastructure',
        width: 1280,
        height: 960,
      }),
      aboutPhoto('01-water-pipelines', '03-water-storage-original.png', {
        id: 'photo-157',
        title: 'Water storage',
        alt: 'Water storage structure under construction on site',
        width: 1280,
        height: 960,
      }),
      aboutPhoto('01-water-pipelines', '04-pipe-installation-original.png', {
        id: 'photo-070',
        title: 'Pipe installation',
        alt: 'Heavy-duty water pipeline sections positioned along an excavated trench',
        width: 1080,
        height: 810,
      }),
      aboutPhoto('01-water-pipelines', '05-pipe-joint-assembly-original.png', {
        id: 'photo-069',
        title: 'Pipe joint assembly',
        alt: 'Site technicians aligning and clamping a heavy polyethylene pipe joint during installation',
        width: 1080,
        height: 810,
      }),
      aboutPhoto('01-water-pipelines', '06-the-pipeline-route-original.png', {
        id: 'photo-071',
        title: 'The pipeline route',
        alt: 'Wide view along the cleared corridor of the pipeline route',
        width: 1080,
        height: 346,
        fit: 'contain',
      }),
    ],
  },
  {
    id: 'civil',
    navLabel: 'Roads & Groundworks',
    eyebrow: 'Roads & Groundworks',
    heading: 'Roads & groundworks.',
    photos: [
      aboutPhoto('02-roads-groundworks', '01-trench-reinforcement-original.png', {
        id: 'photo-064',
        title: 'Trench reinforcement',
        alt: 'Steel reinforcement bars fixed inside an excavated groundworks trench',
        width: 954,
        height: 933,
        fit: 'contain',
      }),
      aboutPhoto('02-roads-groundworks', '02-foundation-formwork-original.png', {
        id: 'photo-066',
        title: 'Foundation formwork',
        alt: 'Timber and structural formwork assembled across prepared foundation trenches',
        width: 1080,
        height: 581,
      }),
      aboutPhoto('02-roads-groundworks', '03-concrete-slab-original.png', {
        id: 'photo-067',
        title: 'Concrete slab',
        alt: 'Freshly poured concrete slab and groundworks surface on site',
        width: 1080,
        height: 810,
      }),
      aboutPhoto('02-roads-groundworks', '04-foundation-reinforcement-original.png', {
        id: 'photo-068',
        title: 'Foundation reinforcement',
        alt: 'Tied steel reinforcement cages prepared prior to concrete placement',
        width: 1080,
        height: 810,
      }),
      aboutPhoto('02-roads-groundworks', '05-branded-paving-block-ai-retouched.png', {
        id: 'photo-051',
        title: 'Branded paving block',
        alt: 'Close view of an interlocking concrete paving block produced for civil roadworks',
        width: 1600,
        height: 889,
        fit: 'contain',
      }),
      aboutPhoto('02-roads-groundworks', '06-pedestrian-paving-original.png', {
        id: 'photo-053',
        title: 'Pedestrian paving',
        alt: 'Finished interlocking pedestrian walkway along a paved roadway',
        width: 388,
        height: 295,
        fit: 'contain',
      }),
      aboutPhoto('02-roads-groundworks', '07-interlocking-paving-original.png', {
        id: 'photo-055',
        title: 'Interlocking paving',
        alt: 'Laid interlocking paving blocks forming a durable roadway surface',
        width: 645,
        height: 484,
      }),
      aboutPhoto('02-roads-groundworks', '08-paving-detail-original.png', {
        id: 'photo-057',
        title: 'Paving detail',
        alt: 'Detail of tightly jointed interlocking paving blocks and kerbing',
        width: 602,
        height: 441,
      }),
    ],
  },
  {
    id: 'facilities',
    navLabel: 'Healthcare & Education',
    eyebrow: 'Healthcare & Education',
    heading: 'Healthcare & education.',
    photos: [
      aboutPhoto('03-healthcare-education', '01-physiotherapy-centre-original.png', {
        id: 'photo-014',
        title: 'Physiotherapy centre',
        alt: 'Exterior view of a physiotherapy centre facility',
        width: 678,
        height: 452,
        fit: 'contain',
      }),
      aboutPhoto('03-healthcare-education', '02-centre-commissioning-original.png', {
        id: 'photo-015',
        title: 'Centre commissioning',
        alt: 'Ribbon-cutting ceremony marking the commissioning of the physiotherapy centre',
        width: 1080,
        height: 719,
        position: '50% 25%',
      }),
      aboutPhoto('03-healthcare-education', '03-babcock-university-location-view.png', {
        id: 'photo-babcock',
        title: 'Babcock University · Location view',
        alt: 'Main entrance of Babcock University shown as a geographical location view',
        width: 1600,
        height: 902,
        kind: 'location',
      }),
    ],
  },
  {
    id: 'refurbishment',
    navLabel: 'Construction & Refurbishment',
    eyebrow: 'Construction & Refurbishment',
    heading: 'Construction & refurbishment.',
    photos: [
      aboutPhoto('04-construction-refurbishment', '01-facility-works-original.png', {
        id: 'photo-021',
        title: 'Facility works',
        alt: 'Structural construction and refurbishment works in progress across a commercial facility',
        width: 800,
        height: 308,
      }),
      aboutPhoto('04-construction-refurbishment', '02-roof-framework-original.png', {
        id: 'photo-031',
        title: 'Roof framework',
        alt: 'Steel roof truss framework erected over an operations structure',
        width: 800,
        height: 600,
      }),
      aboutPhoto('04-construction-refurbishment', '03-covered-operations-area-ai-retouched.png', {
        id: 'photo-032',
        title: 'Covered operations area',
        alt: 'Completed covered operations bay beneath a framed canopy roof',
        width: 1600,
        height: 899,
      }),
      aboutPhoto('04-construction-refurbishment', '04-facade-and-louvres-original.png', {
        id: 'photo-022',
        title: 'Façade and louvres',
        alt: 'External façade elevation fitted with architectural ventilation louvres',
        width: 1080,
        height: 550,
      }),
      aboutPhoto('04-construction-refurbishment', '05-building-envelope-ai-retouched.png', {
        id: 'photo-127',
        title: 'Building envelope',
        alt: 'Refurbished building envelope with clean exterior wall planes and glazing',
        width: 1448,
        height: 1086,
      }),
      aboutPhoto('04-construction-refurbishment', '06-clad-building-exterior-ai-retouched.png', {
        id: 'photo-134',
        title: 'Clad building exterior',
        alt: 'Completed clad exterior elevation of an industrial and commercial building',
        width: 1448,
        height: 1086,
        position: '55% 48%',
      }),
      aboutPhoto('04-construction-refurbishment', '07-operations-yard-ai-retouched.png', {
        id: 'photo-138',
        title: 'Operations yard',
        alt: 'Finished paved operations yard adjacent to refurbished facility buildings',
        width: 1448,
        height: 1086,
      }),
      aboutPhoto('04-construction-refurbishment', '08-building-frontage-original.png', {
        id: 'photo-161',
        title: 'Building frontage',
        alt: 'Street-facing building frontage following exterior refurbishment works',
        width: 1280,
        height: 960,
      }),
      aboutPhoto('04-construction-refurbishment', '09-facility-frontage-original.png', {
        id: 'photo-179',
        title: 'Facility frontage',
        alt: 'Completed facility frontage with clean exterior finishes and perimeter paving',
        width: 1280,
        height: 960,
      }),
      aboutPhoto('04-construction-refurbishment', '10-facility-entrance-original.png', {
        id: 'photo-024',
        title: 'Facility entrance',
        alt: 'Refurbished facility entrance canopy and approach',
        width: 978,
        height: 508,
      }),
      aboutPhoto('04-construction-refurbishment', '11-refurbished-building-exterior-ai-retouched.png', {
        id: 'photo-026',
        title: 'Refurbished building exterior',
        alt: 'Wide elevation of the refurbished commercial building exterior',
        width: 1600,
        height: 670,
      }),
    ],
  },
  {
    id: 'residences',
    navLabel: 'Residential Exteriors',
    eyebrow: 'Residential Exteriors',
    heading: 'A sense of arrival.',
    photos: [
      aboutPhoto('05-residential-exteriors', '01-the-wider-setting-ai-retouched.png', {
        id: 'photo-115',
        title: 'The wider setting',
        alt: 'Aerial perspective showing the residential development within its wider neighbourhood setting',
        width: 1600,
        height: 900,
      }),
      aboutPhoto('05-residential-exteriors', '02-rooflines-from-above-original.png', {
        id: 'photo-120',
        title: 'Rooflines from above',
        alt: 'Elevated view across crisp contemporary residential rooflines and terraces',
        width: 1080,
        height: 694,
      }),
      aboutPhoto('05-residential-exteriors', '03-across-the-frontage-original.png', {
        id: 'photo-087',
        title: 'Across the frontage',
        alt: 'View across the residential frontage, glazing rhythm and boundary landscaping',
        width: 1280,
        height: 752,
      }),
      aboutPhoto('05-residential-exteriors', '04-the-front-elevation-ai-retouched.png', {
        id: 'photo-082',
        title: 'The front elevation',
        alt: 'White residential front elevation with dark-framed windows, balconies and palms',
        width: 1578,
        height: 996,
      }),
      aboutPhoto('05-residential-exteriors', '05-the-balcony-original.png', {
        id: 'photo-088',
        title: 'The balcony',
        alt: 'Covered residential balcony finished with dark glass balustrading and pale floor tiles',
        width: 1280,
        height: 720,
      }),
    ],
  },
  {
    id: 'interiors',
    navLabel: 'Interiors & Finishes',
    eyebrow: 'Interiors & Finishes',
    heading: 'Closer to home.',
    photos: [
      aboutPhoto('06-interiors-finishes', '01-living-room-and-stair-ai-retouched.png', {
        id: 'photo-112',
        title: 'Living room and stair',
        alt: 'Open residential living room looking towards a dark-framed architectural staircase',
        width: 1600,
        height: 897,
      }),
      aboutPhoto('06-interiors-finishes', '02-upstairs-landing-original.png', {
        id: 'photo-078',
        title: 'Upstairs landing',
        alt: 'Light-filled upstairs landing with pale stone flooring and clean balustrade lines',
        width: 1280,
        height: 766,
      }),
      aboutPhoto('06-interiors-finishes', '03-ceiling-and-lighting-original.png', {
        id: 'photo-042',
        title: 'Ceiling and lighting',
        alt: 'Recessed architectural ceiling coves and warm integrated interior lighting',
        width: 1440,
        height: 960,
      }),
      aboutPhoto('06-interiors-finishes', '04-kitchen-island-original.png', {
        id: 'photo-038',
        title: 'Kitchen island',
        alt: 'Contemporary kitchen island with a stone countertop and integrated cabinetry',
        width: 1440,
        height: 960,
      }),
      aboutPhoto('06-interiors-finishes', '05-cabinetry-and-worktops-original.png', {
        id: 'photo-119',
        title: 'Cabinetry and worktops',
        alt: 'Fitted kitchen cabinetry paired with pale stone worktops and clean splashback finishes',
        width: 1280,
        height: 854,
      }),
      aboutPhoto('06-interiors-finishes', '06-warm-kitchen-finishes-original.png', {
        id: 'photo-090',
        title: 'Warm kitchen finishes',
        alt: 'Detail of warm timber-toned kitchen cabinetry and understated hardware',
        width: 1280,
        height: 662,
      }),
      aboutPhoto('06-interiors-finishes', '07-timber-joinery-original.png', {
        id: 'photo-094',
        title: 'Timber joinery',
        alt: 'Bespoke interior timber joinery and flush door detailing',
        width: 1280,
        height: 720,
      }),
      aboutPhoto('06-interiors-finishes', '08-glass-fronted-storage-original.png', {
        id: 'photo-041',
        title: 'Glass-fronted storage',
        alt: 'Built-in glass-fronted storage and illuminated display joinery',
        width: 1600,
        height: 979,
      }),
      aboutPhoto('06-interiors-finishes', '09-a-quiet-room-ai-retouched.png', {
        id: 'photo-117',
        title: 'A quiet room',
        alt: 'Calm residential bedroom interior with natural daylight and crisp plaster finishes',
        width: 1575,
        height: 999,
      }),
      aboutPhoto('06-interiors-finishes', '10-stone-floors-and-fitted-storage-ai-retouched.png', {
        id: 'photo-036',
        title: 'Stone floors and fitted storage',
        alt: 'Polished stone flooring beside full-height fitted wardrobes',
        width: 1536,
        height: 1024,
        position: '55% 56%',
      }),
      aboutPhoto('06-interiors-finishes', '11-bathroom-finishes-original.png', {
        id: 'photo-039',
        title: 'Bathroom finishes',
        alt: 'Contemporary bathroom fitted with stone-effect tiling, vanity joinery and glass enclosure',
        width: 1600,
        height: 1067,
      }),
      aboutPhoto('06-interiors-finishes', '12-wardrobe-and-feature-wall-original.png', {
        id: 'photo-040',
        title: 'Wardrobe and feature wall',
        alt: 'Fitted bedroom wardrobe adjoining a textured architectural feature wall',
        width: 1600,
        height: 1085,
      }),
      aboutPhoto('06-interiors-finishes', '13-living-room-ai-staged.png', {
        id: 'photo-106',
        title: 'Living room · AI-staged',
        alt: 'Illustrative AI-staged living room showing the completed residential interior with furniture',
        width: 1600,
        height: 763,
        kind: 'staged',
      }),
    ],
  },
  {
    id: 'outdoors',
    navLabel: 'Pools & Outdoor Spaces',
    eyebrow: 'Pools & Outdoor Spaces',
    heading: 'Room to slow down.',
    photos: [
      aboutPhoto('07-pools-outdoor-spaces', '01-pool-works-ai-retouched.png', {
        id: 'photo-085',
        title: 'Pool works',
        alt: 'Swimming pool basin structural construction works in progress',
        width: 1448,
        height: 1086,
      }),
      aboutPhoto('07-pools-outdoor-spaces', '02-the-pool-setting-original.png', {
        id: 'photo-118',
        title: 'The pool setting',
        alt: 'Outdoor swimming pool area set within its surrounding residential enclosure',
        width: 1024,
        height: 768,
      }),
      aboutPhoto('07-pools-outdoor-spaces', '03-terrace-works-ai-retouched.png', {
        id: 'photo-075',
        title: 'Terrace works',
        alt: 'Outdoor terrace surfacing and pool surround preparation during construction',
        width: 1536,
        height: 1024,
      }),
      aboutPhoto('07-pools-outdoor-spaces', '04-pool-and-deck-ai-retouched.png', {
        id: 'photo-074',
        title: 'Pool and deck',
        alt: 'Completed swimming pool bordered by a clean timber-toned deck and paved surround',
        width: 1448,
        height: 1086,
        position: '55% 46%',
      }),
      aboutPhoto('07-pools-outdoor-spaces', '05-pool-steps-and-terrace-ai-retouched.png', {
        id: 'photo-080',
        title: 'Pool steps and terrace',
        alt: 'Submerged pool entry steps meeting the finished stone terrace',
        width: 1448,
        height: 1086,
        position: '55% 46%',
      }),
      aboutPhoto('07-pools-outdoor-spaces', '06-pool-lighting-after-dark-ai-retouched.png', {
        id: 'photo-095',
        title: 'Pool lighting after dark',
        alt: 'Illuminated swimming pool and quiet outdoor terrace after dusk',
        width: 1439,
        height: 1093,
        fit: 'contain',
      }),
    ],
  },
]

/* -------------------------------------------------------------------------- */
/* Photo Credits & Archival Notes                                             */
/* -------------------------------------------------------------------------- */

export const aboutPhotoCredits = {
  summary: 'Photo credits & notes',
  attributions: [
    {
      title: 'Babcock University main entrance',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:BABCOCK_UNIVERSITY_MAIN_ENTRANCE.jpg',
      author: 'Addjimedu',
      licenceLabel: 'CC0 1.0',
      licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      note: 'resized for web',
    },
    {
      title: 'Sun sets at Ogun River',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sun_sets_at_Ogun_River.jpg',
      author: 'Royreal',
      licenceLabel: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      note: 'resized for web',
    },
  ] satisfies PhotoAttribution[],
  disclaimer:
    'Selected photographs reflect previous construction experience associated with our founder rather than developments delivered by Products Palace. Location views provide geographical context only and are not presented as evidence of completed construction work. Selected photographs are retouched for lighting, framing or incidental objects; construction-stage images show work in progress, and the AI-staged living room is illustrative and does not represent delivered furnishings.',
}

/* -------------------------------------------------------------------------- */
/* Section 07 — Closing                                                       */
/* -------------------------------------------------------------------------- */

export const aboutClosing = {
  eyebrow: brand.tagline,
  headline: 'A home that gives you room to live.',
  subtext:
    'The same discipline behind these works shapes the homes we create at Products Palace today.',
  cta: {
    label: 'Explore current projects',
    href: routes.projects,
  } satisfies Link,
}
