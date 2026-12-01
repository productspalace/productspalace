import { publishedProjects } from '../../content/projects'
import { projectsAnchors, projectsPortfolio } from '../../content/projects-page'
import { revealDelay } from '../../lib/reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { ProjectCard } from './ProjectCard'

/**
 * Every published development. One project: a single featured composition. Several:
 * the reference's 3-column grid (2 at 768 px, 1 on phones). No filters, pagination
 * or empty slots, because there is nothing to filter yet.
 */
export function ProjectPortfolio() {
  const single = publishedProjects.length === 1
  return (
    <section id={projectsAnchors.portfolio} aria-labelledby="portfolio-title" className="section bg-surface-alt">
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-5 md:mb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <SectionHeading kicker={projectsPortfolio.kicker} title={<span id="portfolio-title">{projectsPortfolio.title}</span>} />
          <p data-reveal="up" style={revealDelay(450)} className="max-w-[28rem] leading-[1.7] text-fg-muted lg:mb-1.5">
            {projectsPortfolio.intro}
          </p>
        </div>

        {single ? (
          <div data-reveal="up" style={revealDelay(300)}>
            <ProjectCard project={publishedProjects[0]} variant="featured" />
          </div>
        ) : (
          <ul className="grid-cards">
            {publishedProjects.map((project, i) => (
              <li key={project.id} data-reveal="up" style={revealDelay((i % 3) * 120)}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
