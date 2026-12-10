import { useRef } from 'react'
import { aboutAnchors, aboutClosing } from '../../content/about'
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap'

/**
 * Section 07 — Closing section.
 * Uses the site's `theme-dark` espresso surface, `kicker`, `type-h2`,
 * `container-page`, `section` spacing and primary `btn btn-primary` button
 * while preserving the reference's horizontal closing composition.
 */
export function AboutCTA() {
  const sectionRef = useRef<HTMLElement>(null)
  const { eyebrow, headline, subtext, cta } = aboutClosing

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-closing-reveal]', {
          y: 22,
          autoAlpha: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true,
          },
        })
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id={aboutAnchors.closing}
      aria-labelledby="about-closing-title"
      className="theme-dark section border-b border-white/10"
    >
      <div className="container-page flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <div data-closing-reveal className="max-w-[38rem]">
          <p className="kicker mb-5 text-brass-400 md:mb-6">{eyebrow}</p>
          <h2 id="about-closing-title" className="type-h2 text-white">
            {headline}
          </h2>
          <p className="mt-5 max-w-[32rem] leading-[1.75] text-fg-muted">{subtext}</p>
        </div>

        <div data-closing-reveal className="flex-none">
          <a href={cta.href} className="btn btn-primary min-h-[3.125rem] hover:text-white">
            {cta.label}
          </a>
        </div>
      </div>
    </section>
  )
}
