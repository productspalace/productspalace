import { useMemo, useRef } from 'react'
import '../styles/about.css'
import { AboutCTA } from '../components/about/AboutCTA'
import { AboutHero } from '../components/about/AboutHero'
import { ExperienceChapter } from '../components/about/ExperienceChapter'
import { PhotoCredits } from '../components/about/PhotoCredits'
import { SelectedExperienceIntro } from '../components/about/SelectedExperienceIntro'
import { TimelineNav } from '../components/about/TimelineNav'
import { timelineChapters } from '../content/about'
import { useAboutTimelineScroll } from '../hooks/useAboutTimeline'

/**
 * Redesigned About page following the Products Palace Project Timeline blueprint:
 * hero → selected experience intro → sticky category rail with continuous progress →
 * seven scrollytelling experience chapters (water & pipelines through pools & outdoor
 * spaces) → archival photo credits → dark closing CTA above the shared SiteFooter.
 */
export function AboutPage() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const chapterIds = useMemo(() => timelineChapters.map((chapter) => chapter.id), [])
  const { activeChapter, progress } = useAboutTimelineScroll(timelineRef, chapterIds)

  return (
    <div className="about-timeline-page">
      <AboutHero />
      <SelectedExperienceIntro />
      <div>
        <TimelineNav
          chapters={timelineChapters}
          activeChapter={activeChapter}
          progress={progress}
        />

        <div ref={timelineRef} className="container-page">
          {timelineChapters.map((chapter) => (
            <ExperienceChapter key={chapter.id} chapter={chapter} />
          ))}
        </div>
      </div>

      <PhotoCredits />
      <AboutCTA />
    </div>
  )
}
