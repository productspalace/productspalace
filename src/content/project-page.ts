/**
 * Labels shared by every project page (/projects/<slug>/). Project-specific copy
 * lives in ./projects/<slug>.ts; this file only holds the template's own wording.
 * Layout reference: docs/projects-reference-audit.md §1.3.
 */
import { getInTouch, routes, type Link } from './site'

export const projectAnchors = {
  top: 'top',
  story: 'welcome',
  summary: 'summary',
  residences: 'residences',
  design: 'design',
  life: 'life-here',
  gallery: 'gallery',
  closing: 'picture-it',
} as const

export const projectLabels = {
  getInTouch,
  discover: (name: string) => `Discover ${name}`,
  factsTitle: 'At a glance',
  visualisation: 'Design visualisation',
  planned: 'Planned',
  residences: {
    tabsLabel: 'Residence types',
    home: 'The home',
    gives: 'What it makes possible',
    withEvery: 'Boys’ quarters with every home',
  },
  gallery: {
    open: 'Open image',
    previous: 'Previous image',
    next: 'Next image',
    close: 'Close gallery',
    dialog: 'Gallery',
    of: 'of',
  },
  allProjects: { label: 'All projects', href: routes.projects } satisfies Link,
  more: {
    kicker: 'Our projects',
    title: 'Other Projects',
    previous: 'Previous project',
    next: 'Next project',
  },
}
