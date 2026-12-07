export type BrochureValues = { fullName: string; email: string }
export type BrochureErrors = Partial<Record<keyof BrochureValues, string>>

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]{2,})+$/
const FULL_NAME = /^\p{L}[\p{L}\p{M}]*(?:[ '\u2019.-]\p{L}[\p{L}\p{M}]*)*$/u

export function normalizeFullName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function validateBrochureValues(values: BrochureValues): BrochureErrors {
  const fullName = normalizeFullName(values.fullName)
  const email = normalizeEmail(values.email)
  const errors: BrochureErrors = {}

  if (fullName.length < 2 || fullName.length > 100 || !FULL_NAME.test(fullName)) {
    errors.fullName = 'Enter your full name (up to 100 characters).'
  }
  if (!email) errors.email = 'Enter your email address.'
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = 'Enter a valid email address.'

  return errors
}

export function newBrochureRequestId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export type BrochureSubmitResult = { ok: true } | { ok: false }

const TIMEOUT_MS = 12_000

export async function submitBrochureRequest(values: BrochureValues, requestId: string): Promise<BrochureSubmitResult> {
  try {
    const response = await fetch('/api/brochure-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...values, website: '', requestId }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) return { ok: false }
    const result: unknown = await response.json()
    return typeof result === 'object' && result !== null && 'ok' in result && result.ok === true ? { ok: true } : { ok: false }
  } catch {
    return { ok: false }
  }
}
