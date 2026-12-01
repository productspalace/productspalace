/**
 * Every Products Palace development. To publish a new one:
 *  1. Add `src/content/projects/<slug>.ts` (copy serenova.ts; leave unconfirmed fields undefined).
 *  2. Add it to `projects` below.
 *  3. Copy `projects/serenova/index.html` to `projects/<slug>/index.html` unchanged
 *     (its title, description, Open Graph tags and slug are filled from `seo` at build time).
 * The listing page, homepage feature and project page pick it up automatically.
 * See docs/architecture.md ("Projects").
 *
 * Read by vite.config.ts: keep this module free of `import.meta.env` (do not import ../site.ts).
 */
import { serenova } from './serenova.ts'
import type { Project } from './types.ts'

export type { Amenity, DesignPrinciple, Project, ProjectFact, ProjectStatus, Residence } from './types.ts'

/** Display order on the listing page. */
export const projects: Project[] = [serenova]

export const publishedProjects = projects.filter((p) => p.published)

export const getProject = (slug: string | undefined) => publishedProjects.find((p) => p.slug === slug)

/** The development on the homepage feature: the first published project marked `featured`. */
export const featuredProject = publishedProjects.find((p) => p.featured) ?? publishedProjects[0]

/** The other published developments, for "other projects" and previous / next links. */
export const otherProjects = (slug: string) => publishedProjects.filter((p) => p.slug !== slug)

/** Neighbours in listing order (wrapping), or null when there is only one project. */
export function adjacentProjects(slug: string) {
  const i = publishedProjects.findIndex((p) => p.slug === slug)
  const n = publishedProjects.length
  if (i < 0 || n < 2) return null
  return { previous: publishedProjects[(i - 1 + n) % n], next: publishedProjects[(i + 1) % n] }
}
