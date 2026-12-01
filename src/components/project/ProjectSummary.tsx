import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'
import { ImageCaption } from '../ui/ImageLabel'
import { SectionHeading } from '../ui/SectionHeading'

/**
 * Development summary (reference: "Project summary", a grey band with a white card of
 * label / value rows). Confirmed facts only: anything not in `summaryCard.facts` is
 * simply absent. Paired with an aerial render from 1024 px.
 */
export function ProjectSummary({ project }: { project: Project }) {
  const card = project.summaryCard
  if (!card) return null
  return (
    <section id={projectAnchors.summary} aria-labelledby="summary-title" className="section bg-surface-alt">
      <div className="container-page">
        <div className="mx-auto max-w-[46rem] text-center">
          <SectionHeading
            kicker={card.kicker}
            title={<span id="summary-title">{card.title}</span>}
            rule={false}
            className="mx-auto [&_.kicker]:justify-center"
          />
          {card.intro && (
            <p data-reveal="up" style={revealDelay(450)} className="mx-auto mt-6 max-w-[38rem] leading-[1.7] text-fg-muted">
              {card.intro}
            </p>
          )}
        </div>

        <div className={`mt-12 grid gap-5 md:mt-14 ${card.image ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : ''}`}>
          {card.image && (
            <figure data-reveal="mask" className="relative min-h-[16rem] overflow-hidden rounded-card bg-stone-200 sm:min-h-[22rem]">
              <AssetImage asset={card.image} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0 size-full object-cover" />
              {project.imageNote && <ImageCaption>{projectLabels.visualisation}</ImageCaption>}
            </figure>
          )}

          <dl
            data-reveal="up"
            style={revealDelay(300)}
            className="grid content-center rounded-card bg-white px-6 py-4 md:grid-cols-2 md:gap-x-10 md:px-10 md:py-8"
          >
            {card.facts.map((fact) => (
              <div key={fact.label} className="border-b border-line py-5 last:border-b-0 md:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
                <dt className="font-sans text-[0.6875rem] font-semibold tracking-[0.2em] text-fg-subtle uppercase">{fact.label}</dt>
                <dd className="mt-2 text-[1.0625rem] leading-snug font-semibold text-fg">
                  {fact.value}
                  {fact.note && <span className="mt-1 block text-sm font-normal text-fg-muted">{fact.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
