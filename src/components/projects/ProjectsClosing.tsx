import { projectsAnchors, projectsClosing } from '../../content/projects-page'
import { revealDelay } from '../../lib/reveal'
import { Icon } from '../ui/Icon'
import { LogoMark } from '../ui/Logo'
import { Highlight } from '../ui/SectionHeading'

/**
 * Closing invitation: a quiet, centred block before the footer. The primary action
 * opens the footer's register form (#contact), the shared enquiry path; the second
 * leads to the featured development.
 */
export function ProjectsClosing() {
  const [before, highlight] = projectsClosing.title
  return (
    <section id={projectsAnchors.closing} aria-labelledby="projects-closing-title" className="bg-white pt-24 pb-24 md:pt-28 md:pb-28">
      <div className="container-page text-center">
        <div data-reveal="up" style={revealDelay(300)}>
          <LogoMark className="mx-auto h-9" />
        </div>
        <h2 id="projects-closing-title" data-reveal="up" style={revealDelay(400)} className="type-h2 mx-auto mt-8 max-w-[15em]">
          {before}
          <Highlight>{highlight}</Highlight>
        </h2>
        <p data-reveal="up" style={revealDelay(450)} className="mx-auto mt-6 max-w-[36rem] leading-[1.75] text-fg-muted">
          {projectsClosing.text}
        </p>
        <div data-reveal="up" style={revealDelay(500)} className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          <a href={projectsClosing.cta.href} className="btn btn-ink">
            {projectsClosing.cta.label}
          </a>
          <a href={projectsClosing.secondary.href} className="link-arrow">
            {projectsClosing.secondary.label}
            <Icon name="arrow-right" size={19} />
          </a>
        </div>
        <p className="mt-12 font-display text-[0.9375rem] text-fg-muted italic">{projectsClosing.signature}</p>
      </div>
    </section>
  )
}
