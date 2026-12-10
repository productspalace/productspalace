import { useRef } from 'react'
import type { TimelineChapter } from '../../content/about'
import { gsap, MOTION_OK, useGSAP } from '../../lib/gsap'
import { ChapterGallery } from './ChapterGallery'

type ExperienceChapterProps = {
  chapter: TimelineChapter
}

/**
 * Reusable chapter wrapper for each of the 7 thematic experience chapters.
 * Uses Products Palace's site-wide kicker-rule, type-h2 and vertical section spacing.
 */
export function ExperienceChapter({ chapter }: ExperienceChapterProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const headingId = `chapter-${chapter.id}-title`

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-chapter-head]', {
          y: 22,
          autoAlpha: 0,
          duration: 0.7,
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
      id={chapter.id}
      aria-labelledby={headingId}
      className="about-chapter"
    >
      <header data-chapter-head className="mb-8 md:mb-10">
        <p className="kicker kicker-rule mb-5 md:mb-6">{chapter.eyebrow}</p>
        <h2 id={headingId} className="type-h2 text-fg">
          {chapter.heading}
        </h2>
      </header>

      <ChapterGallery chapterTitle={chapter.navLabel} photos={chapter.photos} />
    </section>
  )
}
