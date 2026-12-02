/**
 * Enquiry form logic: values, validation and submission. UI: src/components/enquiry/.
 *
 * Submission goes to the endpoint in `VITE_ENQUIRY_ENDPOINT` (a URL, not a secret: put
 * API keys and mail credentials on that server, never in this bundle). Until it is set,
 * `submitEnquiry` reports `not-configured` and the dialog says the message was not sent.
 * Request and response contract: docs/enquiry-and-logo-refinement.md ("Backend").
 */
import { enquiryCopy, GENERAL_ENQUIRY, projectOptions, residenceOptions } from '../content/enquiry'

export type EnquiryValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  /** A project slug, or GENERAL_ENQUIRY. */
  project: string
  /** A residence id of the chosen project, NOT_SURE, or ''. */
  residence: string
  message: string
  /** Honeypot: hidden from people; bots tend to fill it. Sent as-is so the server can discard. */
  website: string
}

export type EnquiryField = Exclude<keyof EnquiryValues, 'website'>
export type EnquiryErrors = Partial<Record<EnquiryField, string>>

/** Where an enquiry was opened from: preselects the project (and residence type). */
export type EnquiryContext = { project?: string; residence?: string }

const isProject = (v?: string) => !!v && projectOptions.some((o) => o.value === v)
const isResidence = (project: string, v?: string) => !!v && residenceOptions(project).some((o) => o.value === v)

export function initialValues(context: EnquiryContext = {}): EnquiryValues {
  const project = isProject(context.project) ? context.project! : ''
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    project,
    residence: isResidence(project, context.residence) ? context.residence! : '',
    message: '',
    website: '',
  }
}

/** Applies a new opening context to values the visitor may already have typed. */
export function withContext(values: EnquiryValues, context: EnquiryContext): EnquiryValues {
  if (!isProject(context.project)) return values
  const project = context.project!
  return { ...values, project, residence: isResidence(project, context.residence) ? context.residence! : project === values.project ? values.residence : '' }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Digits with optional leading +, spaces, dots, hyphens and brackets; 7–15 digits (E.164 maximum). */
const PHONE_CHARS = /^\+?[\d\s().-]+$/

export function validateField(field: EnquiryField, values: EnquiryValues): string | undefined {
  const e = enquiryCopy.errors
  const v = values[field].trim()
  switch (field) {
    case 'firstName':
      return v ? undefined : e.firstName
    case 'lastName':
      return v ? undefined : e.lastName
    case 'email':
      if (!v) return e.emailMissing
      return EMAIL.test(v) ? undefined : e.emailInvalid
    case 'phone': {
      if (!v) return e.phoneMissing
      const digits = v.replace(/\D/g, '').length
      return PHONE_CHARS.test(v) && digits >= 7 && digits <= 15 ? undefined : e.phoneInvalid
    }
    case 'project':
      return isProject(v) ? undefined : e.project
    default:
      return undefined
  }
}

/** Fields in the order they appear, for focusing the first invalid one. */
export const fieldOrder: EnquiryField[] = ['firstName', 'lastName', 'email', 'phone', 'project', 'residence', 'message']

export function validate(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {}
  for (const f of fieldOrder) {
    const msg = validateField(f, values)
    if (msg) errors[f] = msg
  }
  return errors
}

/** The JSON body POSTed to the enquiry endpoint. */
export type EnquiryPayload = {
  firstName: string
  lastName: string
  email: string
  phone: string
  /** Project slug, or "general". */
  project: string
  projectName: string
  /** Residence type name, "Not sure yet", or null when not asked or not answered. */
  residence: string | null
  message: string | null
  /** Page the enquiry was sent from (path only). */
  page: string
  submittedAt: string
  /** Honeypot value. Non-empty means the server should silently discard the enquiry. */
  website: string
}

export function toPayload(values: EnquiryValues): EnquiryPayload {
  const projectName = projectOptions.find((o) => o.value === values.project)?.label ?? values.project
  // Includes "Not sure yet" (NOT_SURE), which is one of the residence options.
  const residence =
    values.project !== GENERAL_ENQUIRY && values.residence
      ? (residenceOptions(values.project).find((o) => o.value === values.residence)?.label ?? null)
      : null
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    project: values.project,
    projectName,
    residence,
    message: values.message.trim() || null,
    page: window.location.pathname,
    submittedAt: new Date().toISOString(),
    website: values.website,
  }
}

export type SubmitFailure = 'not-configured' | 'network' | 'server'
export type SubmitResult = { ok: true } | { ok: false; reason: SubmitFailure }

const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT?.trim() || undefined
const TIMEOUT_MS = 15000

/** Sends the enquiry. Resolves `ok: true` only when the endpoint answered with a 2xx status. */
export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  if (!endpoint) return { ok: false, reason: 'not-configured' }
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return res.ok ? { ok: true } : { ok: false, reason: 'server' }
  } catch {
    return { ok: false, reason: 'network' }
  }
}
