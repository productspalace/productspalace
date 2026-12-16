import { randomBytes } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { renderContactEnquiryEmail } from '../src/emails/ContactEnquiryEmail.js'
import {
  normalizeEmail,
  normalizeFullName,
  normalizeMessage,
  normalizePhone,
  validateEnquiryValues,
} from '../src/lib/enquiry.js'

const RESEND_EMAILS_URL = 'https://api.resend.com/emails'
const DEFAULT_RECIPIENT_EMAIL = 'info@productspalace.com'
const MAX_BODY_BYTES = 16_384
const RATE_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT = 5
const SEND_TIMEOUT_MS = 10_000

// Kept for adapters that honour it; standalone @vercel/node still enables its
// request helpers by default, so readNodeRequestBody uses data/end listeners
// that work with both raw streams and Vercel's restoreBody wrapper.
export const config = { api: { bodyParser: false } }

type HandlerStage =
  | 'read_body'
  | 'construct_request'
  | 'handle_request'
  | 'send_response'
  | 'process_request'
  | 'resend_config'
  | 'resend_rejection'
  | 'resend_invalid_response'
  | 'resend_timeout'
  | 'resend_network_error'

function sanitizeLogText(value: string, maxLength = 200) {
  const sanitized = value
    .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/\bre_[a-zA-Z0-9_-]{8,}\b/g, '[redacted-key]')
    .replace(/[^\s@<>,"']+@[^\s@<>,"']+/g, '[redacted-email]')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
  return sanitized.length > maxLength ? `${sanitized.slice(0, maxLength)}...` : sanitized
}

function safeStackFrames(error: unknown) {
  if (!(error instanceof Error) || typeof error.stack !== 'string') return undefined
  const frames = error.stack
    .split('\n')
    .slice(1)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('at '))
    .slice(0, 6)
    .map((line) => sanitizeLogText(line, 180))
  return frames.length > 0 ? frames : undefined
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  if ('code' in error && typeof error.code === 'string') return sanitizeLogText(error.code, 64)
  if (
    'cause' in error &&
    typeof error.cause === 'object' &&
    error.cause !== null &&
    'code' in error.cause &&
    typeof error.cause.code === 'string'
  ) {
    return sanitizeLogText(error.cause.code, 64)
  }
  return undefined
}

function logDiagnosticError(stage: HandlerStage, error: unknown, details: Record<string, unknown> = {}) {
  const entry: Record<string, unknown> = {
    stage,
    errorName: error instanceof Error ? error.name : typeof error,
    message: error instanceof Error ? sanitizeLogText(error.message) : sanitizeLogText(String(error)),
    ...details,
  }
  const code = errorCode(error)
  if (code) entry.code = code
  const stack = safeStackFrames(error)
  if (stack) entry.stack = stack
  console.error('Contact enquiry diagnostic error.', entry)
}

async function extractSafeProviderError(response: Response) {
  try {
    const raw = await response.text()
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    const record = parsed as Record<string, unknown>
    const result: Record<string, unknown> = {}
    if (typeof record.name === 'string' && record.name.trim()) {
      result.providerErrorName = sanitizeLogText(record.name, 64)
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      result.providerErrorMessage = sanitizeLogText(record.message, 160)
    }
    return result
  } catch {
    return {}
  }
}

/**
 * In-memory per-instance rate limit bucket.
 * Note: In a serverless deployment (e.g. Vercel Functions), memory is scoped to each
 * warm instance and resets on cold starts. This provides baseline abuse protection per
 * instance but is not a globally distributed rate limit across concurrent instances.
 */
type RateBucket = { count: number; resetAt: number }
const rateBuckets = new Map<string, RateBucket>()

const json = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  })

function validSender(value: string | undefined) {
  const configured = value?.trim()
  const match = configured && /^(?:[^<>]*<([^<>]+)>|([^<>]+))$/.exec(configured)
  const email = (match?.[1] ?? match?.[2])?.trim().toLowerCase()
  if (!email || !/^[^\s@<>]+@(?:[a-z0-9-]+\.)*productspalace\.com$/i.test(email)) return undefined
  return email
}

function validRecipient(value: string | undefined) {
  const configured = value?.trim().toLowerCase()
  if (!configured) return DEFAULT_RECIPIENT_EMAIL
  if (configured.length > 254 || !/^[^\s@<>]+@[^\s@.<>]+(?:\.[^\s@.<>]{2,})+$/.test(configured)) return undefined
  return configured
}

function originAllowed(origin: string | null) {
  if (!origin) return false
  let parsed: URL
  try {
    parsed = new URL(origin)
  } catch {
    return false
  }
  if (parsed.origin !== origin) return false

  const allowed = new Set(['https://www.productspalace.com', 'https://productspalace.com'])
  if (process.env.VERCEL_ENV !== 'production') {
    allowed.add('http://localhost:3000')
    allowed.add('http://localhost:4173')
    allowed.add('http://localhost:5173')
    allowed.add('http://127.0.0.1:3000')
    allowed.add('http://127.0.0.1:5173')
  }
  const configuredOrigins = [
    ...(process.env.CONTACT_ALLOWED_ORIGINS?.split(',') ?? []),
    ...(process.env.BROCHURE_ALLOWED_ORIGINS?.split(',') ?? []),
  ]
  for (const candidate of configuredOrigins) {
    const value = candidate.trim().replace(/\/$/, '')
    if (value) allowed.add(value)
  }
  return allowed.has(origin)
}

function consumeRateLimit(key: string, now = Date.now()) {
  for (const [candidate, bucket] of rateBuckets) {
    if (bucket.resetAt <= now) rateBuckets.delete(candidate)
  }

  const bucket = rateBuckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return { allowed: true, retryAfter: 0 }
  }
  if (bucket.count >= RATE_LIMIT) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }
  }
  bucket.count += 1
  return { allowed: true, retryAfter: 0 }
}

function sanitizeOptionalContext(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const cleaned = value.replace(/[\r\n\t]+/g, ' ').trim()
  if (!cleaned || cleaned.length > maxLength) return undefined
  return cleaned
}

function sanitizeOptionalPage(value: unknown): string | undefined {
  const cleaned = sanitizeOptionalContext(value, 120)
  if (!cleaned || !cleaned.startsWith('/')) return undefined
  return cleaned
}

function createReferenceId(now: Date) {
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, '0')
  const d = String(now.getUTCDate()).padStart(2, '0')
  const suffix = randomBytes(3).toString('hex').toUpperCase()
  return `PP-${y}${m}${d}-${suffix}`
}

function formatSubmissionTimestamp(now: Date) {
  try {
    const lagos = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Africa/Lagos',
    }).format(now)
    const utcTime = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    }).format(now)
    return `${lagos} WAT (${utcTime} UTC)`
  } catch {
    return now.toISOString()
  }
}

function safeEmailSubject(subject: string, fullName: string) {
  const cleanSubject = subject.replace(/[\r\n]+/g, ' ').trim()
  const cleanName = fullName.replace(/[\r\n]+/g, ' ').trim()
  const combined = `New Website Enquiry: ${cleanSubject} — ${cleanName}`
  return combined.length > 160 ? `${combined.slice(0, 157)}...` : combined
}

export async function handleContactEnquiry(request: Request) {
  try {
    return await processContactEnquiry(request)
  } catch (error) {
    logDiagnosticError('process_request', error)
    return json(500, { ok: false, error: 'internal_error' })
  }
}

async function processContactEnquiry(request: Request) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST' })
  if (!originAllowed(request.headers.get('origin'))) return json(403, { ok: false, error: 'forbidden' })
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return json(415, { ok: false, error: 'unsupported_media_type' })
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: 'request_too_large' })
  }

  const forwardedAddresses = request.headers.get('x-forwarded-for')?.split(',')
  const forwardedFor = forwardedAddresses?.[forwardedAddresses.length - 1]?.trim()
  const ip = request.headers.get('x-real-ip')?.trim() || forwardedFor || 'unknown'
  const rate = consumeRateLimit(ip)
  if (!rate.allowed) {
    return json(429, { ok: false, error: 'rate_limited' }, { 'Retry-After': String(rate.retryAfter) })
  }

  let rawBody = ''
  let receivedBytes = 0
  try {
    const reader = request.body?.getReader()
    if (reader) {
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        receivedBytes += value.byteLength
        if (receivedBytes > MAX_BODY_BYTES) {
          await reader.cancel()
          return json(413, { ok: false, error: 'request_too_large' })
        }
        rawBody += decoder.decode(value, { stream: true })
      }
      rawBody += decoder.decode()
    }
  } catch {
    return json(400, { ok: false, error: 'invalid_request' })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return json(400, { ok: false, error: 'invalid_request' })
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return json(400, { ok: false, error: 'invalid_request' })
  }

  const input = body as Record<string, unknown>

  // Honeypot check: hidden `website` field must be an empty string.
  if (typeof input.website !== 'string' || input.website.trim()) {
    return json(422, { ok: false, error: 'invalid_request' })
  }

  if (
    typeof input.fullName !== 'string' ||
    typeof input.email !== 'string' ||
    typeof input.subject !== 'string' ||
    typeof input.message !== 'string' ||
    (input.phone !== undefined && typeof input.phone !== 'string')
  ) {
    return json(422, { ok: false, error: 'invalid_input' })
  }

  if (typeof input.requestId !== 'string' || !/^[a-zA-Z0-9._/-]{1,100}$/.test(input.requestId)) {
    return json(422, { ok: false, error: 'invalid_input' })
  }

  const fullName = normalizeFullName(input.fullName)
  const email = normalizeEmail(input.email)
  const phone = normalizePhone(typeof input.phone === 'string' ? input.phone : '')
  const subject = input.subject.trim()
  const message = normalizeMessage(input.message)

  const errors = validateEnquiryValues({
    fullName,
    email,
    phone,
    subject,
    message,
    website: '',
  })
  if (Object.keys(errors).length > 0) {
    return json(422, { ok: false, error: 'invalid_input' })
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  const configuredFrom = process.env.CONTACT_FROM_EMAIL?.trim()
  const sender = configuredFrom ? validSender(configuredFrom) : validSender(process.env.BROCHURE_FROM_EMAIL)
  const configuredRecipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim()
  const recipient = validRecipient(configuredRecipient)

  if (!apiKey || !sender || !recipient) {
    const invalidSettings = [
      !apiKey && 'RESEND_API_KEY',
      !sender && (configuredFrom ? 'CONTACT_FROM_EMAIL' : 'CONTACT_FROM_EMAIL/BROCHURE_FROM_EMAIL'),
      !recipient && 'CONTACT_RECIPIENT_EMAIL',
    ].filter((name): name is string => Boolean(name))
    console.error('Contact enquiry email configuration is incomplete or invalid.', {
      stage: 'resend_config',
      settings: invalidSettings,
    })
    return json(503, { ok: false, error: 'not_configured' })
  }

  const now = new Date()
  const referenceId = createReferenceId(now)
  const submittedAt = formatSubmissionTimestamp(now)
  const projectName = sanitizeOptionalContext(input.projectName, 80)
  const residence = sanitizeOptionalContext(input.residence, 80)
  const page = sanitizeOptionalPage(input.page)

  const { html, text } = renderContactEnquiryEmail({
    fullName,
    email,
    phone: phone || undefined,
    subject,
    message,
    submittedAt,
    referenceId,
    projectName,
    residence,
    page,
  })

  const payload = {
    from: `Products Palace <${sender}>`,
    to: [recipient],
    reply_to: email,
    subject: safeEmailSubject(subject, fullName),
    html,
    text,
  }

  try {
    const providerResponse = await fetch(RESEND_EMAILS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `contact-enquiry/${input.requestId}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })

    if (!providerResponse.ok) {
      const providerDetails = await extractSafeProviderError(providerResponse)
      console.error('Resend contact enquiry request rejected.', {
        stage: 'resend_rejection',
        providerStatus: providerResponse.status,
        ...providerDetails,
      })
      return json(502, { ok: false, error: 'email_provider_error' })
    }

    let providerResult: unknown
    try {
      providerResult = await providerResponse.json()
    } catch (error) {
      logDiagnosticError('resend_invalid_response', error, {
        providerStatus: providerResponse.status,
        reason: 'invalid_json',
      })
      return json(502, { ok: false, error: 'email_provider_error' })
    }

    if (
      typeof providerResult !== 'object' ||
      providerResult === null ||
      !('id' in providerResult) ||
      typeof providerResult.id !== 'string'
    ) {
      console.error('Resend contact enquiry returned an unexpected confirmation payload.', {
        stage: 'resend_invalid_response',
        providerStatus: providerResponse.status,
        reason: 'missing_id',
      })
      return json(502, { ok: false, error: 'email_provider_error' })
    }

    return json(200, { ok: true, referenceId })
  } catch (error) {
    const isTimeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')
    if (isTimeout) {
      logDiagnosticError('resend_timeout', error, { timeoutMs: SEND_TIMEOUT_MS })
    } else {
      logDiagnosticError('resend_network_error', error)
    }
    return json(502, { ok: false, error: 'email_provider_error' })
  }
}

function readNodeRequestBody(request: IncomingMessage): Promise<Buffer> {
  // Use data/end listeners instead of for-await because @vercel/node's
  // addHelpers/restoreBody patches req.on('data'|'end') and req.read, not
  // Symbol.asyncIterator, after draining IncomingMessage.
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let receivedBytes = 0
    const captureLimit = MAX_BODY_BYTES + 1
    let settled = false

    const finish = (callback: () => void) => {
      if (settled) return
      settled = true
      callback()
    }

    request.on('data', (chunk: Buffer | string) => {
      if (settled) return
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      const bytesToCapture = Math.max(0, Math.min(bytes.byteLength, captureLimit - receivedBytes))
      if (bytesToCapture > 0) chunks.push(bytes.subarray(0, bytesToCapture))
      receivedBytes += bytes.byteLength
    })

    request.on('end', () => {
      finish(() => resolve(Buffer.concat(chunks)))
    })

    request.on('error', (error) => {
      finish(() => reject(error))
    })

    request.on('aborted', () => {
      finish(() => reject(new Error('Request stream aborted.')))
    })
  })
}

function requestHeaders(request: IncomingMessage) {
  const headers = new Headers()
  for (const [name, value] of Object.entries(request.headers)) {
    if (value === undefined || name.startsWith(':')) continue
    headers.set(name, Array.isArray(value) ? value.join(', ') : value)
  }
  return headers
}

async function sendNodeResponse(response: Response, outgoing: ServerResponse) {
  outgoing.statusCode = response.status
  response.headers.forEach((value, name) => outgoing.setHeader(name, value))
  outgoing.end(Buffer.from(await response.arrayBuffer()))
}

function sendSafeJson(outgoing: ServerResponse, status: number, body: Record<string, unknown>) {
  if (outgoing.writableEnded) return
  if (!outgoing.headersSent) {
    outgoing.statusCode = status
    outgoing.setHeader('Content-Type', 'application/json; charset=utf-8')
    outgoing.setHeader('Cache-Control', 'no-store')
  }
  outgoing.end(JSON.stringify(body))
}

/** Vercel Node.js serverless function entry point. */
export default async function contactEnquiryHandler(request: IncomingMessage, outgoing: ServerResponse) {
  let stage: HandlerStage = 'read_body'
  try {
    const method = request.method ?? 'GET'
    const declaredLength = Number(request.headers['content-length'] ?? 0)
    let body: Buffer
    try {
      body = method !== 'POST' || (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES)
        ? Buffer.alloc(0)
        : await readNodeRequestBody(request)
    } catch (error) {
      logDiagnosticError('read_body', error)
      sendSafeJson(outgoing, 400, { ok: false, error: 'invalid_request' })
      return
    }

    stage = 'construct_request'
    let webRequest: Request
    try {
      const init: RequestInit = { method, headers: requestHeaders(request) }
      if (method !== 'GET' && method !== 'HEAD' && body.byteLength > 0) {
        init.body = new Uint8Array(body)
      }
      webRequest = new Request(new URL(request.url ?? '/', 'http://localhost'), init)
    } catch (error) {
      logDiagnosticError('construct_request', error)
      sendSafeJson(outgoing, 400, { ok: false, error: 'invalid_request' })
      return
    }

    stage = 'handle_request'
    const response = await handleContactEnquiry(webRequest)

    stage = 'send_response'
    await sendNodeResponse(response, outgoing)
  } catch (error) {
    logDiagnosticError(stage, error)
    sendSafeJson(outgoing, 500, { ok: false, error: 'internal_error' })
  }
}
