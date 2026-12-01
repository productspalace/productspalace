import { projectsAnchors, projectsPhilosophy } from '../../content/projects-page'
import { revealDelay } from '../../lib/reveal'
import { Highlight, SectionHeading } from '../ui/SectionHeading'

/**
 * Portfolio introduction: why every development starts with the people who will
 * live there. Heading and copy left, three short principles right (numbered, with
 * hairlines), stacked below 1024 px.
 */
export function ProjectsPhilosophy() {
  const [before, highlight] = projectsPhilosophy.title
  return (
    <section id={projectsAnchors.philosophy} className="section bg-white">
      <div className="container-page grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20">
        <div>
          <SectionHeading
            kicker={projectsPhilosophy.kicker}
            title={
              <>
                {before}
                <Highlight>{highlight}</Highlight>
              </>
            }
          />
          <div data-reveal="up" style={revealDelay(450)} className="mt-7 max-w-[38rem] space-y-5 leading-[1.75] text-fg-muted md:mt-9">
            {projectsPhilosophy.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>

        <ol className="border-t border-line">
          {projectsPhilosophy.principles.map((item, i) => (
            <li
              key={item.title}
              data-reveal="up"
              style={revealDelay(i * 120)}
              className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline border-b border-line py-6 md:py-7"
            >
              <span aria-hidden="true" className="font-display text-xl text-accent-ink">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p>
                <span className="block font-sans text-[0.8125rem] font-bold tracking-[0.14em] text-fg uppercase">{item.title}</span>
                <span className="mt-1.5 block font-display text-[1.375rem] leading-[1.35] font-light text-fg md:text-2xl">{item.text}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
