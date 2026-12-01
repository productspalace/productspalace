/**
 * Serenova: the first Products Palace development, and the planned pilot development
 * described in the Products Palace Brand Story.
 *
 * Confirmed (brand story + project brief): the name; two, three and four-bedroom
 * maisonettes; individual boys' quarters; a padel court; a children's play area;
 * generous parking; a secure, managed community. All of it is PLANNED: write "will" or
 * "planned", never "is" or "offers" as though it were built.
 *
 * Not confirmed, so deliberately absent (tracked in docs/serenova-content.md): location,
 * address, prices, payment plans, number of homes, availability, sizes, floor plans,
 * timeline, completion and handover, approvals, consultants, partners.
 *
 * Every image is a design visualisation (see `imageNote`).
 * Voice: docs/brand-voice.md (British English, curly apostrophes, Title Case section H2s).
 */
import { serenovaImages as img } from '../assets.ts'
import type { Project } from './types.ts'

export const serenova: Project = {
  id: 'serenova',
  slug: 'serenova',
  name: 'Serenova',
  published: true,
  featured: true,
  status: 'planned',
  statusLabel: 'Planned',
  type: 'Managed residential community',
  // PENDING: location. Leave undefined until confirmed; no location UI renders without it.
  location: undefined,

  summary: 'Two, three and four-bedroom maisonettes, planned behind one gate.',
  description:
    'A thoughtfully planned residential community for quieter evenings, growing families, meaningful connections and the moments that make life feel complete.',
  residenceSummary: 'Two, three and four-bedroom maisonettes',
  kicker: 'The first address by Products Palace',
  headline: 'Come home to a fuller life.',
  intro: 'Planned for quieter evenings, meaningful connections and everything you are working towards.',

  images: {
    featured: img.entranceCorner,
    card: img.green,
    hero: img.evening,
    previews: [
      { label: 'Coming home', image: img.evening },
      { label: 'Inside', image: img.doubleHeight },
      { label: 'From above', image: img.aerialEstate },
    ],
    gallery: [
      img.evening,
      img.doubleHeight,
      img.facade,
      img.kitchen,
      img.aerialStreet,
      img.living,
      img.entranceDrive,
      img.bedroomLight,
      img.corner,
      img.diningKitchen,
      img.green,
      img.bedroomArt,
      img.diningStair,
      img.dressing,
    ],
  },
  imageNote: 'Design visualisations of the planned development. Final homes, finishes and landscaping may differ.',

  facts: [
    { value: '2 · 3 · 4', label: 'Bedroom maisonettes' },
    { value: 'Boys’ quarters', label: 'With every home' },
    { value: 'Padel court', label: 'And a play area' },
    { value: 'Planned', label: 'Development status' },
  ],

  story: {
    kicker: 'Welcome to Serenova',
    title: 'A Home That Gives Something Back',
    highlight: 'Gives Something Back',
    paragraphs: [
      'Picture leaving the demands of the day behind. The gate closes, the noise fades, and the evening becomes yours again. There is room for conversation, for family, for rest, and for the plans you haven’t finished making yet.',
      'Serenova is our first address: the place where everything we believe about home is meant to become something you can walk through and live in. We are planning it around those ordinary, extraordinary moments, so that home is not simply an address, but a meaningful part of the life you are building.',
    ],
    image: img.entrancePortal,
    imageCaption: 'Arriving at Serenova. Design visualisation.',
  },

  summaryCard: {
    kicker: 'At a glance',
    title: 'Development Summary',
    intro: 'The facts as they stand today. We’ll add the location, the timeline and the full details of each home as they are confirmed.',
    facts: [
      { label: 'Development', value: 'Serenova' },
      { label: 'Project type', value: 'Managed residential community' },
      { label: 'Residences', value: 'Two, three and four-bedroom maisonettes' },
      { label: 'With every home', value: 'Individual boys’ quarters' },
      { label: 'Planned amenities', value: 'Padel court, children’s play area, generous parking' },
      { label: 'Status', value: 'Planned', note: 'Our pilot development' },
    ],
    image: img.aerialStreet,
  },

  residences: {
    kicker: 'The residences',
    title: 'Room for Every Chapter of Life',
    intro: 'Three planned home sizes, each with its own boys’ quarters, and each imagined around a season of life rather than a specification sheet.',
    imageNote: 'Interior design visualisation. Illustrative of the intended feel, not of a specific residence type.',
    note: 'Floor plans and sizes will be shared once they are confirmed.',
    items: [
      {
        id: 'two-bedroom',
        name: 'Two-bedroom maisonette',
        shortName: 'Two bedrooms',
        bedrooms: 2,
        season: 'For a first home together',
        headline: 'A place to begin together.',
        text: 'For the quiet mornings, the Friday dinners you make together, and the small routines that slowly become your favourite memories. A home planned around the freedom to build a life on your own terms.',
        gives: 'Privacy to grow together',
        image: img.kitchen,
      },
      {
        id: 'three-bedroom',
        name: 'Three-bedroom maisonette',
        shortName: 'Three bedrooms',
        bedrooms: 3,
        season: 'For a growing family',
        headline: 'Space for life to grow.',
        text: 'For the drawings on bedroom doors, the conversations that carry on long after dinner, and the everyday discoveries of childhood. Room for each member of the family to grow into who they are becoming.',
        gives: 'Room for each child to grow',
        image: img.livingStair,
      },
      {
        id: 'four-bedroom',
        name: 'Four-bedroom maisonette',
        shortName: 'Four bedrooms',
        bedrooms: 4,
        season: 'For generations together',
        headline: 'Together, across generations.',
        text: 'For the celebrations that fill a home, the parents who come to stay, the children home from school, and the laughter that carries on into the evening. A place with room for the people who make life meaningful.',
        gives: 'Generations under one roof',
        image: img.diningLiving,
      },
    ],
  },

  architecture: {
    kicker: 'Architecture and design',
    title: 'Designed Around the Rhythm of Life',
    intro:
      'Good design is felt more than noticed. We are planning Serenova around how a day actually unfolds: the arrival, the evening together, the quiet hours, the weekend when everyone comes home.',
    principles: [
      {
        title: 'Together, and apart',
        text: 'A maisonette gives living and sleeping their own floors. Downstairs is where the household gathers; upstairs is where it rests. You can share the evening without sharing every moment of it.',
      },
      {
        title: 'A room for what you are building',
        text: 'Two, three or four bedrooms, so there is space for a study, a nursery or a quiet corner for the idea you haven’t told anyone about yet.',
      },
      {
        title: 'Help close by, privacy kept',
        text: 'Boys’ quarters with every home, so the support a busy household relies on is near at hand, and the main house stays your family’s own.',
      },
      {
        title: 'Room for the whole family',
        text: 'Four-bedroom homes and generous parking, planned for the seasons when parents come to stay and the house fills for a celebration.',
      },
    ],
    image: img.corner,
    imageCaption: 'A Serenova residence block. Design visualisation.',
    note: 'Materials, finishes and floor plans will be shared once they are final.',
  },

  lifestyle: {
    kicker: 'Life at Serenova',
    title: 'More Reasons to Come Home',
    intro: 'Every planned amenity is there for a reason: an easier arrival, somewhere close to home to play, a weekend that turns neighbours into friends.',
    amenities: [
      {
        id: 'padel',
        name: 'A padel court',
        headline: 'A game that becomes a friendship.',
        text: 'A Saturday morning game, a rematch on Sunday, a conversation that carries on long after the last point. The kind of easy, shared routine that turns the people next door into friends.',
      },
      {
        id: 'play-area',
        name: 'A children’s play area',
        headline: 'Let childhood unfold.',
        text: 'Somewhere close to home for children to run, climb, invent games and find their first friends, while parents talk at its edge.',
      },
      {
        id: 'managed-community',
        name: 'A secure, managed community',
        headline: 'Peace of mind begins at home.',
        text: 'One gate and a community looked after with care, so evenings feel calm, visitors are welcomed properly, and home is a place to rest rather than to guard.',
      },
      {
        id: 'parking',
        name: 'Generous parking',
        headline: 'An easier end to a long day.',
        text: 'Space to park without a second thought after the drive home, and room for every guest when the whole family comes together.',
      },
      {
        id: 'boys-quarters',
        name: 'Individual boys’ quarters',
        headline: 'Support, with space for privacy.',
        text: 'Each home is planned with its own boys’ quarters, so the help your household relies on can live close by, in a space of their own, while the main house stays yours.',
      },
    ],
    image: img.entranceDrive,
    imageCaption: 'The drive into Serenova. Design visualisation.',
  },

  galleryCopy: { kicker: 'Gallery', title: 'Picture Serenova' },

  closing: {
    title: 'Picture the Evenings Ahead',
    text: 'Register your interest and we’ll share Serenova’s details as they are confirmed: the location, the homes in full and the timeline.',
    image: img.living,
  },

  // PENDING: brochure. Leave undefined until a PDF exists; no button renders without it.
  brochure: undefined,

  enquiry: {
    label: 'Register your interest',
    note: 'Be among the first to hear as Serenova’s details are confirmed.',
  },

  seo: {
    title: 'Serenova | Products Palace',
    description:
      'Serenova, the first address by Products Palace: two, three and four-bedroom maisonettes, each with boys’ quarters, planned within one secure, managed community. Luxury, for a purpose.',
    ogTitle: 'Serenova by Products Palace | Come home to a fuller life.',
    ogDescription: 'A planned residential community for quieter evenings, growing families and the people you love.',
    ogImage: '/assets/serenova/web/og-serenova.jpg',
  },
}
