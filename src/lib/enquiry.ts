/**
 * Contact enquiry domain logic: categories, normalisation, validation and submission.
 *
 * Kept free of Vite client-only globals (`import.meta.env`) and top-level DOM access
 * so both the browser UI (`src/components/enquiry/`) and the Vercel serverless
 * function (`api/contact-enquiry.ts`) share the exact same validation rules.
 */

export const ENQUIRY_CATEGORIES = [
  'Property Enquiry',
  'Project Information',
  'Partnership Opportunity',
  'Business Enquiry',
  'General Enquiry',
  'Other',
] as const

export type EnquiryCategory = (typeof ENQUIRY_CATEGORIES)[number]

export const MAX_FULL_NAME_LENGTH = 100
export const MAX_EMAIL_LENGTH = 254
export const MAX_PHONE_LENGTH = 30
export const MAX_MESSAGE_LENGTH = 3000

export type EnquiryValues = {
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  /** Honeypot: hidden from people; bots tend to fill it. Sent as-is so the server rejects it. */
  website: string
}

export type EnquiryField = Exclude<keyof EnquiryValues, 'website'>
export type EnquiryErrors = Partial<Record<EnquiryField, string>>

/** Where an enquiry was opened from: optionally preselects a relevant category and attaches context. */
export type EnquiryContext = { project?: string; residence?: string }

/** Optional resolved display metadata derived from the page/card that opened the modal. */
export type EnquiryContextMeta = { projectName?: string; residence?: string; page?: string }

/** Fields in the order they appear, for focusing the first invalid one. */
export const fieldOrder: EnquiryField[] = ['fullName', 'email', 'phone', 'subject', 'message']

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]{2,})+$/
const FULL_NAME = /^\p{L}[\p{L}\p{M}]*(?:[ '\u2019.-]\p{L}[\p{L}\p{M}]*)*$/u
/** Digits with optional leading +, spaces, dots, hyphens and brackets; 7–15 digits (E.164 maximum). */
const PHONE_CHARS = /^\+?[\d\s().-]+$/

export function normalizeFullName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function normalizePhone(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function normalizeMessage(value: string) {
  return value.replace(/\r\n?/g, '\n').trim()
}

export function isEnquiryCategory(value: string): value is EnquiryCategory {
  return (ENQUIRY_CATEGORIES as readonly string[]).includes(value)
}

function defaultSubjectForContext(context: EnquiryContext): string {
  if (context.residence) return 'Property Enquiry'
  if (context.project) return 'Project Information'
  return ''
}

export function initialValues(context: EnquiryContext = {}): EnquiryValues {
  return {
    fullName: '',
    email: '',
    phone: '',
    subject: defaultSubjectForContext(context),
    message: '',
    website: '',
  }
}

/** Applies a new opening context to values the visitor may already have typed. */
export function withContext(values: EnquiryValues, context: EnquiryContext): EnquiryValues {
  const suggested = defaultSubjectForContext(context)
  if (!suggested || values.subject) return values
  return { ...values, subject: suggested }
}

export function validateEnquiryField(field: EnquiryField, values: EnquiryValues): string | undefined {
  switch (field) {
    case 'fullName': {
      const fullName = normalizeFullName(values.fullName)
      if (!fullName) return 'Please enter your full name.'
      if (fullName.length < 2 || fullName.length > MAX_FULL_NAME_LENGTH || !FULL_NAME.test(fullName)) {
        return 'Please enter a valid full name (2 to 100 characters).'
      }
      return undefined
    }
    case 'email': {
      const email = normalizeEmail(values.email)
      if (!email) return 'Please enter your email address.'
      if (email.length > MAX_EMAIL_LENGTH || !EMAIL.test(email)) {
        return 'Please enter a valid email address, such as name@example.com.'
      }
      return undefined
    }
    case 'phone': {
      const phone = normalizePhone(values.phone)
      if (!phone) return undefined
      const digits = phone.replace(/\D/g, '').length
      if (phone.length > MAX_PHONE_LENGTH || !PHONE_CHARS.test(phone) || digits < 7 || digits > 15) {
        return 'Please enter a valid phone number (7 to 15 digits), or leave this field blank.'
      }
      return undefined
    }
    case 'subject': {
      const subject = values.subject.trim()
      if (!subject) return 'Please select the nature of your enquiry.'
      return isEnquiryCategory(subject) ? undefined : 'Please select a valid enquiry category.'
    }
    case 'message': {
      const message = normalizeMessage(values.message)
      if (!message) return 'Please enter your message.'
      if (message.length > MAX_MESSAGE_LENGTH) {
        return `Please keep your message within ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`
      }
      return undefined
    }
  }
}

export function validateEnquiryValues(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {}
  for (const field of fieldOrder) {
    const message = validateEnquiryField(field, values)
    if (message) errors[field] = message
  }
  return errors
}

export function newEnquiryRequestId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/** The JSON body POSTed to `/api/contact-enquiry`. */
export type EnquiryPayload = {
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  website: string
  requestId: string
  page?: string
  projectName?: string
  residence?: string
}

export function toPayload(values: EnquiryValues, requestId: string, meta?: EnquiryContextMeta): EnquiryPayload {
  const payload: EnquiryPayload = {
    fullName: normalizeFullName(values.fullName),
    email: normalizeEmail(values.email),
    phone: normalizePhone(values.phone),
    subject: values.subject.trim(),
    message: normalizeMessage(values.message),
    website: values.website,
    requestId,
  }
  if (meta?.page) payload.page = meta.page
  if (meta?.projectName) payload.projectName = meta.projectName
  if (meta?.residence) payload.residence = meta.residence
  return payload
}

export type SubmitResult = { ok: true; referenceId?: string } | { ok: false }

const TIMEOUT_MS = 15_000

/**
 * Sends the enquiry to the backend `/api/contact-enquiry` endpoint.
 * Resolves `ok: true` ONLY after the backend confirms Resend accepted the email request.
 */
export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  try {
    const response = await fetch('/api/contact-enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) return { ok: false }
    const result: unknown = await response.json()
    if (typeof result === 'object' && result !== null && 'ok' in result && result.ok === true) {
      const referenceId = 'referenceId' in result && typeof result.referenceId === 'string' ? result.referenceId : undefined
      return { ok: true, referenceId }
    }
    return { ok: false }
  } catch {
    return { ok: false }
  }
}
