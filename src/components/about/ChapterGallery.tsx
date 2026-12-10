import { useRef, type KeyboardEvent, type TouchEvent } from 'react'
import type { TimelinePhoto } from '../../content/about'
import { useChapterStepSync } from '../../hooks/useAboutTimeline'
import { Icon } from '../ui/Icon'

type ChapterGalleryProps = {
  chapterTitle: string
  photos: readonly TimelinePhoto[]
}

const padNumber = (value: number) => String(value).padStart(2, '0')

/**
 * Reusable scrollytelling gallery reproducing the reference sticky-stage +
 * scrollable-step composition using Products Palace's design tokens (rounded-card
 * imagery, ink-950 scrim, brass accent meter, Newsreader light step headings).
 */
export function ChapterGallery({ chapterTitle, photos }: ChapterGalleryProps) {
  const stepRefs = useRef<(HTMLElement | null)[]>([])
  const touchStartX = useRef<number | null>(null)
  const { activeIndex, selectStep } = useChapterStepSync(stepRefs, photos.length)

  const currentPhoto = photos[activeIndex] ?? photos[0]
  const total = photos.length
  const progressPercent = total > 0 ? ((activeIndex + 1) / total) * 100 : 0

  const goPrev = () => {
    if (activeIndex > 0) selectStep(activeIndex - 1)
  }

  const goNext = () => {
    if (activeIndex < total - 1) selectStep(activeIndex + 1)
  }

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectStep(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectStep(total - 1)
    }
  }

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
    const deltaX = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(deltaX) < 42) return
    if (deltaX < 0) goNext()
    else goPrev()
  }

  return (
    <div className="about-sequence">
      {/* Left column: Sticky prominent photograph stage */}
      <div className="about-stage-wrap">
        <div
          role="region"
          aria-roledescription="gallery"
          aria-label={`${chapterTitle} photographs`}
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="about-stage focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
        >
          <div className="about-imageplane">
            {photos.map((photo, index) => {
              const isActive = index === activeIndex
              const isNearby = Math.abs(index - activeIndex) <= 2 || index === 0
              const fitClass = photo.fit === 'contain' ? 'about-frame--contain' : 'about-frame--cover'

              return (
                <img
                  key={photo.id}
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading={isNearby ? 'eager' : 'lazy'}
                  decoding="async"
                  aria-hidden={!isActive}
                  style={photo.position ? { objectPosition: photo.position } : undefined}
                  className={`about-frame ${fitClass} ${isActive ? 'about-frame--active' : ''}`}
                />
              )
            })}

            <div className="about-frame-note">
              <div className="min-w-0 pr-2">
                <p
                  aria-live="polite"
                  className="truncate text-small font-medium text-white md:text-[0.9375rem]"
                >
                  {currentPhoto.title}
                </p>
              </div>

              <div className="flex flex-none items-center gap-2.5 md:gap-3">
                <span className="text-xs font-semibold tracking-[0.12em] text-white/95 tabular-nums">
                  {padNumber(activeIndex + 1)} / {padNumber(total)}
                </span>

                {total > 1 && (
                  <div className="flex items-center gap-1" role="group" aria-label="Photograph controls">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={activeIndex === 0}
                      aria-label="Previous photograph"
                      className="grid size-7 cursor-pointer place-items-center border border-white/25 bg-ink-950/45 text-white transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-accent-fg disabled:cursor-default disabled:opacity-35 md:size-8"
                    >
                      <Icon name="arrow-left" size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={activeIndex === total - 1}
                      aria-label="Next photograph"
                      className="grid size-7 cursor-pointer place-items-center border border-white/25 bg-ink-950/45 text-white transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-accent-fg disabled:cursor-default disabled:opacity-35 md:size-8"
                    >
                      <Icon name="arrow-right" size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div aria-hidden="true" className="about-frame-meter">
              <span
                className="about-frame-meter-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Scrollable & clickable editorial step titles */}
      <div className="about-steps" aria-label={`${chapterTitle} sequence`}>
        {photos.map((photo, index) => {
          const isCurrent = index === activeIndex
          return (
            <article
              key={photo.id}
              id={photo.id}
              ref={(el) => {
                stepRefs.current[index] = el
              }}
              className={`about-step ${isCurrent ? 'about-step--current' : ''}`}
            >
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => selectStep(index)}
                className="about-step-trigger"
              >
                <span className="block font-display text-[1.375rem] leading-[1.2] font-light tracking-[-0.015em] text-balance md:text-[clamp(1.375rem,1.1rem+0.9vw,1.875rem)]">
                  {photo.title}
                </span>
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
