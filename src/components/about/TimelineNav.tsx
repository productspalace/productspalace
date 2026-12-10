import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react'
import type { AboutChapterId, TimelineChapter } from '../../content/about'
import { scrollToAboutChapter } from '../../hooks/useAboutTimeline'

type TimelineNavProps = {
  chapters: readonly TimelineChapter[]
  activeChapter: AboutChapterId
  progress: number
}

type ProgressStyle = CSSProperties & {
  '--timeline-progress': string
}

/**
 * Section 03 — Sticky category-based timeline navigation rail.
 * Aligned to container-page with SiteHeader-consistent link typography,
 * theme line borders and brass accent active state & progress bar.
 */
export function TimelineNav({ chapters, activeChapter, progress }: TimelineNavProps) {
  const navRef = useRef<HTMLElement>(null)
  const linkRefs = useRef<Partial<Record<AboutChapterId, HTMLAnchorElement | null>>>({})

  useEffect(() => {
    const container = navRef.current
    const activeLink = linkRefs.current[activeChapter]
    if (!container || !activeLink) return
    if (container.scrollWidth <= container.clientWidth) return

    const targetScrollLeft =
      activeLink.offsetLeft - container.clientWidth / 2 + activeLink.clientWidth / 2
    container.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior: 'smooth',
    })
  }, [activeChapter])

  const handleSelect = (event: MouseEvent<HTMLAnchorElement>, chapterId: AboutChapterId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    scrollToAboutChapter(chapterId)
  }

  const progressStyle: ProgressStyle = {
    '--timeline-progress': progress.toFixed(4),
  }

  return (
    <div data-about-rail className="about-archive-nav">
      <nav
        ref={navRef}
        aria-label="Experience timeline categories"
        className="container-page about-chapter-nav"
      >
        {chapters.map((chapter) => {
          const isCurrent = chapter.id === activeChapter
          return (
            <a
              key={chapter.id}
              ref={(el) => {
                linkRefs.current[chapter.id] = el
              }}
              href={`#${chapter.id}`}
              aria-current={isCurrent ? 'location' : undefined}
              onClick={(event) => handleSelect(event, chapter.id)}
              className="about-chapter-nav-link"
            >
              {chapter.navLabel}
            </a>
          )
        })}
      </nav>
      <div aria-hidden="true" className="about-overall-track">
        <span className="about-overall-fill" style={progressStyle} />
      </div>
    </div>
  )
}
