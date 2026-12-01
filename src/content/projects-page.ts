/**
 * Projects listing page (/projects/) copy. The developments themselves come from
 * ./projects/ (one file each), so this page never needs editing to list a new one.
 *
 * Voice: docs/brand-voice.md. Section intent: docs/serenova-content.md ("Projects page").
 * Layout reference: docs/projects-reference-audit.md §1.2.
 */
import { serenovaImages } from './assets'
import { brand } from './brand'
import { featuredProject, publishedProjects } from './projects'
import { projectRoute, registerInterest, type Link } from './site'

export const projectsAnchors = {
  top: 'top',
  philosophy: 'how-we-plan',
  portfolio: 'developments',
  closing: 'begin',
} as const

/** Mirrors the static tags in projects/index.html (crawlers read those, not this). */
export const projectsMeta = {
  title: `Our Developments | ${brand.name}`,
  description:
    'Products Palace developments: homes planned around peace, privacy and unhurried time with the people you love. Discover Serenova, our first address.',
}

export const projectsHero = {
  kicker: 'Our developments',
  title: 'Every great chapter begins somewhere.',
  text: 'We create places where ambition has room to grow, families find space to flourish, and everyday life becomes something worth coming home to.',
  image: serenovaImages.aerialEstate,
  imageNote: 'Serenova, design visualisation',
}

export const projectsPhilosophy = {
  kicker: 'How we plan',
  title: ['We Begin With the People ', 'Who Will Live There'] as const,
  paragraphs: [
    'Before there is a drawing, there is a person. The professional who needs a quiet hour to think. The couple learning to become one household. The children who need room to run, and the parents who come to stay.',
    'Every Products Palace development starts with their days, not with a floor plan: where the evening begins, where the family gathers, where you go when you need a moment to yourself. The building follows the life.',
  ],
  principles: [
    { title: 'Peace', text: 'A gate that closes gently behind you.' },
    { title: 'Room to grow', text: 'Homes for every season of life.' },
    { title: 'Belonging', text: 'Neighbours who become friends.' },
  ],
}

export const projectsPortfolio = {
  kicker: 'The portfolio',
  title: publishedProjects.length > 1 ? 'Our Developments' : 'Our First Address',
  intro:
    publishedProjects.length > 1
      ? 'Each one planned around the lives of the people who will call it home.'
      : 'Where everything we believe about home becomes something you can walk through and live in.',
  labels: {
    residences: 'Residences',
    location: 'Location',
    status: 'Status',
    type: 'Type',
    explore: 'Explore',
  },
}

export const projectsClosing = {
  title: ['The Life You’re Building Deserves ', 'a Place of Its Own'] as const,
  text: 'Register your interest and be among the first to hear as our developments take shape.',
  cta: registerInterest,
  secondary: { label: `Discover ${featuredProject.name}`, href: projectRoute(featuredProject.slug) } satisfies Link,
  signature: brand.tagline,
}
