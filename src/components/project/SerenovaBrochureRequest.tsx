import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { brochureCopy as copy } from '../../content/brochure'
import { newBrochureRequestId, normalizeEmail, normalizeFullName, submitBrochureRequest, validateBrochureValues, type BrochureErrors, type BrochureValues } from '../../lib/brochure'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { setScrollLocked } from '../../lib/smooth-scroll'
import { Icon } from '../ui/Icon'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

const emptyValues: BrochureValues = { fullName: '', email: '' }

/** Serenova's hero brochure action and its accessible request dialog. */
export function SerenovaBrochureRequest() {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const closing = useRef(false)
  const pointerStartedOutside = useRef(false)
  const sending = useRef(false)
  const requestId = useRef<string | null>(null)
  const fullNameRef = useRef<HTMLInputElement>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const failureRef = useRef<HTMLParagraphElement>(null)
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<BrochureValues>(emptyValues)
  const [touched, setTouched] = useState<Partial<Record<keyof BrochureValues, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  const errors: BrochureErrors = validateBrochureValues(values)
  const shownError = (field: keyof BrochureValues) => (submitted || touched[field] ? errors[field] : undefined)
  const isSending = status === 'sending'

  useEffect(() => {
    const dialog = dialogRef.current
    const panel = panelRef.current
    if (!open || !dialog || !panel) return

    closing.current = false
    if (!dialog.open) dialog.showModal()
    setScrollLocked(true)
    if (window.matchMedia('(pointer: fine)').matches) fullNameRef.current?.focus({ preventScroll: true })

    timeline.current?.kill()
    if (prefersReducedMotion()) {
      timeline.current = gsap.timeline().fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' })
    } else {
      timeline.current = gsap.timeline().fromTo(panel, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' })
    }

    return () => {
      timeline.current?.kill()
      timeline.current = null
      setScrollLocked(false)
    }
  }, [open])

  useEffect(() => () => void timeline.current?.kill(), [])

  useEffect(() => {
    if (status === 'sent') successHeadingRef.current?.focus()
    if (status === 'failed') failureRef.current?.focus()
  }, [status])

  const requestClose = () => {
    const dialog = dialogRef.current
    const panel = panelRef.current
    if (!dialog?.open || !panel || closing.current) return
    closing.current = true
    timeline.current?.kill()
    timeline.current = gsap.timeline({
      onComplete: () => {
        dialog.close()
        setOpen(false)
      },
    })
    if (prefersReducedMotion()) {
      timeline.current.to(panel, { opacity: 0, duration: 0.2, ease: 'none' })
    } else {
      timeline.current.to(panel, { opacity: 0, y: 12, duration: 0.24, ease: 'power2.in' })
    }
  }

  const onClosed = () => {
    timeline.current?.kill()
    timeline.current = null
    closing.current = false
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
    if (status === 'sent') {
      setValues(emptyValues)
      setTouched({})
      setSubmitted(false)
      setStatus('idle')
      requestId.current = null
    }
  }

  const setField = (field: keyof BrochureValues) => (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setTouched((current) => ({ ...current, [field]: true }))
    requestId.current = null
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending.current) return
    setSubmitted(true)
    const nextErrors = validateBrochureValues(values)
    if (Object.keys(nextErrors).length) {
      if (nextErrors.fullName) fullNameRef.current?.focus()
      else document.getElementById('brochure-email')?.focus()
      return
    }

    sending.current = true
    setStatus('sending')
    requestId.current ??= newBrochureRequestId()
    const result = await submitBrochureRequest(
      { fullName: normalizeFullName(values.fullName), email: normalizeEmail(values.email) },
      requestId.current,
    )
    sending.current = false
    setStatus(result.ok ? 'sent' : 'failed')
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="link-arrow cursor-pointer text-white"
      >
        Download Brochure
        <Icon name="arrow-right" size={19} />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="brochure-title"
        aria-describedby="brochure-intro"
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault()
          requestClose()
        }}
        onClose={onClosed}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent p-0 text-fg backdrop:bg-transparent"
      >
        <div aria-hidden="true" className="fixed inset-0 bg-espresso-900/75" />
        <div
          className="relative grid min-h-full place-items-center px-3 py-5 sm:px-6 sm:py-10"
          onPointerDown={(event) => {
            pointerStartedOutside.current = event.target === event.currentTarget
          }}
          onClick={(event) => {
            if (pointerStartedOutside.current && event.target === event.currentTarget) requestClose()
          }}
        >
          <div ref={panelRef} className="relative w-full max-w-[40rem] rounded-card bg-white shadow-[0_2rem_4rem_-1.5rem_rgb(15_13_10/0.45)]">
            <div className="sticky top-0 z-10 flex h-0 justify-end pr-3 sm:pr-4">
              <button
                type="button"
                onClick={requestClose}
                aria-label={copy.close}
                className="mt-3 grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-white/90 text-accent-ink transition-colors duration-300 hover:bg-stone-100 hover:text-fg sm:mt-4"
              >
                <Icon name="close" size={22} />
              </button>
            </div>

            {status === 'sent' ? (
              <div className="px-6 pt-16 pb-12 text-center sm:px-12 sm:pt-16 sm:pb-14">
                <p className="kicker justify-center">{copy.kicker}</p>
                <h2
                  id="brochure-title"
                  ref={successHeadingRef}
                  tabIndex={-1}
                  className="mt-5 font-display text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-[1.1] font-light tracking-display outline-none"
                >
                  {copy.success.title}
                </h2>
                <span aria-hidden="true" className="mx-auto mt-6 mb-6 block h-[3px] w-[3.25rem] bg-accent" />
                <p id="brochure-intro" role="status" className="mx-auto max-w-[30rem] leading-[1.75] text-fg-muted">
                  {copy.success.message}
                </p>
                <button type="button" onClick={requestClose} className="btn btn-ink mt-9 min-w-[12rem]">
                  {copy.success.done}
                </button>
              </div>
            ) : (
              <div className="px-5 pt-14 pb-8 sm:px-10 sm:pt-12 sm:pb-10">
                <header className="mx-auto max-w-[32rem] text-center">
                  <p className="kicker justify-center">{copy.kicker}</p>
                  <h2 id="brochure-title" className="mt-4 font-display text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-[1.1] font-light tracking-display">
                    {copy.title}
                  </h2>
                  <p id="brochure-intro" className="mt-4 leading-[1.7] text-fg-muted">
                    {copy.intro}
                  </p>
                </header>

                <form noValidate onSubmit={submit} aria-busy={isSending} className="mt-8 grid gap-5 sm:mt-9">
                  <div>
                    <label htmlFor="brochure-full-name" className="field-label">{copy.fields.fullName}</label>
                    <input
                      ref={fullNameRef}
                      id="brochure-full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      required
                      value={values.fullName}
                      onChange={setField('fullName')}
                      onBlur={() => setTouched((current) => ({ ...current, fullName: true }))}
                      aria-invalid={shownError('fullName') ? true : undefined}
                      aria-describedby={shownError('fullName') ? 'brochure-full-name-error' : undefined}
                      disabled={isSending}
                      className="field"
                    />
                    {shownError('fullName') && <p id="brochure-full-name-error" className="mt-2 text-sm leading-5 text-error">{shownError('fullName')}</p>}
                  </div>

                  <div>
                    <label htmlFor="brochure-email" className="field-label">{copy.fields.email}</label>
                    <input
                      id="brochure-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={254}
                      spellCheck={false}
                      required
                      value={values.email}
                      onChange={setField('email')}
                      onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                      aria-invalid={shownError('email') ? true : undefined}
                      aria-describedby={shownError('email') ? 'brochure-email-error' : undefined}
                      disabled={isSending}
                      className="field"
                    />
                    {shownError('email') && <p id="brochure-email-error" className="mt-2 text-sm leading-5 text-error">{shownError('email')}</p>}
                  </div>

                  {status === 'failed' && (
                    <p ref={failureRef} role="alert" tabIndex={-1} className="border-l-2 border-error bg-stone-50 px-4 py-3 text-sm leading-6 text-fg outline-none">
                      {copy.failure}
                    </p>
                  )}

                  <p className="sr-only" aria-live="polite">
                    {submitted && Object.keys(errors).length ? 'Please correct the highlighted fields.' : isSending ? copy.sending : ''}
                  </p>
                  <button type="submit" disabled={isSending} className="btn btn-ink mt-1 w-full disabled:cursor-wait disabled:opacity-70">
                    {isSending ? copy.sending : copy.submit}
                  </button>
                  <p className="text-center text-xs leading-5 text-fg-muted">{copy.privacy}</p>
                </form>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
