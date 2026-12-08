import { firstAddress } from '../../content/home'
import { anchors } from '../../content/site'
import { PARALLAX_LAYER, useParallax } from '../../hooks/useParallax'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'
import { ImageCaption, ImageLabel } from '../ui/ImageLabel'
import { Highlight } from '../ui/SectionHeading'

/**
 * "Our first address": the featured development (Serenova), in the reference's
 * project-showcase stage (docs/projects-reference-audit.md §1.1): header row with an
 * "explore all" link, then a 56 / 44 image + info panel with a full-width brass CTA
 * bar. One development, so there is no carousel: a strip of three further renders
 * sits under the stage instead, each opening the project page.
 *
 * File name kept from the reference layout (see docs/homepage-content.md).
 */
export function NewsSection() {
  const { project } = firstAddress
  const layerRef = useParallax<HTMLDivElement>()
  const [titleA, titleB] = firstAddress.title
  const previews = project.images.previews ?? []

  return (
    <section id={anchors.firstAddress} aria-labelledby="first-address-title" className="p-2.5">
      <div className="bg-stone-100 pt-14 pb-16 md:pt-[5.3rem] md:pb-24">
        <div className="container-page">
          <div
            className="mb-8 flex flex-col gap-6 md:mb-[3.25rem] lg:flex-row lg:items-end lg:justify-between lg:gap-10"
            data-reveal="up"
            style={revealDelay(400)}
          >
            <div className="max-w-[44rem]">
              <p className="kicker kicker-rule mb-5 md:mb-6">{firstAddress.kicker}</p>
              <h2 id="first-address-title" className="type-h2">
                {titleA}
                <Highlight>{titleB}</Highlight>
              </h2>
              <p className="mt-5 max-w-[36rem] leading-[1.7] text-fg-muted md:mt-6">{firstAddress.intro}</p>
            </div>
            <a href={firstAddress.link.href} className="link-arrow self-start lg:mb-2 lg:self-auto">
              {firstAddress.link.label}
              <Icon name="arrow-right" size={19} />
            </a>
          </div>

          <article
            aria-labelledby="featured-project-name"
            className="flex flex-col bg-white shadow-[0_20px_70px_rgb(0_0_0/0.07)] md:grid md:min-h-[38.125rem] md:grid-cols-[52fr_48fr] lg:grid-cols-[56fr_44fr]"
          >
            <figure className="relative h-[22rem] overflow-hidden bg-ink-800 sm:h-[26rem] md:h-auto">
              <div ref={layerRef} className={PARALLAX_LAYER}>
                <AssetImage
                  asset={project.images.featured}
                  sizes="(min-width: 1024px) 56vw, (min-width: 768px) 52vw, 100vw"
                  className="size-full object-cover"
                />
              </div>
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.25)_0%,rgb(0_0_0/0)_40%)]" />
              <ImageLabel className="absolute top-[1.125rem] left-[1.125rem] md:top-8 md:left-8">{firstAddress.imageLabel}</ImageLabel>
              {project.imageNote && <ImageCaption>Design visualisation</ImageCaption>}
            </figure>

            <div className="flex min-w-0 flex-col justify-between px-6 py-7 md:p-7 lg:px-[clamp(1.75rem,4vw,4rem)] lg:py-[2.2rem]">
              <div className="flex items-center justify-between gap-4 text-xs font-semibold tracking-[0.12em] text-fg-subtle uppercase">
                {firstAddress.panelLabel}
                <Icon name="sparkle" size={29} strokeWidth={1.2} className="animate-spin-slow text-accent" />
              </div>

              <div className="py-8 md:py-[2.2rem]" data-reveal="up" style={revealDelay(300)}>
                {project.statusLabel && (
                  <p className="mb-5 flex items-center gap-3 text-[0.8125rem] font-bold tracking-[0.08em] text-accent-ink uppercase">
                    <span aria-hidden="true" className="h-px w-6 bg-accent" />
                    {project.statusLabel}
                  </p>
                )}
                <h3
                  id="featured-project-name"
                  className="font-display text-[2.6875rem] leading-[1.1] font-normal tracking-[-0.02em] text-fg md:text-[2.75rem] lg:text-[clamp(2.75rem,4.4vw,4.25rem)]"
                >
                  {project.name}
                </h3>
                <span aria-hidden="true" className="mt-7 mb-6 block h-[3px] w-[3.25rem] bg-accent" />
                <p className="mb-6 leading-[1.9] text-fg-muted md:mb-8">{project.description}</p>
                <dl className="grid grid-cols-2 gap-3 border-t border-line py-6 md:gap-5">
                  {project.residenceSummary && (
                    <div>
                      <dt className="mb-2.5 text-xs font-semibold tracking-[0.1em] text-fg-subtle uppercase">{firstAddress.detailLabels.residences}</dt>
                      <dd className="text-base leading-normal font-semibold text-fg">{project.residenceSummary}</dd>
                    </div>
                  )}
                  {project.statusLabel ? (
                    <div>
                      <dt className="mb-2.5 text-xs font-semibold tracking-[0.1em] text-fg-subtle uppercase">{firstAddress.detailLabels.status}</dt>
                      <dd className="text-base leading-normal font-semibold text-fg">{project.statusLabel}</dd>
                    </div>
                  ) : project.type ? (
                    <div>
                      <dt className="mb-2.5 text-xs font-semibold tracking-[0.1em] text-fg-subtle uppercase">{firstAddress.detailLabels.type}</dt>
                      <dd className="text-base leading-normal font-semibold text-fg">{project.type}</dd>
                    </div>
                  ) : null}
                </dl>
                <a
                  href={firstAddress.cta.href}
                  className="group flex w-full items-center justify-between gap-4 bg-accent px-5 py-4 text-[0.8125rem] font-bold tracking-[0.09em] text-accent-fg uppercase transition-[background-color,translate] duration-300 hover:-translate-y-[3px] hover:bg-brass-400"
                >
                  {firstAddress.cta.label}
                  <Icon name="arrow-right" size={23} className="transition-transform duration-300 group-hover:translate-x-[5px]" />
                </a>
              </div>

              {project.imageNote && (
                <p className="border-t border-line pt-[1.125rem] text-[0.6875rem] leading-[1.6] font-semibold tracking-[0.1em] text-fg-subtle uppercase">
                  {project.imageNote}
                </p>
              )}
            </div>
          </article>

          {previews.length > 0 && (
            <div className="mt-8 md:mt-10">
              <h3 className="sr-only">{firstAddress.previewsLabel}</h3>
              <ul className="grid grid-cols-3 gap-2.5 md:gap-5">
                {previews.map(({ label, image }, i) => (
                  <li key={image.id} data-reveal="up" style={revealDelay(i * 120)}>
                    <a href={firstAddress.cta.href} className="group block">
                      <span className="media block aspect-[4/3] rounded-none md:aspect-[16/10]">
                        <AssetImage asset={image} sizes="(min-width: 1320px) 430px, 33vw" />
                      </span>
                      <span className="mt-3 flex items-center justify-between gap-3 text-[0.6875rem] font-semibold tracking-[0.12em] text-fg uppercase md:mt-4 md:text-xs">
                        <span>
                          {label}
                          <span className="sr-only">: {firstAddress.cta.label}</span>
                        </span>
                        <Icon
                          name="arrow-right"
                          size={16}
                          aria-hidden="true"
                          className="hidden text-accent-ink transition-transform duration-300 group-hover:translate-x-1 sm:block"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
