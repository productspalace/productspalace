import type { PageId } from '../content/site'

const pageIds: PageId[] = ['home', 'about', 'projects', 'project']

/**
 * The page this document renders, from `<body data-page="…">` in its HTML entry
 * (index.html, about/index.html, projects/index.html, projects/<slug>/index.html).
 * Pages are separate documents, so this never changes during a visit.
 */
export const currentPage: PageId = pageIds.find((id) => id === document.body.dataset.page) ?? 'home'

/** On a development page, its slug (`<body data-project="…">`, filled in at build time). */
export const currentProjectSlug = document.body.dataset.project

/**
 * `aria-current` for a navigation link: "page" when it points at the current page,
 * "true" when the current page sits inside its section (a project page under Developments).
 */
export const ariaCurrent = (page?: PageId, section?: PageId[]) => {
  if (page && page === currentPage) return 'page' as const
  if (section?.includes(currentPage)) return 'true' as const
  return undefined
}
