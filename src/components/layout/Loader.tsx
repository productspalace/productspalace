import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { setScrollLocked } from '../../lib/smooth-scroll'

/**
 * "Coming home" loader.
 *
 * The markup (src/partials/loader.html) and the intro (head.html: the logo rises
 * into view, a brass hairline draws beneath it, the tagline settles) are plain
 * HTML/CSS, so they paint before this script arrives. This component runs the exit:
 * the composition lifts away and two arched doorways, echoing the nested arches of
 * the mark, open one after the other from the ground up, the light front room
 * first and then a deep espresso threshold, onto the page, whose hero settles as
 * you step in. Its entrance animations start as the second doorway opens.
 *
 * Timing: the exit starts once the page is ready (`window.load`, capped at
 * MAX_WAIT) and the intro has played (capped at INTRO_CAP). Cached first visits begin
 * leaving at ≈1.1 s, show the hero from ≈1.6 s and finish at ≈2.5 s. Later page
 * views in the same tab skip the intro (`is-returning`, set by head.html) and leave
 * as soon as the page is ready, with a faster exit. Reduced motion: a short fade.
 * A CSS failsafe in head.html hides the loader after 10 s if scripts never run.
 */

/** Never hold the page longer than this (ms since navigation), even if an asset hangs or fails. */
const MAX_WAIT = 3500
/** Never wait longer than this (ms since navigation) for the intro to finish playing. */
const INTRO_CAP = 1600
/** sessionStorage flag read by head.html. */
const SESSION_KEY = 'pp:arrived'

const EXIT = {
  /** Logo, line and tagline lift away. */
  contentOut: 0.4,
  /** Each doorway's opening (s) and its ease. */
  doorway: 1,
  doorwayEase: 'power2.inOut',
  /** When the front doorway starts, after the content begins to leave (s). */
  frontAt: 0.2,
  /** Delay between the front and the deep doorway (s). */
  stagger: 0.17,
  /** Doorway proportions: straight jamb height relative to its half-width. */
  jamb: 1.1,
  /** Hero settles from this scale as it is revealed. */
  heroScale: 1.04,
  settle: 1.5,
  /** Faster exit for later page views in the same tab. */
  returningSpeed: 1.3,
  reducedFade: 0.3,
}

/**
 * Smallest doorway half-width (px) whose arch clears the top corners of a w×h
 * layer, so the whole opening, including its ease-out, happens on screen.
 */
function clearingRadius(w: number, h: number) {
  const clears = (r: number) => Math.hypot(w / 2, h - r * EXIT.jamb) <= r
  let lo = w / 2
  let hi = Math.hypot(w / 2, h)
  if (clears(lo)) return lo * 1.03
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (clears(mid)) hi = mid
    else lo = mid
  }
  return hi * 1.03
}

/** Evenodd clip-path: the whole layer minus an arched doorway standing on its bottom edge. */
function doorwayClip(w: number, h: number, r: number) {
  const top = h - r * EXIT.jamb
  const base = h + 2
  const cx = w / 2
  const n = (v: number) => v.toFixed(1)
  return `path(evenodd, "M0 0H${n(w)}V${n(h)}H0Z M${n(cx - r)} ${n(base)}V${n(top)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(top)}V${n(base)}Z")`
}

function openDoorway(layer: HTMLElement) {
  const { width, height } = layer.getBoundingClientRect()
  const state = { r: 0 }
  return gsap.to(state, {
    r: clearingRadius(width, height),
    duration: EXIT.doorway,
    ease: EXIT.doorwayEase,
    onUpdate: () => {
      layer.style.clipPath = doorwayClip(width, height, state.r)
    },
  })
}

/** Resolves when every intro animation inside `el` has finished (immediately if none run). */
function introFinished(el: Element | null) {
  if (!el || typeof el.getAnimations !== 'function') return Promise.resolve()
  return Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => undefined))).then(() => undefined)
}

export function Loader({ onExit }: { onExit: () => void }) {
  const onExitRef = useRef(onExit)

  useEffect(() => {
    onExitRef.current = onExit
  })

  useEffect(() => {
    const el = document.getElementById('app-loader')
    if (!el) {
      onExitRef.current()
      return
    }

    const stage = el.querySelector<HTMLElement>('[data-loader-stage]')
    const line = el.querySelector<HTMLElement>('[data-loader-line]')
    const [deep, front] = el.querySelectorAll<HTMLElement>('[data-loader-layer]')
    const returning = document.documentElement.classList.contains('is-returning')
    const abort = new AbortController()
    const timers: number[] = []
    const wait = (ms: number) => new Promise<void>((resolve) => timers.push(window.setTimeout(resolve, Math.max(0, ms))))
    let tl: gsap.core.Timeline | undefined
    let entered = false

    setScrollLocked(true)

    const enter = () => {
      if (entered) return
      entered = true
      setScrollLocked(false)
      onExitRef.current()
    }

    const leave = () => {
      if (abort.signal.aborted) return
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // Storage unavailable (private mode): every view just plays the intro.
      }
      el.setAttribute('aria-hidden', 'true')
      const remove = () => el.remove()

      if (prefersReducedMotion() || !deep || !front) {
        enter()
        tl = gsap.timeline({ onComplete: remove }).to(el, { autoAlpha: 0, duration: EXIT.reducedFade, ease: 'none' })
        return
      }

      const hero = document.querySelector<HTMLElement>('#main > :first-child')
      const deepAt = EXIT.frontAt + EXIT.stagger

      tl = gsap.timeline()
      if (line) tl.to(line, { scaleX: 0, duration: 0.4, ease: 'power2.in' }, 0)
      if (stage) tl.to(stage, { y: -18, autoAlpha: 0, duration: EXIT.contentOut, ease: 'power2.in' }, 0.05)
      tl.add(openDoorway(front), EXIT.frontAt)
        .add(openDoorway(deep), deepAt)
        // Hand over to the page as its hero comes into view through the deep doorway.
        .call(enter, undefined, deepAt + 0.15)
        .call(remove, undefined, deepAt + EXIT.doorway)
      if (hero) {
        tl.fromTo(
          hero,
          { scale: EXIT.heroScale, transformOrigin: '50% 100%' },
          { scale: 1, duration: EXIT.settle, ease: 'power3.out', clearProps: 'transform,transformOrigin' },
          deepAt,
        )
      }
      if (returning) tl.timeScale(EXIT.returningSpeed)
    }

    const pageReady = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true, signal: abort.signal })
    })

    Promise.all([
      Promise.race([pageReady, wait(MAX_WAIT - performance.now())]),
      Promise.race([introFinished(stage), wait(INTRO_CAP - performance.now())]),
    ]).then(leave)

    return () => {
      abort.abort()
      timers.forEach(clearTimeout)
      tl?.kill()
      setScrollLocked(false)
    }
  }, [])

  return null
}
