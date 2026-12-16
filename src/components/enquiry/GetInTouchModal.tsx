import { useCallback, useEffect, useRef, useState } from 'react'
import { enquiryCopy } from '../../content/enquiry'
import type { EnquiryContext } from '../../lib/enquiry'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { setScrollLocked } from '../../lib/smooth-scroll'
import { Icon } from '../ui/Icon'
import { EnquiryForm } from './EnquiryForm'

export type EnquiryRequest = { open: boolean; context: EnquiryContext; id: number }

const MOTION = {
  backdropIn: 0.5,
  panelIn: 0.8,
  /** Panel rises this far (px) as it settles. */
  rise: 32,
  itemsAt: 0.18,
  itemStagger: 0.04,
  panelOut: 0.32,
  backdropOut: 0.4,
  reduced: 0.2,
}

/**
 * The one "Get in Touch" dialog, mounted once by EnquiryProvider.
 *
 * Layout reference: the Palton Morgan Holdings pop-up (a centred white card about
 * 760 px wide, centred serif title, close top right, a two-column form and a
 * full-width dark submit), in Products Palace's own type, colour and voice. Unlike
 * the reference it dims the page, locks its scroll and animates in with GSAP:
 * the veil fades in, the card rises and its rows settle in sequence.
 *
 * A native modal <dialog>: the page behind is inert, Tab stays inside, Escape asks
 * to close (animated), and focus returns to the trigger (EnquiryProvider). The
 * dialog itself scrolls when the form is taller than the screen (`data-lenis-prevent`
 * keeps Lenis from swallowing those wheel and touch events).
 */
export function GetInTouchModal({ request, onClosed }: { request: EnquiryRequest; onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const closing = useRef(false)
  const pressStartedOutside = useRef(false)
  /** Remounts the form (fresh fields) after a successful enquiry. */
  const [formKey, setFormKey] = useState(0)

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog?.open || closing.current) return
    closing.current = true
    tl.current?.kill()
    if (prefersReducedMotion()) {
      tl.current = gsap.timeline({ onComplete: () => dialog.close() }).to([panelRef.current, veilRef.current], { opacity: 0, duration: MOTION.reduced, ease: 'none' })
      return
    }
    tl.current = gsap
      .timeline({ onComplete: () => dialog.close() })
      .to(panelRef.current, { opacity: 0, y: MOTION.rise / 2, duration: MOTION.panelOut, ease: 'power2.in' })
      .to(veilRef.current, { opacity: 0, duration: MOTION.backdropOut, ease: 'power2.inOut' }, 0.08)
  }, [])

  // Open: show the dialog, lock the page, move focus in, animate.
  useEffect(() => {
    const dialog = dialogRef.current
    const panel = panelRef.current
    const veil = veilRef.current
    if (!request.open || !dialog || !panel || !veil) return

    closing.current = false
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    setScrollLocked(true)

    // Keyboard and mouse users start typing straight away; on touch screens the
    // keyboard would cover the form, so focus stays on the close button (first in order).
    if (window.matchMedia('(pointer: fine)').matches) {
      panel.querySelector<HTMLElement>('input:not([tabindex="-1"])')?.focus({ preventScroll: true })
    }

    tl.current?.kill()
    const items = panel.querySelectorAll('[data-enquiry-item]')
    if (prefersReducedMotion()) {
      tl.current = gsap.timeline().fromTo([veil, panel], { opacity: 0 }, { opacity: 1, duration: MOTION.reduced, ease: 'none' })
    } else {
      // Opacity only (no visibility): focus has already moved inside the panel.
      tl.current = gsap
        .timeline()
        .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: MOTION.backdropIn, ease: 'power2.out' })
        .fromTo(panel, { opacity: 0, y: MOTION.rise }, { opacity: 1, y: 0, duration: MOTION.panelIn, ease: 'power3.out' }, 0.05)
        .fromTo(
          items,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: MOTION.itemStagger, clearProps: 'opacity,transform' },
          MOTION.itemsAt,
        )
    }

    return () => {
      setScrollLocked(false)
    }
  }, [request.open, request.id])

  useEffect(() => () => void tl.current?.kill(), [])

  // Every way of closing (animated close, a forced Escape, the success button) ends here.
  const handleClosed = () => {
    tl.current?.kill()
    tl.current = null
    closing.current = false
    gsap.set([panelRef.current, veilRef.current], { clearProps: 'opacity,transform' })
    if (panelRef.current?.querySelector('[data-enquiry-sent]')) setFormKey((k) => k + 1)
    onClosed()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="enquiry-title"
      aria-describedby="enquiry-intro"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClose={handleClosed}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent p-0 text-fg backdrop:bg-transparent"
    >
      {/* Veil over the page. Decorative: clicks are handled by the layer above it. */}
      <div ref={veilRef} aria-hidden="true" className="fixed inset-0 bg-espresso-900/75" />

      <div
        className="relative grid min-h-full place-items-center px-3 py-6 sm:px-6 sm:py-10"
        onPointerDown={(e) => {
          pressStartedOutside.current = e.target === e.currentTarget
        }}
        onClick={(e) => {
          // Only a click that starts and ends outside the card closes it (not a text selection drag).
          if (pressStartedOutside.current && e.target === e.currentTarget) requestClose()
        }}
      >
        <div
          ref={panelRef}
          className="relative w-full max-w-[47.5rem] rounded-card border border-line border-t-[3px] border-t-accent bg-white shadow-[0_2rem_4rem_-1.5rem_rgb(15_13_10/0.45)]"
        >
          {/* Zero-height sticky rail: the close button stays in reach while a long form scrolls. */}
          <div className="sticky top-0 z-10 flex h-0 justify-end pr-3 sm:pr-4">
            <button
              type="button"
              onClick={requestClose}
              aria-label={enquiryCopy.close}
              className="mt-3 grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-white/90 text-accent-ink transition-colors duration-300 hover:bg-stone-100 hover:text-fg sm:mt-4"
            >
              <Icon name="close" size={22} />
            </button>
          </div>
          <EnquiryForm key={formKey} context={request.context} requestId={request.id} onClose={requestClose} />
        </div>
      </div>
    </dialog>
  )
}
