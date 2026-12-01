import { projectLabels } from '../../content/project-page'
import { adjacentProjects, otherProjects, type Project } from '../../content/projects'
import { projectRoute } from '../../content/site'
import { revealDelay } from '../../lib/reveal'
import { ProjectCard } from '../projects/ProjectCard'
import { SectionHeading } from '../ui/SectionHeading'

const labels = projectLabels.more

/**
 * Previous / next development and "other developments" (reference: post navigation
 * and other projects). Renders nothing while only one development is published.
 */
export function ProjectMore({ project }: { project: Project }) {
  const adjacent = adjacentProjects(project.slug)
  const others = otherProjects(project.slug).slice(0, 3)
  if (!adjacent || others.length === 0) return null

  return (
    <section aria-labelledby="more-title" className="section bg-surface-alt">
      <div className="container-page">
        <nav aria-label={labels.title} className="mb-16 flex items-center justify-between gap-6 border-y border-line py-6">
          <a href={projectRoute(adjacent.previous.slug)} className="group">
            <span className="block text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">{labels.previous}</span>
            <span className="mt-1 block font-display text-xl transition-colors group-hover:text-accent-ink">{adjacent.previous.name}</span>
          </a>
          <a href={projectRoute(adjacent.next.slug)} className="group text-right">
            <span className="block text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">{labels.next}</span>
            <span className="mt-1 block font-display text-xl transition-colors group-hover:text-accent-ink">{adjacent.next.name}</span>
          </a>
        </nav>

        <SectionHeading kicker={labels.kicker} title={<span id="more-title">{labels.title}</span>} />
        <ul className="grid-cards mt-10">
          {others.map((p, i) => (
            <li key={p.id} data-reveal="up" style={revealDelay(i * 120)}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
