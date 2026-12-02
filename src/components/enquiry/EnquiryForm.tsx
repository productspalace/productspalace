import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { enquiryCopy, projectOptions, residenceOptions, type EnquiryOption } from '../../content/enquiry'
import {
  fieldOrder,
  initialValues,
  submitEnquiry,
  toPayload,
  validate,
  withContext,
  type EnquiryContext,
  type EnquiryField,
  type EnquiryValues,
  type SubmitFailure,
} from '../../lib/enquiry'
import { Icon } from '../ui/Icon'

const copy = enquiryCopy
const fieldId = (f: EnquiryField) => `enquiry-${f}`

type Status = 'idle' | 'sending' | 'sent' | SubmitFailure

/** Each field row is staggered in by the dialog's entrance (GetInTouchModal). */
const item = { 'data-enquiry-item': '' }

function FieldShell({
  field,
  label,
  optional,
  hint,
  error,
  className = '',
  children,
}: {
  field: EnquiryField
  label: string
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
        {optional && <span className="ml-1.5 font-medium tracking-[0.06em] text-fg-subtle normal-case">({copy.optional})</span>}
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
  onChange,
  onBlur,
}: {
  field: EnquiryField
  value: string
  options: EnquiryOption[]
  placeholder: string
  error?: string
  required?: boolean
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
      <Icon name="chevron-down" size={18} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-accent-ink" />
    </div>
  )
}

/**
 * The enquiry form and its confirmation. Validation runs on submit, then live for
 * each field once it holds a value or after a first submit. Success is shown only
 * when the enquiry service confirms receipt (src/lib/enquiry.ts).
 */
export function EnquiryForm({ context, requestId, onClose }: { context: EnquiryContext; requestId: number; onClose: () => void }) {
  const [values, setValues] = useState<EnquiryValues>(() => initialValues(context))
  const [touched, setTouched] = useState<Partial<Record<EnquiryField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [appliedRequest, setAppliedRequest] = useState(requestId)
  const sending = useRef(false)
  const sentHeading = useRef<HTMLHeadingElement>(null)
  const failure = useRef<HTMLParagraphElement>(null)

  // A new opening (another button, another residence card) selects its project.
  if (requestId !== appliedRequest) {
    setAppliedRequest(requestId)
    setValues((v) => withContext(v, context))
    if (status !== 'sending' && status !== 'sent') setStatus('idle')
  }

  useEffect(() => {
    if (status === 'sent') sentHeading.current?.focus()
    else if (status !== 'idle' && status !== 'sending') failure.current?.focus()
  }, [status])

  const errors = validate(values)
  const shown = (f: EnquiryField) => (submitted || touched[f] ? errors[f] : undefined)
  const residences = residenceOptions(values.project)

  const set = (f: keyof EnquiryValues) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value
    setValues((v) => {
      const next = { ...v, [f]: value }
      // A residence belongs to its project: clear it when the project changes.
      if (f === 'project' && value !== v.project) next.residence = ''
      return next
    })
    if (f === 'project' || f === 'residence') setTouched((t) => ({ ...t, [f]: true }))
  }
  const blur = (f: EnquiryField) => () => {
    if (values[f].trim()) setTouched((t) => ({ ...t, [f]: true }))
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending.current) return
    setSubmitted(true)
    const firstInvalid = fieldOrder.find((f) => errors[f])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }
    sending.current = true
    setStatus('sending')
    const result = await submitEnquiry(toPayload(values))
    sending.current = false
    setStatus(result.ok ? 'sent' : result.reason)
  }

  if (status === 'sent') {
    return (
      <div data-enquiry-sent="" className="px-6 pt-16 pb-12 text-center sm:px-12 sm:pt-16 sm:pb-14">
        <p {...item} className="kicker justify-center">
          {copy.kicker}
        </p>
        <h2
          {...item}
          id="enquiry-title"
          ref={sentHeading}
          tabIndex={-1}
          className="mt-5 font-display text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-[1.1] font-light tracking-display outline-none"
        >
          {copy.sent.title}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-6 mb-6 block h-[3px] w-[3.25rem] bg-accent" />
        <p {...item} role="status" className="mx-auto max-w-[28rem] leading-[1.75] text-fg-muted">
          {copy.sent.text(values.firstName.trim())}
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
  const failed = status !== 'idle' && status !== 'sending' ? copy.failed[status] : undefined
  const invalidCount = submitted ? Object.keys(errors).length : 0

  return (
    <div className="px-5 pt-14 pb-8 sm:px-10 sm:pt-12 sm:pb-10 md:px-14">
      <header className="mx-auto max-w-[32rem] text-center">
        <p {...item} className="kicker justify-center">
          {copy.kicker}
        </p>
        <h2
          {...item}
          id="enquiry-title"
          className="mt-4 font-display text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-[1.1] font-light tracking-display"
        >
          {copy.title}
        </h2>
        <p {...item} id="enquiry-intro" className="mt-4 leading-[1.7] text-fg-muted">
          {copy.intro}
        </p>
      </header>

      <form noValidate onSubmit={onSubmit} aria-busy={isSending} className="mt-8 grid gap-x-5 gap-y-5 sm:mt-10 sm:grid-cols-2">
        <FieldShell field="firstName" label={copy.fields.firstName.label} error={shown('firstName')}>
          <input
            id={fieldId('firstName')}
            name="firstName"
            type="text"
            required
            autoComplete={copy.fields.firstName.autoComplete}
            value={values.firstName}
            onChange={set('firstName')}
            onBlur={blur('firstName')}
            aria-invalid={shown('firstName') ? true : undefined}
            aria-describedby={describedBy('firstName', false, shown('firstName'))}
            className="field"
          />
        </FieldShell>
        <FieldShell field="lastName" label={copy.fields.lastName.label} error={shown('lastName')}>
          <input
            id={fieldId('lastName')}
            name="lastName"
            type="text"
            required
            autoComplete={copy.fields.lastName.autoComplete}
            value={values.lastName}
            onChange={set('lastName')}
            onBlur={blur('lastName')}
            aria-invalid={shown('lastName') ? true : undefined}
            aria-describedby={describedBy('lastName', false, shown('lastName'))}
            className="field"
          />
        </FieldShell>
        <FieldShell field="email" label={copy.fields.email.label} error={shown('email')}>
          <input
            id={fieldId('email')}
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete={copy.fields.email.autoComplete}
            spellCheck={false}
            value={values.email}
            onChange={set('email')}
            onBlur={blur('email')}
            aria-invalid={shown('email') ? true : undefined}
            aria-describedby={describedBy('email', false, shown('email'))}
            className="field"
          />
        </FieldShell>
        <FieldShell field="phone" label={copy.fields.phone.label} hint={copy.fields.phone.hint} error={shown('phone')}>
          <input
            id={fieldId('phone')}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete={copy.fields.phone.autoComplete}
            value={values.phone}
            onChange={set('phone')}
            onBlur={blur('phone')}
            aria-invalid={shown('phone') ? true : undefined}
            aria-describedby={describedBy('phone', true, shown('phone'))}
            className="field"
          />
        </FieldShell>
        <FieldShell
          field="project"
          label={copy.fields.project.label}
          error={shown('project')}
          className={residences.length > 0 ? '' : 'sm:col-span-2'}
        >
          <Select
            field="project"
            value={values.project}
            options={projectOptions}
            placeholder={copy.fields.project.placeholder}
            error={shown('project')}
            required
            onChange={set('project')}
            onBlur={blur('project')}
          />
        </FieldShell>
        {residences.length > 0 && (
          <FieldShell field="residence" label={copy.fields.residence.label} optional>
            <Select
              field="residence"
              value={values.residence}
              options={residences}
              placeholder={copy.fields.residence.placeholder}
              onChange={set('residence')}
              onBlur={blur('residence')}
            />
          </FieldShell>
        )}
        <FieldShell field="message" label={copy.fields.message.label} optional className="sm:col-span-2">
          <textarea
            id={fieldId('message')}
            name="message"
            rows={4}
            placeholder={copy.fields.message.placeholder}
            value={values.message}
            onChange={set('message')}
            className="field min-h-[7.5rem] resize-y"
          />
        </FieldShell>

        {/* Honeypot: off-screen and out of the accessibility tree. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label htmlFor="enquiry-website">Website</label>
          <input id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
        </div>

        <div {...item} className="sm:col-span-2">
          {failed && (
            <p ref={failure} role="alert" tabIndex={-1} className="mb-5 border-l-2 border-error bg-stone-50 px-4 py-3 text-sm leading-6 text-fg outline-none">
              {failed}
            </p>
          )}
          <p className="sr-only" aria-live="polite">
            {invalidCount > 0 ? copy.errors.summary : isSending ? copy.sending : ''}
          </p>
          <button type="submit" aria-disabled={isSending || undefined} className="btn btn-ink w-full">
            {isSending ? copy.sending : copy.submit}
          </button>
          <p className="mt-4 text-center text-xs leading-5 text-fg-muted">{copy.privacy}</p>
        </div>
      </form>
    </div>
  )
}
