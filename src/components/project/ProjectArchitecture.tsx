import { projectAnchors } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { PARALLAX_LAYER, useParallax } from '../../hooks/useParallax'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'
import { ImageCaption } from '../ui/ImageLabel'
import { SectionHeading } from '../ui/SectionHeading'

/**
 * Architecture and design (reference: the location / design split, with its image
 * flush to the viewport's left edge from 1024 px). The render drifts inside its frame
 * as the section scrolls (useParallax). Principles are written feature → benefit →
 * outcome → everyday life, using only confirmed features.
 */
export function ProjectArchitecture({ project }: { project: Project }) {
  const layerRef = useParallax<HTMLDivElement>()
  const design = project.architecture
  if (!design) return null
  return (
    <section id={projectAnchors.design} className="bg-white pb-[var(--spacing-section)] lg:py-0">
      <div className="grid lg:grid-cols-2">
        <figure className="relative h-[24rem] overflow-hidden bg-stone-200 sm:h-[30rem] lg:h-auto lg:min-h-[50rem]">
          <div ref={layerRef} className={PARALLAX_LAYER}>
            <AssetImage asset={design.image} sizes="(min-width: 1024px) 50vw, 100vw" className="size-full object-cover" />
          </div>
          {design.imageCaption && <ImageCaption>{design.imageCaption}</ImageCaption>}
        </figure>

        <div className="px-gutter pt-14 lg:flex lg:flex-col lg:justify-center lg:py-[var(--spacing-section)] lg:pr-[max(var(--spacing-gutter),calc((100vw-var(--container-page))/2))] lg:pl-16 xl:pl-24">
          <SectionHeading kicker={design.kicker} title={design.title} />
          <p data-reveal="up" style={revealDelay(450)} className="mt-6 max-w-[34rem] leading-[1.75] text-fg-muted md:mt-8">
            {design.intro}
          </p>
          <ol className="mt-10 border-t border-line">
            {design.principles.map((p, i) => (
              <li key={p.title} data-reveal="up" style={revealDelay(i * 100)} className="grid grid-cols-[2.75rem_minmax(0,1fr)] border-b border-line py-6">
                <span aria-hidden="true" className="pt-1 font-display text-lg text-accent-ink">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-sans text-[0.875rem] leading-[1.5] font-bold tracking-[0.12em] text-fg uppercase">{p.title}</h3>
                  <p className="mt-2 leading-[1.7] text-fg-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
          {design.note && <p className="mt-6 text-sm text-fg-muted">{design.note}</p>}
        </div>
      </div>
    </section>
  )
}
