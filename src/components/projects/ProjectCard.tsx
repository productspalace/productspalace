import { projectsPortfolio } from '../../content/projects-page'
import type { Project, ProjectFact } from '../../content/projects'
import { projectRoute } from '../../content/site'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'
import { ImageCaption, ImageLabel } from '../ui/ImageLabel'
import { projectLabels } from '../../content/project-page'

const { labels } = projectsPortfolio

/** Card metadata: confirmed values only. Missing fields are simply left out. */
function cardFacts(project: Project): ProjectFact[] {
  const facts: (ProjectFact | false | undefined)[] = [
    project.residenceSummary ? { label: labels.residences, value: project.residenceSummary } : undefined,
    project.location ? { label: labels.location, value: project.location.label } : undefined,
    project.type ? { label: labels.type, value: project.type } : undefined,
    project.statusLabel ? { label: labels.status, value: project.statusLabel } : undefined,
  ]
  return facts.filter((f): f is ProjectFact => Boolean(f))
}

/**
 * A development in the portfolio. As in the reference, the image and the name link to
 * the project page (the image link is skipped by keyboard and screen readers, so each
 * card is one stop).
 *
 * - `featured`: wide, image-led composition with description, facts and CTA. Used
 *   while there is a single published development, so one project never looks like
 *   a sparse grid.
 * - `grid`: the reference's card (image ≈ 1.37 : 1, serif name, pin + location or
 *   status), for the 3-column grid once there are several.
 */
export function ProjectCard({
  project,
  variant = 'grid',
  headingLevel = 'h3',
}: {
  project: Project
  variant?: 'featured' | 'grid'
  headingLevel?: 'h2' | 'h3'
}) {
  const href = projectRoute(project.slug)
  const Heading = headingLevel
  const image = project.images.card ?? project.images.featured
  const caption = image.visualisation ? <ImageCaption as="span">{projectLabels.visualisation}</ImageCaption> : null

  if (variant === 'grid') {
    return (
      <article className="group">
        <a href={href} tabIndex={-1} aria-hidden="true" className="media relative block aspect-[367/268]">
          <AssetImage asset={image} decorative sizes="(min-width: 1200px) 420px, (min-width: 768px) 50vw, 100vw" />
          {caption}
        </a>
        <Heading className="mt-5 font-display text-[1.5625rem] leading-[1.15] font-light tracking-[-0.01em] text-fg">
          <a href={href} className="transition-colors duration-300 hover:text-accent-ink">
            {project.name}
          </a>
        </Heading>
        {(project.location?.label ?? project.statusLabel ?? project.type) && (
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-fg-muted">
            <Icon name="pin" size={16} aria-hidden="true" className="text-accent" />
            {project.location?.label ?? project.statusLabel ?? project.type}
          </p>
        )}
      </article>
    )
  }

  const facts = cardFacts(project)
  return (
    <article className="grid overflow-hidden rounded-card bg-white lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <a
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="media relative block aspect-[16/11] rounded-none sm:aspect-[16/10] lg:aspect-auto lg:min-h-[34rem]"
      >
        <AssetImage asset={image} decorative sizes="(min-width: 1024px) 58vw, 100vw" />
        {caption}
      </a>

      <div className="relative flex flex-col justify-between gap-10 px-6 py-8 md:px-10 md:py-11 xl:px-14 xl:py-14">
        <div>
          {project.statusLabel && <ImageLabel className="w-fit">{project.statusLabel}</ImageLabel>}
          <Heading className={`${project.statusLabel ? 'mt-8 ' : ''}font-display text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-none font-light tracking-[-0.02em] text-fg`}>
            <a href={href} className="transition-colors duration-300 hover:text-accent-ink">
              {project.name}
            </a>
          </Heading>
          <span aria-hidden="true" className="mt-7 mb-6 block h-[3px] w-[3.25rem] bg-accent" />
          <p className="max-w-[30rem] leading-[1.8] text-fg-muted">{project.description}</p>
        </div>

        <div>
          <dl className="grid gap-x-6 border-t border-line sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="border-b border-line py-4">
                <dt className="text-[0.6875rem] font-semibold tracking-[0.14em] text-fg-subtle uppercase">{f.label}</dt>
                <dd className="mt-1.5 font-semibold text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
          <a href={href} className="link-arrow mt-8">
            {labels.explore} {project.name}
            <Icon name="arrow-right" size={19} />
          </a>
        </div>
      </div>
    </article>
  )
}
