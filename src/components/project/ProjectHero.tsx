import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { onThisPage } from '../../content/site'
import { revealDelay } from '../../lib/reveal'
import { SerenovaBrochureRequest } from './SerenovaBrochureRequest'
import { GetInTouchButton } from '../enquiry/GetInTouchButton'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'

/**
 * Immersive hero (reference: the project banner, docs/projects-reference-audit.md §1.3):
 * the hero render full-bleed under the transparent header, a centred kicker, the
 * project's name, its line and two actions, and a fact bar on the hero's foot
 * from 1024 px (hidden on phones, as in the reference; the summary repeats the facts).
 *
 * No project-specific loader: the shared loader settles this section (`#main >
 * :first-child`) and the text rises in once it has gone (`data-reveal`).
 */
export function ProjectHero({ project }: { project: Project }) {
  const facts = project.facts ?? []
  return (
    <section
      id={projectAnchors.top}
      aria-labelledby="project-title"
      className="relative isolate flex min-h-[34rem] flex-col overflow-hidden bg-ink-950 text-white md:min-h-[42rem] lg:min-h-[46rem] xl:h-[min(100svh,60rem)] xl:min-h-[46rem]"
    >
      <AssetImage
        asset={project.images.hero}
        decorative
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      {/* Even tint, deeper under the transparent header and behind the fact bar */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950/40" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_48%,rgb(15_13_10/0.45),rgb(15_13_10/0)_75%),linear-gradient(to_bottom,rgb(15_13_10/0.55),rgb(15_13_10/0)_30%,rgb(15_13_10/0)_62%,rgb(15_13_10/0.6))]"
      />

      <div className="container-page flex flex-1 flex-col items-center justify-center py-20 text-center md:py-24 xl:pt-36 xl:pb-[calc(6.5rem+4rem)]">
        <p data-reveal="up" style={revealDelay(300)} className="kicker mb-6 justify-center text-center text-brass-400 md:mb-8">
          {project.kicker}
        </p>
        <h1
          id="project-title"
          data-reveal="up"
          style={revealDelay(400)}
          className="font-display text-[clamp(3.5rem,1.5rem+8vw,8.5rem)] leading-[0.95] font-light tracking-[-0.03em]"
        >
          {project.name}
        </h1>
        <p
          data-reveal="up"
          style={revealDelay(500)}
          className="mt-6 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.2] font-light italic md:mt-8"
        >
          {project.headline}
        </p>
        <p data-reveal="up" style={revealDelay(550)} className="mt-4 max-w-[33rem] leading-[1.65] text-white/80 md:mt-5 md:text-lg">
          {project.intro}
        </p>
        <div data-reveal="up" style={revealDelay(650)} className="mt-8 flex flex-wrap items-center justify-center gap-x-9 gap-y-5 md:mt-10">
          <GetInTouchButton project={project.slug} className="btn btn-primary min-h-[3.125rem] hover:text-white">
            {project.enquiry.label}
          </GetInTouchButton>
          {project.slug === 'serenova' ? (
            <SerenovaBrochureRequest />
          ) : (
            <a href={onThisPage(projectAnchors.story)} className="link-arrow text-white">
              {projectLabels.discover(project.name)}
              <Icon name="arrow-right" size={19} />
            </a>
          )}
        </div>
      </div>

      {project.imageNote && (
        <p className="absolute right-4 bottom-4 text-[0.6875rem] font-medium tracking-[0.06em] text-white/70 md:right-6 lg:bottom-[calc(6.5rem+1rem)]">
          {projectLabels.visualisation}
        </p>
      )}

      {facts.length > 0 && (
        <div className="absolute inset-x-0 bottom-0 hidden h-[6.5rem] border-t border-white/10 bg-black/35 backdrop-blur-md lg:block">
          <dl className="container-page grid h-full" style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}>
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col justify-center border-r border-white/10 px-6 first:pl-0 last:border-r-0">
                <dt className="order-2 mt-2 font-display text-[0.6875rem] tracking-[0.24em] text-white/70 uppercase">{fact.label}</dt>
                <dd className="order-1 font-display text-[1.75rem] leading-none font-light text-white xl:text-[2rem]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
