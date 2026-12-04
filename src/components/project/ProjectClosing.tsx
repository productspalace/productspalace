import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { revealDelay } from '../../lib/reveal'
import { GetInTouchButton } from '../enquiry/GetInTouchButton'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'
import { ImageCaption } from '../ui/ImageLabel'

/**
 * Closing invitation: a warm interior beside the last words and the Get in Touch
 * action, which opens the shared enquiry dialog with this project selected. The
 * reference's on-page form and auto-opening modal are not used.
 */
export function ProjectClosing({ project }: { project: Project }) {
  const closing = project.closing
  if (!closing) return null
  return (
    <section id={projectAnchors.closing} aria-labelledby="project-closing-title" className="section bg-white">
      <div className="container-page grid items-center gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-x-20">
        <figure data-reveal="mask" className="relative aspect-[3/2] overflow-hidden rounded-card bg-stone-200">
          <AssetImage asset={closing.image} sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 size-full object-cover" />
          {project.imageNote && <ImageCaption>{projectLabels.visualisation}</ImageCaption>}
        </figure>

        <div>
          {closing.kicker && (
            <p data-reveal="up" style={revealDelay(350)} className="kicker kicker-rule mb-5 md:mb-6">
              {closing.kicker}
            </p>
          )}
          <h2 id="project-closing-title" data-reveal="up" style={revealDelay(400)} className="type-h2 max-w-[13em]">
            {closing.title}
          </h2>
          <span aria-hidden="true" className="mt-8 mb-7 block h-[3px] w-[3.25rem] bg-accent" />
          <p data-reveal="up" style={revealDelay(450)} className="max-w-[32rem] leading-[1.8] text-fg-muted">
            {closing.text}
          </p>
          <div data-reveal="up" style={revealDelay(500)} className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
            <GetInTouchButton project={project.slug} className="btn btn-ink">
              {project.enquiry.label}
            </GetInTouchButton>
            <a href={projectLabels.allProjects.href} className="link-arrow">
              {projectLabels.allProjects.label}
              <Icon name="arrow-right" size={19} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
