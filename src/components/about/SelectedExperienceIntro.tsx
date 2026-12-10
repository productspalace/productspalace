import { useRef } from 'react'
import { aboutAnchors, selectedExperienceIntro } from '../../content/about'
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap'

/**
 * Section 02 — Selected Experience Introduction.
 * Uses site-wide section spacing, container-page alignment, kicker-rule,
 * Newsreader light type-h2 and fg-muted body scale.
 */
export function SelectedExperienceIntro() {
  const sectionRef = useRef<HTMLElement>(null)
  const { eyebrow, headlineLines, note } = selectedExperienceIntro

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-intro-reveal]', {
          y: 24,
          autoAlpha: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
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
      id={aboutAnchors.archive}
      aria-labelledby="about-archive-title"
      className="section scroll-mt-[var(--about-head)] bg-surface"
    >
      <div className="container-page grid items-end gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
        <div data-intro-reveal>
          <p className="kicker kicker-rule mb-5 md:mb-6">{eyebrow}</p>
          <h2 id="about-archive-title" className="type-h2 text-fg">
            {headlineLines[0]}
            <br />
            {headlineLines[1]}
          </h2>
        </div>

        <div data-intro-reveal className="max-w-[28rem] md:justify-self-end">
          <p className="leading-[1.75] text-fg-muted">{note}</p>
        </div>
      </div>
    </section>
  )
}
