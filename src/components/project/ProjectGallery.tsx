import { useEffect, useRef, useState } from 'react'
import type { ImageAsset } from '../../content/assets'
import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { useSnapTrack } from '../../hooks/useSnapTrack'
import { revealDelay } from '../../lib/reveal'
import { setScrollLocked } from '../../lib/smooth-scroll'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'
import { SectionHeading } from '../ui/SectionHeading'

const labels = projectLabels.gallery
const pad = (n: number) => String(n).padStart(2, '0')

/** Full-screen viewer (native <dialog>: focus trap, Escape and inert page for free). */
function Lightbox({ images, index, onChange, onClose }: { images: ImageAsset[]; index: number | null; onChange: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const open = index !== null

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      setScrollLocked(true)
    } else if (!open && dialog.open) {
      dialog.close()
    }
    return () => {
      if (open) setScrollLocked(false)
    }
  }, [open])

  const image = open ? images[index] : undefined
  const go = (step: number) => open && onChange((index + step + images.length) % images.length)

  return (
    <dialog
      ref={ref}
      aria-label={labels.dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink-950/95 p-0 text-white backdrop:bg-black/80"
    >
      {image && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 md:py-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-white/80 uppercase" aria-live="polite">
              {pad((index ?? 0) + 1)} {labels.of} {pad(images.length)}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 transition-colors hover:border-accent hover:bg-accent hover:text-accent-fg"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 md:px-24">
            <AssetImage key={image.id} asset={image} loading="eager" sizes="100vw" className="max-h-full w-auto max-w-full animate-text-enter object-contain" />
            <figcaption className="max-w-[48rem] px-2 py-4 text-center text-sm leading-[1.6] text-white/75">{image.alt}</figcaption>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={labels.previous}
              className="btn-round absolute top-1/2 left-4 hidden -translate-y-1/2 border-white/40 text-white md:inline-grid"
            >
              <Icon name="arrow-left" size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={labels.next}
              className="btn-round absolute top-1/2 right-4 hidden -translate-y-1/2 border-white/40 text-white md:inline-grid"
            >
              <Icon name="arrow-right" size={20} />
            </button>
          </figure>

          <div className="flex justify-center gap-3 pb-6 md:hidden">
            <button type="button" onClick={() => go(-1)} aria-label={labels.previous} className="btn-round border-white/40 text-white">
              <Icon name="arrow-left" size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className="btn-round border-white/40 text-white">
              <Icon name="arrow-right" size={20} />
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}

/**
 * Gallery (reference: two-up image carousel). A native scroll-snap filmstrip
 * (useSnapTrack + round arrows, as the promise and moment tracks): every image keeps
 * its own aspect ratio at a fixed height, so nothing is cropped. Each opens the
 * lightbox. The visualisation note sits under the strip.
 */
export function ProjectGallery({ project }: { project: Project }) {
  const images = project.images.gallery ?? []
  const { trackRef, index, count, prev, next } = useSnapTrack<HTMLUListElement>()
  const [open, setOpen] = useState<number | null>(null)
  if (images.length === 0) return null
  const copy = project.galleryCopy ?? { kicker: projectLabels.gallery.dialog, title: projectLabels.gallery.dialog }

  return (
    <section id={projectAnchors.gallery} aria-labelledby="gallery-title" className="section overflow-hidden bg-surface-alt">
      <div className="container-page">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12">
          <SectionHeading kicker={copy.kicker} title={<span id="gallery-title">{copy.title}</span>} />
          <div className="flex items-center gap-5" data-reveal="up" style={revealDelay(450)}>
            <span aria-hidden="true" className="text-xs font-semibold tracking-[0.16em] text-fg-subtle uppercase">
              {pad(index + 1)} / {pad(count || images.length)}
            </span>
            <div className="flex gap-2.5">
              <button type="button" className="btn-round" onClick={prev} disabled={index === 0} aria-label={labels.previous}>
                <Icon name="arrow-left" size={18} />
              </button>
              <button type="button" className="btn-round" onClick={next} disabled={index >= count - 1} aria-label={labels.next}>
                <Icon name="arrow-right" size={18} />
              </button>
            </div>
          </div>
        </div>

        <ul
          ref={trackRef}
          className="scrollbar-none -mx-gutter flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-gutter px-gutter md:gap-5"
          data-reveal="up"
          style={revealDelay(300)}
        >
          {images.map((image, i) => (
            <li key={image.id} className="flex-none snap-start">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group block cursor-zoom-in overflow-hidden rounded-card bg-stone-200"
                aria-label={`${labels.open}: ${image.alt}`}
              >
                <AssetImage
                  asset={image}
                  decorative
                  sizes="(min-width: 1024px) 760px, 90vw"
                  className="block h-[14rem] w-auto max-w-none transition-transform duration-[1100ms] ease-reveal group-hover:scale-105 sm:h-[19rem] lg:h-[26rem] xl:h-[28rem]"
                />
              </button>
            </li>
          ))}
        </ul>

        {(copy.note ?? project.imageNote) && <p className="mt-6 text-sm text-fg-muted">{copy.note ?? project.imageNote}</p>}
      </div>

      <Lightbox images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </section>
  )
}
