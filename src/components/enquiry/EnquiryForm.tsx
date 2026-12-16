import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { enquiryCopy, resolveEnquiryContextMeta, subjectOptions, type EnquiryOption } from '../../content/enquiry'
import {
  MAX_EMAIL_LENGTH,
  MAX_FULL_NAME_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_PHONE_LENGTH,
  fieldOrder,
  initialValues,
  newEnquiryRequestId,
  submitEnquiry,
  toPayload,
  validateEnquiryValues,
  withContext,
  type EnquiryContext,
  type EnquiryField,
  type EnquiryValues,
} from '../../lib/enquiry'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Logo'

const copy = enquiryCopy
const fieldId = (f: EnquiryField) => `enquiry-${f}`

type Status = 'idle' | 'sending' | 'sent' | 'failed'

/** Each field row is staggered in by the dialog's entrance (GetInTouchModal). */
const item = { 'data-enquiry-item': '' }

function FieldShell({
  field,
  label,
  required,
  optional,
  hint,
  error,
  className = '',
  children,
}: {
  field: EnquiryField
  label: string
  required?: boolean
  optional?: boolean
  hint?: string
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div {...item} className={className}>
      <label htmlFor={fieldId(field)} className="field-label">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-accent-ink">
            *
          </span>
        )}
        {optional && (
          <span className="ml-1.5 font-medium tracking-[0.06em] text-fg-subtle normal-case">({copy.optional})</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${fieldId(field)}-hint`} className="mt-2 text-xs leading-5 text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${fieldId(field)}-error`} className="mt-2 text-sm leading-5 text-error">
          {error}
        </p>
      )}
    </div>
  )
}

/** aria-describedby for a field: its hint (while valid) and its error. */
const describedBy = (field: EnquiryField, hasHint: boolean, error?: string) =>
  [error ? `${fieldId(field)}-error` : hasHint ? `${fieldId(field)}-hint` : ''].filter(Boolean).join(' ') || undefined

function Select({
  field,
  value,
  options,
  placeholder,
  error,
  required,
  disabled,
  onChange,
  onBlur,
}: {
  field: EnquiryField
  value: string
  options: EnquiryOption[]
  placeholder: string
  error?: string
  required?: boolean
  disabled?: boolean
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void
  onBlur: () => void
}) {
  return (
    <div className="relative">
      <select
        id={fieldId(field)}
        name={field}
        value={value}
        required={required}
        disabled={disabled}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(field, false, error)}
        onChange={onChange}
        onBlur={onBlur}
        className={`field cursor-pointer appearance-none pr-12 ${value ? '' : 'text-fg-subtle'}`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-fg">
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        size={18}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-accent-ink"
      />
    </div>
  )
}

/**
 * The contact enquiry form and its confirmation state.
 * Validation runs on blur (once edited) and on submit. Success is displayed only
 * after `/api/contact-enquiry` confirms Resend accepted the email request.
 */
export function EnquiryForm({
  context,
  requestId,
  onClose,
}: {
  context: EnquiryContext
  requestId: number
  onClose: () => void
}) {
  const [values, setValues] = useState<EnquiryValues>(() => initialValues(context))
  const [touched, setTouched] = useState<Partial<Record<EnquiryField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [appliedRequest, setAppliedRequest] = useState(requestId)
  const sending = useRef(false)
  const submissionId = useRef<string | null>(null)
  const sentHeading = useRef<HTMLHeadingElement>(null)
  const failure = useRef<HTMLParagraphElement>(null)

  const contextMeta = useMemo(() => resolveEnquiryContextMeta(context), [context])

  // Apply fresh page/card context if reopened from another trigger while not submitting/sent.
  if (requestId !== appliedRequest) {
    setAppliedRequest(requestId)
    setValues((v) => withContext(v, context))
    if (status !== 'sending' && status !== 'sent') setStatus('idle')
  }

  useEffect(() => {
    if (status === 'sent') sentHeading.current?.focus()
    else if (status === 'failed') failure.current?.focus()
  }, [status])

  const errors = validateEnquiryValues(values)
  const shown = (f: EnquiryField) => (submitted || touched[f] ? errors[f] : undefined)

  const set =
    (f: keyof EnquiryValues) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value
      setValues((v) => ({ ...v, [f]: value }))
      submissionId.current = null
      if (f === 'subject') setTouched((t) => ({ ...t, subject: true }))
      if (status === 'failed') setStatus('idle')
    }

  const blur = (f: EnquiryField) => () => {
    if (values[f].trim()) setTouched((t) => ({ ...t, [f]: true }))
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending.current) return
    setSubmitted(true)

    const currentErrors = validateEnquiryValues(values)
    const firstInvalid = fieldOrder.find((f) => currentErrors[f])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    sending.current = true
    setStatus('sending')
    submissionId.current ??= newEnquiryRequestId()

    const result = await submitEnquiry(
      toPayload(values, submissionId.current, { ...contextMeta, page: window.location.pathname }),
    )
    sending.current = false
    setStatus(result.ok ? 'sent' : 'failed')
  }

  if (status === 'sent') {
    return (
      <div data-enquiry-sent="" className="px-6 pt-14 pb-12 text-center sm:px-12 sm:pt-14 sm:pb-14">
        <div {...item} className="mb-7 flex justify-center">
          <Logo tone="dark" size="modal" />
        </div>
        <p {...item} className="kicker justify-center">
          {copy.kicker}
        </p>
        <h2
          {...item}
          id="enquiry-title"
          ref={sentHeading}
          tabIndex={-1}
          className="mt-4 font-display text-[clamp(1.85rem,1.45rem+1.5vw,2.625rem)] leading-[1.12] font-light tracking-display outline-none"
        >
          {copy.sent.title}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-6 mb-6 block h-[2px] w-12 bg-accent" />
        <p {...item} id="enquiry-intro" role="status" className="mx-auto max-w-[30rem] leading-[1.75] text-fg-muted">
          {copy.sent.text}
        </p>
        <div {...item} className="mt-9">
          <button type="button" onClick={onClose} className="btn btn-ink min-w-[12rem]">
            {copy.sent.close}
          </button>
        </div>
      </div>
    )
  }

  const isSending = status === 'sending'
  const invalidCount = submitted ? Object.keys(errors).length : 0

  return (
    <div className="px-5 pt-12 pb-8 sm:px-10 sm:pt-12 sm:pb-10 md:px-14">
      <header className="mx-auto max-w-[34rem] text-center">
        <div {...item} className="mb-6 flex justify-center">
          <Logo tone="dark" size="modal" />
        </div>
        <span aria-hidden="true" className="mx-auto mb-5 block h-px w-14 bg-line" />
        <p {...item} className="kicker justify-center">
          {copy.kicker}
        </p>
        <h2
          {...item}
          id="enquiry-title"
          className="mt-3.5 font-display text-[clamp(1.9rem,1.5rem+1.5vw,2.75rem)] leading-[1.1] font-light tracking-display"
        >
          {copy.title}
        </h2>
        <p {...item} id="enquiry-intro" className="mt-4 leading-[1.7] text-fg-muted">
          {copy.intro}
        </p>
        {contextMeta?.projectName && (
          <p
            {...item}
            className="mt-4 inline-flex items-center gap-2 border border-line bg-stone-50 px-3.5 py-1.5 text-xs font-semibold tracking-[0.1em] text-accent-ink uppercase"
          >
            <span>{contextMeta.projectName}</span>
            {contextMeta.residence && (
              <>
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
                <span className="text-fg-muted">{contextMeta.residence}</span>
              </>
            )}
          </p>
        )}
      </header>

      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={isSending}
        className="mt-8 grid gap-x-5 gap-y-5 border-t border-line pt-7 sm:mt-9 sm:grid-cols-2"
      >
        <p {...item} className="text-xs leading-5 text-fg-muted sm:col-span-2">
          {copy.requiredNote}
        </p>

        <FieldShell field="fullName" label={copy.fields.fullName.label} required error={shown('fullName')}>
          <input
            id={fieldId('fullName')}
            name="fullName"
            type="text"
            required
            aria-required="true"
            maxLength={MAX_FULL_NAME_LENGTH}
            autoComplete={copy.fields.fullName.autoComplete}
            placeholder={copy.fields.fullName.placeholder}
            value={values.fullName}
            disabled={isSending}
            onChange={set('fullName')}
            onBlur={blur('fullName')}
            aria-invalid={shown('fullName') ? true : undefined}
            aria-describedby={describedBy('fullName', false, shown('fullName'))}
            className="field"
          />
        </FieldShell>

        <FieldShell field="email" label={copy.fields.email.label} required error={shown('email')}>
          <input
            id={fieldId('email')}
            name="email"
            type="email"
            inputMode="email"
            required
            aria-required="true"
            maxLength={MAX_EMAIL_LENGTH}
            autoComplete={copy.fields.email.autoComplete}
            placeholder={copy.fields.email.placeholder}
            spellCheck={false}
            value={values.email}
            disabled={isSending}
            onChange={set('email')}
            onBlur={blur('email')}
            aria-invalid={shown('email') ? true : undefined}
            aria-describedby={describedBy('email', false, shown('email'))}
            className="field"
          />
        </FieldShell>

        <FieldShell
          field="phone"
          label={copy.fields.phone.label}
          optional
          hint={copy.fields.phone.hint}
          error={shown('phone')}
        >
          <input
            id={fieldId('phone')}
            name="phone"
            type="tel"
            inputMode="tel"
            maxLength={MAX_PHONE_LENGTH}
            autoComplete={copy.fields.phone.autoComplete}
            placeholder={copy.fields.phone.placeholder}
            value={values.phone}
            disabled={isSending}
            onChange={set('phone')}
            onBlur={blur('phone')}
            aria-invalid={shown('phone') ? true : undefined}
            aria-describedby={describedBy('phone', true, shown('phone'))}
            className="field"
          />
        </FieldShell>

        <FieldShell field="subject" label={copy.fields.subject.label} required error={shown('subject')}>
          <Select
            field="subject"
            value={values.subject}
            options={subjectOptions}
            placeholder={copy.fields.subject.placeholder}
            error={shown('subject')}
            required
            disabled={isSending}
            onChange={set('subject')}
            onBlur={blur('subject')}
          />
        </FieldShell>

        <FieldShell
          field="message"
          label={copy.fields.message.label}
          required
          error={shown('message')}
          className="sm:col-span-2"
        >
          <textarea
            id={fieldId('message')}
            name="message"
            rows={4}
            required
            aria-required="true"
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={copy.fields.message.placeholder}
            value={values.message}
            disabled={isSending}
            onChange={set('message')}
            onBlur={blur('message')}
            aria-invalid={shown('message') ? true : undefined}
            aria-describedby={describedBy('message', false, shown('message'))}
            className="field min-h-[7.5rem] resize-y"
          />
        </FieldShell>

        {/* Honeypot: off-screen and out of the accessibility tree. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label htmlFor="enquiry-website">Website</label>
          <input
            id="enquiry-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={set('website')}
          />
        </div>

        <div {...item} className="pt-1 sm:col-span-2">
          {status === 'failed' && (
            <p
              ref={failure}
              role="alert"
              tabIndex={-1}
              className="mb-5 border-l-2 border-error bg-stone-50 px-4 py-3 text-sm leading-6 text-fg outline-none"
            >
              {copy.failure}
            </p>
          )}
          <p className="sr-only" aria-live="polite">
            {invalidCount > 0 ? copy.errorSummary : isSending ? copy.sending : ''}
          </p>
          <button
            type="submit"
            disabled={isSending}
            aria-disabled={isSending || undefined}
            className="btn btn-ink w-full disabled:cursor-wait"
          >
            {isSending ? copy.sending : copy.submit}
          </button>
          <p className="mt-4 text-center text-xs leading-5 text-fg-muted">{copy.privacy}</p>
        </div>
      </form>
    </div>
  )
}
