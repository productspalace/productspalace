import assert from 'node:assert/strict'
import { createServer as createHttpServer, request as httpRequest } from 'node:http'
import { PassThrough } from 'node:stream'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const envNames = [
  'VERCEL_ENV',
  'RESEND_API_KEY',
  'BROCHURE_FROM_EMAIL',
  'CONTACT_FROM_EMAIL',
  'CONTACT_RECIPIENT_EMAIL',
  'CONTACT_ALLOWED_ORIGINS',
  'BROCHURE_ALLOWED_ORIGINS',
]
const originalEnv = Object.fromEntries(envNames.map((name) => [name, process.env[name]]))
const originalFetch = globalThis.fetch
const providerCalls = []

process.env.VERCEL_ENV = 'preview'
process.env.RESEND_API_KEY = 're_test_only'
process.env.BROCHURE_FROM_EMAIL = 'Products Palace <info@productspalace.com>'
process.env.CONTACT_FROM_EMAIL = 'Products Palace <info@productspalace.com>'
process.env.CONTACT_RECIPIENT_EMAIL = 'info@productspalace.com'
process.env.CONTACT_ALLOWED_ORIGINS = ''
process.env.BROCHURE_ALLOWED_ORIGINS = ''

const resetStubFetch = () => {
  globalThis.fetch = async (url, options) => {
    providerCalls.push({ url: String(url), options })
    return new Response(JSON.stringify({ id: 'email_contact_test_only' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
resetStubFetch()

const moduleLoader = await createServer({
  configFile: 'vite.config.ts',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
})
const { default: contactEnquiryHandler, handleContactEnquiry } = await moduleLoader.ssrLoadModule('/api/contact-enquiry.ts')

async function invokeNodeHandler(
  handler,
  { method = 'POST', path = '/api/contact-enquiry', headers = {}, body, simulateVercelHelpers = false } = {},
) {
  const server = createHttpServer(async (req, res) => {
    if (simulateVercelHelpers && req.headers['content-type'] !== undefined) {
      const drained = []
      for await (const chunk of req) {
        drained.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      }
      const raw = Buffer.concat(drained)
      const replicateBody = new PassThrough()
      const on = replicateBody.on.bind(replicateBody)
      const originalOn = req.on.bind(req)
      req.read = replicateBody.read.bind(replicateBody)
      req.on = req.addListener = (name, cb) => (name === 'data' || name === 'end' ? on(name, cb) : originalOn(name, cb))
      replicateBody.write(raw)
      replicateBody.end()
    }
    await handler(req, res)
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const address = server.address()
    assert.ok(address && typeof address === 'object')
    return await new Promise((resolve, reject) => {
      const req = httpRequest(
        { hostname: '127.0.0.1', port: address.port, path, method, headers },
        (res) => {
          const chunks = []
          res.on('data', (chunk) => chunks.push(chunk))
          res.on('end', () => {
            const text = Buffer.concat(chunks).toString('utf8')
            resolve({
              status: res.statusCode,
              headers: res.headers,
              text,
              json: () => JSON.parse(text),
            })
          })
        },
      )
      req.on('error', reject)
      if (body !== undefined) req.write(body)
      req.end()
    })
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

after(async () => {
  await moduleLoader.close()
  globalThis.fetch = originalFetch
  for (const [name, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

function enquiryRequest({
  fullName = '  Adaeze   Okafor  ',
  email = '  ADAEZE@example.com  ',
  phone = '+234 803 000 1234',
  subject = 'Property Enquiry',
  message = 'Hello Products Palace team,\nI would like to schedule a private viewing of Serenova.',
  website = '',
  requestId = crypto.randomUUID(),
  extra = {},
  ip = '198.51.100.50',
  origin = 'http://localhost:5173',
  contentType = 'application/json',
} = {}) {
  const headers = { 'Content-Type': contentType, 'X-Real-IP': ip }
  if (origin !== null) headers.Origin = origin
  return new Request('https://www.productspalace.com/api/contact-enquiry', {
    method: 'POST',
    headers,
    body: JSON.stringify({ fullName, email, phone, subject, message, website, requestId, ...extra }),
  })
}

test('Vercel Node handler delivers branded enquiry email to info@productspalace.com with visitor Reply-To', async () => {
  providerCalls.length = 0
  assert.equal(typeof contactEnquiryHandler, 'function')

  const response = await invokeNodeHandler(contactEnquiryHandler, {
    headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.51' },
    body: JSON.stringify({
      fullName: '  Adaeze   Okafor  ',
      email: '  ADAEZE@example.com  ',
      phone: '+234 803 000 1234',
      subject: 'Property Enquiry',
      message: 'We are interested in a 4-bedroom maisonette.\nPlease share next steps & availability <soon>.',
      website: '',
      requestId: crypto.randomUUID(),
      projectName: 'Serenova',
      residence: 'Four-bedroom maisonette',
      page: '/projects/serenova/',
    }),
  })

  assert.equal(response.status, 200)
  const body = response.json()
  assert.equal(body.ok, true)
  assert.match(body.referenceId, /^PP-\d{8}-[0-9A-F]{6}$/)
  assert.equal(providerCalls.length, 1)

  const [{ url, options }] = providerCalls
  const payload = JSON.parse(options.body)
  assert.equal(url, 'https://api.resend.com/emails')
  assert.equal(options.headers.Authorization, 'Bearer re_test_only')
  assert.match(options.headers['Idempotency-Key'], /^contact-enquiry\//)
  assert.equal(payload.from, 'Products Palace <info@productspalace.com>')
  assert.deepEqual(payload.to, ['info@productspalace.com'])
  assert.equal(payload.reply_to, 'adaeze@example.com')
  assert.match(payload.subject, /Property Enquiry/)
  assert.match(payload.subject, /Adaeze Okafor/)

  // Branded HTML checks
  assert.match(payload.html, /logo-lockup\.png/)
  assert.match(payload.html, /alt="Products Palace"/)
  assert.match(payload.html, /New Website Enquiry/)
  assert.match(payload.html, /You have received a new enquiry through the Products Palace website\./)
  assert.match(payload.html, /Adaeze Okafor/)
  assert.match(payload.html, /adaeze@example\.com/)
  assert.match(payload.html, /\+234 803 000 1234/)
  assert.match(payload.html, /Property Enquiry/)
  assert.match(payload.html, /Serenova — Four-bedroom maisonette/)
  assert.match(payload.html, new RegExp(body.referenceId))
  assert.match(payload.html, /Reply to Enquiry/)
  assert.match(payload.html, /https:\/\/www\.productspalace\.com/)
  // Escapes HTML entities and preserves line breaks
  assert.match(payload.html, /availability &lt;soon&gt;\./)
  assert.match(payload.html, /maisonette\.<br>Please share next steps &amp; availability/)

  // Plain-text alternative checks
  assert.match(payload.text, /NEW WEBSITE ENQUIRY/)
  assert.match(payload.text, /Full Name: Adaeze Okafor/)
  assert.match(payload.text, /Email Address: adaeze@example\.com/)
  assert.match(payload.text, /Phone Number: \+234 803 000 1234/)
  assert.match(payload.text, /Nature of Enquiry: Property Enquiry/)
  assert.match(payload.text, new RegExp(`Reference ID: ${body.referenceId}`))
  assert.match(payload.text, /https:\/\/www\.productspalace\.com/)
})

test('accepts a valid enquiry when optional phone number is omitted', async () => {
  providerCalls.length = 0
  const response = await handleContactEnquiry(enquiryRequest({ phone: '', ip: '198.51.100.52' }))
  assert.equal(response.status, 200)
  assert.equal(providerCalls.length, 1)
  const payload = JSON.parse(providerCalls[0].options.body)
  assert.doesNotMatch(payload.html, /Phone Number/)
  assert.doesNotMatch(payload.text, /Phone Number:/)
})

test('Vercel Node handler reads JSON bodies after @vercel/node restoreBody drains the stream', async () => {
  providerCalls.length = 0
  const valid = await invokeNodeHandler(contactEnquiryHandler, {
    simulateVercelHelpers: true,
    headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.53' },
    body: JSON.stringify({
      fullName: 'Chidi Nwosu',
      email: 'chidi@example.com',
      phone: '',
      subject: 'Business Enquiry',
      message: 'Exploring a commercial collaboration.',
      website: '',
      requestId: crypto.randomUUID(),
    }),
  })
  assert.equal(valid.status, 200)
  assert.equal(valid.json().ok, true)

  const oversized = await invokeNodeHandler(contactEnquiryHandler, {
    simulateVercelHelpers: true,
    headers: {
      Origin: 'http://localhost:5173',
      'Content-Type': 'application/json',
      'Transfer-Encoding': 'chunked',
      'X-Real-IP': '198.51.100.54',
    },
    body: JSON.stringify({
      fullName: 'Chidi Nwosu',
      email: 'chidi@example.com',
      subject: 'Business Enquiry',
      message: 'A'.repeat(20_000),
      website: '',
      requestId: crypto.randomUUID(),
    }),
  })
  assert.equal(oversized.status, 413)
  assert.deepEqual(oversized.json(), { ok: false, error: 'request_too_large' })

  const unsupportedMethod = await invokeNodeHandler(contactEnquiryHandler, {
    simulateVercelHelpers: true,
    method: 'GET',
  })
  assert.equal(unsupportedMethod.status, 405)
  assert.equal(unsupportedMethod.headers.allow, 'POST')
  assert.deepEqual(unsupportedMethod.json(), { ok: false, error: 'method_not_allowed' })
})

test('rejects malformed JSON, non-object bodies, and unsupported media types', async () => {
  providerCalls.length = 0

  const badJson = await handleContactEnquiry(
    new Request('https://www.productspalace.com/api/contact-enquiry', {
      method: 'POST',
      headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.55' },
      body: '{not-valid-json',
    }),
  )
  assert.equal(badJson.status, 400)

  const arrayBody = await handleContactEnquiry(
    new Request('https://www.productspalace.com/api/contact-enquiry', {
      method: 'POST',
      headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.56' },
      body: JSON.stringify(['not', 'an', 'object']),
    }),
  )
  assert.equal(arrayBody.status, 400)

  const wrongType = await handleContactEnquiry(
    enquiryRequest({ contentType: 'text/plain', ip: '198.51.100.57' }),
  )
  assert.equal(wrongType.status, 415)
  assert.equal(providerCalls.length, 0)
})

test('validates all required and optional fields server-side without calling Resend', async () => {
  providerCalls.length = 0

  const cases = [
    { fullName: '', ip: '198.51.100.60' },
    { fullName: '12345', ip: '198.51.100.61' },
    { email: 'not-an-email', ip: '198.51.100.62' },
    { phone: '123', ip: '198.51.100.63' },
    { subject: 'Unlisted Category', ip: '198.51.100.64' },
    { subject: '', ip: '198.51.100.65' },
    { message: '   \n\t  ', ip: '198.51.100.66' },
    { requestId: 'bad id with spaces!', ip: '198.51.100.67' },
  ]

  for (const overrides of cases) {
    const res = await handleContactEnquiry(enquiryRequest(overrides))
    assert.equal(res.status, 422, `Expected 422 for ${JSON.stringify(overrides)}`)
  }
  assert.equal(providerCalls.length, 0)
})

test('rejects oversized requests before parsing or sending', async () => {
  providerCalls.length = 0
  const response = await handleContactEnquiry(enquiryRequest({ message: 'X'.repeat(18_000), ip: '198.51.100.68' }))
  assert.equal(response.status, 413)
  assert.equal(providerCalls.length, 0)
})

test('rejects unapproved or missing origins', async () => {
  providerCalls.length = 0
  const unapproved = await handleContactEnquiry(enquiryRequest({ origin: 'https://evil.invalid', ip: '198.51.100.69' }))
  assert.equal(unapproved.status, 403)

  const missing = await handleContactEnquiry(enquiryRequest({ origin: null, ip: '198.51.100.70' }))
  assert.equal(missing.status, 403)
  assert.equal(providerCalls.length, 0)
})

test('rejects honeypot spam submissions without calling Resend', async () => {
  providerCalls.length = 0
  const response = await handleContactEnquiry(enquiryRequest({ website: 'https://spam.invalid', ip: '198.51.100.71' }))
  assert.equal(response.status, 422)
  assert.equal(providerCalls.length, 0)
})

test('rate limits repeated requests from the same IP address', async () => {
  providerCalls.length = 0
  const ip = '198.51.100.72'
  for (let i = 0; i < 5; i += 1) {
    const res = await handleContactEnquiry(enquiryRequest({ ip }))
    assert.equal(res.status, 200)
  }
  const limited = await handleContactEnquiry(enquiryRequest({ ip }))
  assert.equal(limited.status, 429)
  assert.ok(limited.headers.get('retry-after'))
  assert.equal(providerCalls.length, 5)
})

test('requires valid server email configuration and falls back cleanly to BROCHURE_FROM_EMAIL', async () => {
  providerCalls.length = 0

  delete process.env.RESEND_API_KEY
  const missingKey = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.73' }))
  assert.equal(missingKey.status, 503)
  process.env.RESEND_API_KEY = 're_test_only'

  process.env.CONTACT_FROM_EMAIL = 'not-allowed@external.invalid'
  const badSender = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.74' }))
  assert.equal(badSender.status, 503)

  // Unset CONTACT_FROM_EMAIL -> falls back to BROCHURE_FROM_EMAIL
  delete process.env.CONTACT_FROM_EMAIL
  const fallbackOk = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.75' }))
  assert.equal(fallbackOk.status, 200)
  assert.equal(providerCalls.length, 1)
  process.env.CONTACT_FROM_EMAIL = 'Products Palace <info@productspalace.com>'

  process.env.CONTACT_RECIPIENT_EMAIL = 'not-an-email'
  const badRecipient = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.76' }))
  assert.equal(badRecipient.status, 503)
  process.env.CONTACT_RECIPIENT_EMAIL = 'info@productspalace.com'
})

test('handles Resend rejection and timeouts safely without leaking secrets or visitor PII in logs', async () => {
  const originalConsoleError = console.error
  const logged = []
  console.error = (...args) => {
    logged.push(args)
  }

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        name: 'validation_error',
        message: 'API key re_secret_98765432 rejected send from adaeze@example.com',
        extra: 'do-not-expose',
      }),
      { status: 401 },
    )

  try {
    const rejected = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.77' }))
    assert.equal(rejected.status, 502)
    assert.deepEqual(await rejected.json(), { ok: false, error: 'email_provider_error' })
    const serialized = JSON.stringify(logged[0])
    assert.match(serialized, /resend_rejection/)
    assert.doesNotMatch(serialized, /re_secret_98765432/)
    assert.doesNotMatch(serialized, /adaeze@example\.com/i)
    assert.doesNotMatch(serialized, /do-not-expose/)

    logged.length = 0
    globalThis.fetch = async () => {
      const err = new Error('The operation timed out')
      err.name = 'TimeoutError'
      throw err
    }
    const timedOut = await handleContactEnquiry(enquiryRequest({ ip: '198.51.100.78' }))
    assert.equal(timedOut.status, 502)
    assert.match(JSON.stringify(logged[0]), /resend_timeout/)
  } finally {
    console.error = originalConsoleError
    resetStubFetch()
  }
})

test('renders the branded EnquiryForm with all required fields and categories', async () => {
  const vite = await createServer({
    configFile: 'vite.config.ts',
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true, ws: false },
  })
  try {
    const { EnquiryForm } = await vite.ssrLoadModule('/src/components/enquiry/EnquiryForm.tsx')
    const markup = renderToStaticMarkup(
      createElement(EnquiryForm, { context: {}, requestId: 1, onClose: () => {} }),
    )
    assert.match(markup, /logo-lockup\.png/)
    assert.match(markup, /Let&#x27;s Start a Conversation/)
    assert.match(markup, /Whether you&#x27;re interested in our developments/)
    assert.match(markup, /name="fullName"/)
    assert.match(markup, /name="email"/)
    assert.match(markup, /name="phone"/)
    assert.match(markup, /name="subject"/)
    assert.match(markup, /name="message"/)
    assert.match(markup, /name="website"/)
    assert.match(markup, /Property Enquiry/)
    assert.match(markup, /Project Information/)
    assert.match(markup, /Partnership Opportunity/)
    assert.match(markup, /Business Enquiry/)
    assert.match(markup, /General Enquiry/)
    assert.match(markup, /Other/)
    assert.match(markup, /Send Enquiry/)
  } finally {
    await vite.close()
  }
})

test('routes /api/contact-enquiry through Vite dev middleware alongside /api/brochure-request', async () => {
  const vite = await createServer({
    configFile: 'vite.config.ts',
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: true },
  })
  await vite.listen()
  try {
    const address = vite.httpServer.address()
    assert.ok(address && typeof address === 'object')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const endpoint = `${baseUrl}/api/contact-enquiry`

    const post = (body) =>
      originalFetch(endpoint, {
        method: 'POST',
        headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

    const invalid = await post({
      fullName: '',
      email: 'bad',
      phone: '',
      subject: '',
      message: '',
      website: '',
      requestId: 'vite-contact-invalid',
    })
    assert.equal(invalid.status, 422)
    assert.equal(invalid.headers.get('cache-control'), 'no-store')

    providerCalls.length = 0
    const accepted = await post({
      fullName: 'Tunde Adeyemi',
      email: 'tunde@example.com',
      phone: '+234 809 111 2222',
      subject: 'General Enquiry',
      message: 'Looking forward to learning more about Products Palace.',
      website: '',
      requestId: 'vite-contact-valid',
    })
    assert.equal(accepted.status, 200)
    const json = await accepted.json()
    assert.equal(json.ok, true)
    assert.match(json.referenceId, /^PP-\d{8}-[0-9A-F]{6}$/)
    assert.equal(providerCalls.length, 1)

    const unsupported = await originalFetch(endpoint)
    assert.equal(unsupported.status, 405)
    assert.equal(unsupported.headers.get('allow'), 'POST')

    // Existing brochure endpoint and pages continue to work untouched
    const brochureGet = await originalFetch(`${baseUrl}/api/brochure-request`)
    assert.equal(brochureGet.status, 405)

    const home = await originalFetch(`${baseUrl}/`)
    assert.equal(home.status, 200)
  } finally {
    await vite.close()
  }
})
