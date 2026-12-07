/**
 * Serenova: a planned residential community by Products Palace.
 *
 * Positioning: Serenova is the subject of its own story. Write about the place and the
 * life it is planned for, never about its position in the Products Palace portfolio
 * (no "first address", "pilot", "inaugural", "where our story begins").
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
  kicker: 'A residential experience by Products Palace',
  headline: 'Where life finds its balance.',
  intro: 'Homes planned for quieter moments, meaningful connections and the freedom to live life on your own terms.',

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
    { value: 'Planned', label: 'Project status' },
  ],

  story: {
    kicker: 'Welcome to Serenova',
    title: 'A Place to Live More Meaningfully',
    highlight: 'More Meaningfully',
    paragraphs: [
      'Serenova is envisioned around a simple understanding of what makes a home meaningful. Space to think, room to grow, moments to share, and the freedom to step away from the demands of the day whenever you need to.',
      'Through carefully planned residences and shared spaces close to home, Serenova brings privacy, connection and everyday comfort into balance. It is being planned not simply around how you live today, but around the life you are becoming.',
    ],
    image: img.entrancePortal,
    imageCaption: 'Arriving at Serenova. Design visualisation.',
  },

  summaryCard: {
    kicker: 'At a glance',
    title: 'Project Summary',
    intro: 'The facts as they stand today. We’ll add the location, the timeline and the full details of each home as they are confirmed.',
    facts: [
      { label: 'Project', value: 'Serenova' },
      { label: 'Project type', value: 'Managed residential community' },
      { label: 'Residences', value: 'Two, three and four-bedroom maisonettes' },
      { label: 'With every home', value: 'Individual boys’ quarters' },
      { label: 'Planned amenities', value: 'Padel court, children’s play area, generous parking' },
      { label: 'Status', value: 'Planned' },
    ],
    image: img.aerialStreet,
  },

  residences: {
    kicker: 'The residences',
    title: 'Room for Every Chapter',
    intro: 'Life evolves, and home should have room for that evolution. Serenova’s residences are planned around different seasons of life, from new beginnings to growing families and gatherings across generations.',
    imageNote: 'Interior design visualisation. Illustrative of the intended feel, not of a specific residence type.',
    note: 'Floor plans and sizes will be shared once they are confirmed.',
    items: [
      {
        id: 'two-bedroom',
        name: 'Two-bedroom maisonette',
        shortName: 'Two bedrooms',
        bedrooms: 2,
        season: 'For new beginnings',
        headline: 'Space to begin.',
        text: 'For unhurried mornings, evenings that belong to the two of you, and a second room where a plan of your own can quietly take shape. A home with the privacy and independence to build life on your own terms, and room for the moments you share.',
        gives: 'Privacy and independence',
        image: img.kitchen,
      },
      {
        id: 'three-bedroom',
        name: 'Three-bedroom maisonette',
        shortName: 'Three bedrooms',
        bedrooms: 3,
        season: 'For a growing family',
        headline: 'Room to grow.',
        text: 'For drawings taped to bedroom doors, homework at the kitchen table and conversations that carry on long after dinner. A room for each child to make their own, and shared spaces where everyday discoveries become family stories.',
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
        text: 'For the celebrations that fill the house, the parents who come to stay, the children home for the holidays, and the laughter that carries on into the evening. The comfort of having the people you love close, with room for everyone.',
        gives: 'Generations under one roof',
        image: img.diningLiving,
      },
    ],
  },

  architecture: {
    kicker: 'Architecture and design',
    title: 'Considered Design. Meaningful Living.',
    intro:
      'Architecture should do more than create beautiful spaces. At Serenova, it is planned to support the quiet rhythms of everyday life: room for rest, for focus, for connection, and for each person to be themselves.',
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
    title: 'The Beauty of Everyday Living',
    intro: 'The moments that make life meaningful are often the simplest. An unhurried morning, an afternoon outdoors, a conversation with a neighbour, an evening surrounded by family. Serenova’s planned amenities are there for moments like these.',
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
        text: 'Somewhere close to home for children to run, climb, invent games and make the kind of memories that last, while parents talk at its edge.',
      },
      {
        id: 'managed-community',
        name: 'A secure, managed community',
        headline: 'Your own space. A shared sense of belonging.',
        text: 'One gate and a community looked after with care, where privacy is respected, friendships form naturally and every family lives at its own pace. Home becomes a place to rest rather than to guard.',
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

  galleryCopy: { kicker: 'Explore Serenova', title: 'Imagine Life Here' },

  closing: {
    kicker: 'Make room for what matters',
    title: 'Your Life. Your Space. Your Serenova.',
    text: 'Discover a place planned around the way you want to live, the people you want close and the moments you want more of. Get in touch and we’ll share Serenova’s details as they are confirmed.',
    image: img.living,
  },

  // PENDING: approved brochure PDF. The request endpoint reads its URL from server environment only.
  brochure: undefined,

  enquiry: {
    label: 'Get in Touch',
    note: 'Be among the first to hear as Serenova’s details are confirmed.',
  },

  seo: {
    title: 'Serenova | Products Palace',
    description:
      'Serenova by Products Palace: two, three and four-bedroom maisonettes, each with its own boys’ quarters, planned within a secure, managed residential community. Luxury, for a purpose.',
    ogTitle: 'Serenova by Products Palace | Where life finds its balance.',
    ogDescription: 'Homes planned for quieter moments, meaningful connections and the freedom to live life on your own terms.',
    ogImage: '/assets/serenova/web/og-serenova.jpg',
  },
}
