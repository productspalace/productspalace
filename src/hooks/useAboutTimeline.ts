import { useCallback, useEffect, useState, type RefObject } from 'react'
import type { AboutChapterId } from '../content/about'
import { prefersReducedMotion } from '../lib/gsap'
import { scrollToTarget } from '../lib/smooth-scroll'

/**
 * Returns the pixel height of the fixed SiteHeader plus the sticky About timeline nav,
 * so programmatic scrolls to chapters and steps land cleanly beneath both bars.
 */
export function getAboutScrollOffset(): number {
  const styles = getComputedStyle(document.documentElement)
  const isDesktopHeader = window.matchMedia('(min-width: 75rem)').matches
  const headerToken = isDesktopHeader ? '--spacing-header-sticky' : '--spacing-header-mobile'
  const headerPx = parseFloat(styles.getPropertyValue(headerToken)) * 16 || (isDesktopHeader ? 64 : 90)
  const railEl = document.querySelector<HTMLElement>('[data-about-rail]')
  const railPx = railEl ? railEl.getBoundingClientRect().height : 57
  return headerPx + railPx + 12
}

/** Smoothly scrolls to a chapter section, clearing both SiteHeader and the sticky TimelineNav. */
export function scrollToAboutChapter(chapterId: AboutChapterId) {
  const el = document.getElementById(chapterId)
  if (!el) return
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - getAboutScrollOffset())
  scrollToTarget(top)
  history.replaceState(null, '', `#${chapterId}`)
}

/**
 * Tracks the currently active chapter and continuous 0..1 progress across the timeline
 * container, matching the reference's sticky rail and progress bar behaviour.
 */
export function useAboutTimelineScroll(
  timelineRef: RefObject<HTMLDivElement | null>,
  chapterIds: readonly AboutChapterId[],
) {
  const [activeChapter, setActiveChapter] = useState<AboutChapterId>(chapterIds[0])
  const [progress, setProgress] = useState(0)

  const sync = useCallback(() => {
    const timelineEl = timelineRef.current
    if (!timelineEl) return

    const triggerY = getAboutScrollOffset() + Math.min(window.innerHeight * 0.16, 120)
    let current = chapterIds[0]

    for (const id of chapterIds) {
      const section = document.getElementById(id)
      if (!section) continue
      if (section.getBoundingClientRect().top <= triggerY) {
        current = id
      }
    }

    setActiveChapter(current)

    const rect = timelineEl.getBoundingClientRect()
    const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.65)
    const travelled = Math.min(Math.max(0, -rect.top + window.innerHeight * 0.25), totalScrollable)
    setProgress(travelled / totalScrollable)
  }, [chapterIds, timelineRef])

  useEffect(() => {
    let rafId = 0
    const onScrollOrResize = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        sync()
      })
    }

    sync()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [sync])

  return { activeChapter, progress }
}

/**
 * Tracks the active photograph step inside a single chapter based on scroll position
 * (matching the reference's 55% desktop / 72% mobile trigger line), while also
 * allowing direct selection via step click, keyboard arrows, swipe or prev/next controls.
 */
export function useChapterStepSync(
  stepRefs: RefObject<(HTMLElement | null)[]>,
  photoCount: number,
) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) return

    let rafId = 0
    const updateFromScroll = () => {
      rafId = 0
      const nodes = stepRefs.current
      if (!nodes || nodes.length === 0) return

      const triggerLine = window.innerHeight * (window.innerWidth > 760 ? 0.55 : 0.72)
      let nextIndex = 0
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        if (!node) continue
        if (node.getBoundingClientRect().top <= triggerLine) {
          nextIndex = i
        }
      }
      setActiveIndex(nextIndex)
    }

    const schedule = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateFromScroll)
    }

    updateFromScroll()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [stepRefs, photoCount])

  const selectStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(photoCount - 1, index))
      setActiveIndex(clamped)

      if (prefersReducedMotion()) return

      const targetEl = stepRefs.current?.[clamped]
      if (!targetEl) return
      const triggerRatio = window.innerWidth > 760 ? 0.45 : 0.64
      const desiredTop =
        targetEl.getBoundingClientRect().top + window.scrollY - window.innerHeight * triggerRatio
      scrollToTarget(Math.max(0, desiredTop))
    },
    [photoCount, stepRefs],
  )

  return { activeIndex, selectStep }
}
