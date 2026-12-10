import type { CSSProperties } from 'react'
import { aboutAnchors, aboutHero } from '../../content/about'
import { PARALLAX_LAYER, useParallax } from '../../hooks/useParallax'
import { revealDelay } from '../../lib/reveal'

type FocalStyle = CSSProperties & {
  '--img-pos-mobile'?: string
  '--img-pos-desktop'?: string
}

/**
 * Section 01 — About hero.
 * Follows the timeline hero composition while using Products Palace's site-wide
 * typography (kicker, Newsreader light display scale, text-lead), warm ink scrims,
 * container-page alignment, and square button primitives.
 */
export function AboutHero() {
  const parallaxRef = useParallax<HTMLDivElement>()
  const { eyebrow, headlineLines, subtitle, cta, image } = aboutHero

  const focalStyle: FocalStyle = {
    '--img-pos-mobile': image.mobilePosition ?? image.position ?? '55% 50%',
    '--img-pos-desktop': image.position ?? '56% 50%',
  }

  return (
    <section
      id={aboutAnchors.top}
      aria-labelledby="about-hero-title"
      className="relative isolate flex min-h-[30rem] flex-col justify-center overflow-hidden bg-ink-950 text-white md:min-h-[36rem] lg:min-h-[40rem] xl:min-h-[46rem]"
    >
      <div ref={parallaxRef} aria-hidden="true" className={`${PARALLAX_LAYER} -z-20`}>
        <img
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          style={focalStyle}
          className="img-focal size-full object-cover"
        />
      </div>

      {/* Site-standard warm ink scrims for transparent header and text legibility */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink-950/45" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(15_13_10/0.78)_0%,rgb(15_13_10/0.42)_52%,rgb(15_13_10/0.08)_100%),linear-gradient(to_bottom,rgb(15_13_10/0.5)_0%,rgb(15_13_10/0)_28%,rgb(15_13_10/0)_65%,rgb(15_13_10/0.45)_100%)]"
      />

      <div className="container-page py-20 md:py-24 xl:pt-44 xl:pb-28">
        <div data-reveal="up" style={revealDelay(250)}>
          <p className="kicker mb-5 text-brass-400 md:mb-7">{eyebrow}</p>
          <h1
            id="about-hero-title"
            className="type-display max-w-[12em] text-white"
          >
            {headlineLines[0]}
            <br />
            {headlineLines[1]}
          </h1>
        </div>

        <p
          data-reveal="up"
          style={revealDelay(360)}
          className="mt-6 max-w-[31rem] text-lead leading-[1.6] text-white/85 md:mt-7"
        >
          {subtitle}
        </p>

        <div data-reveal="up" style={revealDelay(460)} className="mt-8 md:mt-9">
          <a
            href={cta.href}
            className="btn min-h-[3.125rem] border-brass-400/75 text-white hover:border-accent hover:bg-accent hover:text-accent-fg"
          >
            {cta.label}
          </a>
        </div>
      </div>
    </section>
  )
}
