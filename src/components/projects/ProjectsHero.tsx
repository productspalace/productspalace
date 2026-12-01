import { projectsAnchors, projectsHero } from '../../content/projects-page'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'

/**
 * Projects hero (reference: the listing banner, docs/projects-reference-audit.md §1.2):
 * a darkened full-bleed image under the transparent header, with a centred kicker,
 * display H1 and paragraph. ~694 px on desktop, ~440 px under the mobile bar. The
 * render is labelled as a visualisation in the corner.
 */
export function ProjectsHero() {
  return (
    <section
      id={projectsAnchors.top}
      aria-labelledby="projects-title"
      className="relative isolate flex min-h-[27.5rem] flex-col justify-center overflow-hidden bg-ink-950 text-white md:min-h-[32rem] xl:min-h-[43.375rem]"
    >
      <AssetImage
        asset={projectsHero.image}
        decorative
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950/60" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(15_13_10/0.35),rgb(15_13_10/0)_70%),linear-gradient(to_bottom,rgb(15_13_10/0.45),rgb(15_13_10/0)_35%)]"
      />

      <div className="container-page py-20 text-center xl:pt-40 xl:pb-28">
        <div data-reveal="up" style={revealDelay(400)}>
          <p className="kicker mb-5 justify-center text-brass-400 md:mb-7">{projectsHero.kicker}</p>
          <h1
            id="projects-title"
            className="mx-auto max-w-[13em] font-display text-[clamp(2.5rem,1.2rem+4.4vw,5rem)] leading-[1.04] font-light tracking-[-0.02em] text-balance"
          >
            {projectsHero.title}
          </h1>
        </div>
        <p data-reveal="up" style={revealDelay(500)} className="mx-auto mt-6 max-w-[37.5rem] text-[1.0625rem] leading-[1.65] text-white/80 md:mt-7 md:text-lg">
          {projectsHero.text}
        </p>
      </div>

      <p className="absolute right-4 bottom-4 text-[0.6875rem] font-medium tracking-[0.06em] text-white/70 md:right-6 md:bottom-5">{projectsHero.imageNote}</p>
    </section>
  )
}
