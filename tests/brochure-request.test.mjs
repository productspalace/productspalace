import assert from 'node:assert/strict'
import { createServer as createHttpServer, request as httpRequest } from 'node:http'
import { PassThrough } from 'node:stream'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const envNames = ['VERCEL_ENV', 'RESEND_API_KEY', 'BROCHURE_FROM_EMAIL', 'BROCHURE_REPLY_TO', 'SERENOVA_BROCHURE_URL', 'BROCHURE_ALLOWED_ORIGINS']
const originalEnv = Object.fromEntries(envNames.map((name) => [name, process.env[name]]))
const originalFetch = globalThis.fetch
const providerCalls = []

process.env.VERCEL_ENV = 'preview'
process.env.RESEND_API_KEY = 're_test_only'
process.env.BROCHURE_FROM_EMAIL = 'brochures@productspalace.com'
process.env.BROCHURE_REPLY_TO = ''
// Reserved .invalid fixture; fetch is stubbed in every test and no email leaves this process.
process.env.SERENOVA_BROCHURE_URL = 'https://serenova-brochure.invalid/approved.pdf'
process.env.BROCHURE_ALLOWED_ORIGINS = ''

globalThis.fetch = async (url, options) => {
  providerCalls.push({ url: String(url), options })
  return new Response(JSON.stringify({ id: 'email_test_only' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
}

const moduleLoader = await createServer({
  configFile: 'vite.config.ts',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false },
})
const { default: brochureRequestHandler, handleBrochureRequest } = await moduleLoader.ssrLoadModule('/api/brochure-request.ts')

async function invokeNodeHandler(handler, {
  method = 'POST',
  path = '/api/brochure-request',
  headers = {},
  body,
  simulateVercelHelpers = false,
} = {}) {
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
      const req = httpRequest({
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers,
      }, (res) => {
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
      })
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

function request({ fullName = '  Amara   O’Neill  ', email = '  AMARA@example.com  ', website = '', extra = {}, ip = '198.51.100.10', origin = 'http://localhost:5173', requestId = crypto.randomUUID() } = {}) {
  return new Request('https://www.productspalace.com/api/brochure-request', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Real-IP': ip },
    body: JSON.stringify({ fullName, email, website, requestId, ...extra }),
  })
}

test('Vercel Node handler sends the configured, personalised email and returns a generic acceptance', async () => {
  providerCalls.length = 0
  assert.equal(typeof brochureRequestHandler, 'function')
  const response = await invokeNodeHandler(brochureRequestHandler, {
    headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.10' },
    body: JSON.stringify({
      fullName: '  Amara   O’Neill  ',
      email: '  AMARA@example.com  ',
      website: '',
      requestId: crypto.randomUUID(),
      brochureUrl: 'https://attacker.invalid/unrelated.pdf',
    }),
  })
  assert.equal(response.status, 200)
  assert.deepEqual(response.json(), { ok: true })
  assert.equal(providerCalls.length, 1)

  const [{ url, options }] = providerCalls
  const payload = JSON.parse(options.body)
  assert.equal(url, 'https://api.resend.com/emails')
  assert.equal(options.headers.Authorization, 'Bearer re_test_only')
  assert.equal(payload.from, 'Products Palace <brochures@productspalace.com>')
  assert.deepEqual(payload.to, ['amara@example.com'])
  assert.equal(payload.subject, 'Your Serenova Brochure | Products Palace')
  assert.match(payload.html, /Hello Amara O’Neill,/)
  assert.match(payload.html, /serenova-brochure\.invalid\/approved\.pdf/)
  assert.doesNotMatch(payload.html, /attacker\.invalid/)
  assert.match(payload.html, /logo-lockup\.png/)
  assert.match(payload.text, /Download Serenova Brochure:/)
  assert.match(options.headers['Idempotency-Key'], /^serenova-brochure\//)
})

test('Vercel Node handler reads JSON bodies even after @vercel/node restoreBody drains the stream', async () => {
  providerCalls.length = 0
  const response = await invokeNodeHandler(brochureRequestHandler, {
    simulateVercelHelpers: true,
    headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'X-Real-IP': '198.51.100.24' },
    body: JSON.stringify({
      fullName: 'Amara O’Neill',
      email: 'amara@example.com',
      website: '',
      requestId: crypto.randomUUID(),
    }),
  })
  assert.equal(response.status, 200)
  assert.deepEqual(response.json(), { ok: true })
  assert.equal(providerCalls.length, 1)

  const oversized = await invokeNodeHandler(brochureRequestHandler, {
    simulateVercelHelpers: true,
    headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked', 'X-Real-IP': '198.51.100.25' },
    body: JSON.stringify({
      fullName: 'A'.repeat(5000),
      email: 'amara@example.com',
      website: '',
      requestId: crypto.randomUUID(),
    }),
  })
  assert.equal(oversized.status, 413)
  assert.deepEqual(oversized.json(), { ok: false, error: 'request_too_large' })

  const unsupportedMethod = await invokeNodeHandler(brochureRequestHandler, {
    simulateVercelHelpers: true,
    method: 'GET',
  })
  assert.equal(unsupportedMethod.status, 405)
  assert.equal(unsupportedMethod.headers.allow, 'POST')
  assert.deepEqual(unsupportedMethod.json(), { ok: false, error: 'method_not_allowed' })
})

test('includes the configured live Serenova brochure URL in the email', async () => {
  const previousUrl = process.env.SERENOVA_BROCHURE_URL
  process.env.SERENOVA_BROCHURE_URL = 'https://www.productspalace.com/assets/Serenova/serenova-brochure.pdf'
  providerCalls.length = 0
  try {
    const response = await handleBrochureRequest(request({ ip: '198.51.100.22' }))
    assert.equal(response.status, 200)
    const payload = JSON.parse(providerCalls[0].options.body)
    assert.match(payload.html, /https:\/\/www\.productspalace\.com\/assets\/Serenova\/serenova-brochure\.pdf/)
    assert.match(payload.text, /https:\/\/www\.productspalace\.com\/assets\/Serenova\/serenova-brochure\.pdf/)
  } finally {
    if (previousUrl === undefined) delete process.env.SERENOVA_BROCHURE_URL
    else process.env.SERENOVA_BROCHURE_URL = previousUrl
  }
})

test('sends successfully when the optional reply-to setting is absent', async () => {
  const previousReplyTo = process.env.BROCHURE_REPLY_TO
  delete process.env.BROCHURE_REPLY_TO
  providerCalls.length = 0
  try {
    const response = await handleBrochureRequest(request({ ip: '198.51.100.23' }))
    assert.equal(response.status, 200)
    const payload = JSON.parse(providerCalls[0].options.body)
    assert.equal('reply_to' in payload, false)
  } finally {
    if (previousReplyTo === undefined) delete process.env.BROCHURE_REPLY_TO
    else process.env.BROCHURE_REPLY_TO = previousReplyTo
  }
})

test('rejects an invalid full name server-side without calling Resend', async () => {
  providerCalls.length = 0
  const response = await handleBrochureRequest(request({ fullName: '1234', ip: '198.51.100.11' }))
  assert.equal(response.status, 422)
  assert.equal(providerCalls.length, 0)
})

test('rejects an invalid email address server-side without calling Resend', async () => {
  providerCalls.length = 0
  const response = await handleBrochureRequest(request({ email: 'not-an-email', ip: '198.51.100.17' }))
  assert.equal(response.status, 422)
  assert.equal(providerCalls.length, 0)
})

test('rejects oversized request bodies before parsing or sending', async () => {
  providerCalls.length = 0
  const response = await handleBrochureRequest(request({ fullName: 'A'.repeat(5000), ip: '198.51.100.18' }))
  assert.equal(response.status, 413)
  assert.equal(providerCalls.length, 0)
})

test('does not send if the Resend API key is missing', async () => {
  providerCalls.length = 0
  delete process.env.RESEND_API_KEY
  const response = await handleBrochureRequest(request({ ip: '198.51.100.19' }))
  assert.equal(response.status, 503)
  assert.equal(providerCalls.length, 0)
  process.env.RESEND_API_KEY = 're_test_only'
})

test('does not send with an invalid configured brochure URL', async () => {
  providerCalls.length = 0
  process.env.SERENOVA_BROCHURE_URL = 'javascript:alert(1)'
  const response = await handleBrochureRequest(request({ ip: '198.51.100.20' }))
  assert.equal(response.status, 503)
  assert.equal(providerCalls.length, 0)
  process.env.SERENOVA_BROCHURE_URL = 'https://serenova-brochure.invalid/approved.pdf'
})

test('does not send without an approved Products Palace sender', async () => {
  providerCalls.length = 0
  delete process.env.BROCHURE_FROM_EMAIL
  const response = await handleBrochureRequest(request({ ip: '198.51.100.21' }))
  assert.equal(response.status, 503)
  assert.equal(providerCalls.length, 0)
  process.env.BROCHURE_FROM_EMAIL = 'brochures@productspalace.com'
})

test('does not send if the approved brochure URL is missing', async () => {
  providerCalls.length = 0
  delete process.env.SERENOVA_BROCHURE_URL
  const response = await handleBrochureRequest(request({ ip: '198.51.100.12' }))
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { ok: false, error: 'not_configured' })
  assert.equal(providerCalls.length, 0)
  process.env.SERENOVA_BROCHURE_URL = 'https://serenova-brochure.invalid/approved.pdf'
})

test('rejects an unapproved browser origin', async () => {
  providerCalls.length = 0
  const response = await handleBrochureRequest(request({ origin: 'https://unapproved.invalid', ip: '198.51.100.13' }))
  assert.equal(response.status, 403)
  assert.equal(providerCalls.length, 0)
})

test('rejects a filled honeypot without sending', async () => {
  providerCalls.length = 0
  const response = await handleBrochureRequest(request({ website: 'automated submission', ip: '198.51.100.14' }))
  assert.equal(response.status, 422)
  assert.equal(providerCalls.length, 0)
})

test('limits requests from one address', async () => {
  providerCalls.length = 0
  const ip = '198.51.100.15'
  for (let i = 0; i < 5; i += 1) {
    const response = await handleBrochureRequest(request({ ip }))
    assert.equal(response.status, 200)
  }
  const limited = await handleBrochureRequest(request({ ip }))
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after') !== null, true)
  assert.equal(providerCalls.length, 5)
})

test('returns no provider details when Resend rejects a request and logs only sanitised diagnostics', async () => {
  const originalConsoleError = console.error
  const logged = []
  console.error = (...args) => { logged.push(args) }
  globalThis.fetch = async () => new Response(
    JSON.stringify({
      name: 'validation_error',
      message: 'API key re_secret_12345678 rejected send to amara@example.com',
      extra: 'do-not-log-raw-response',
    }),
    { status: 401 },
  )
  try {
    const response = await handleBrochureRequest(request({ ip: '198.51.100.16' }))
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { ok: false, error: 'email_provider_error' })
    assert.equal(logged.length, 1)
    const serialized = JSON.stringify(logged[0])
    assert.match(serialized, /resend_rejection/)
    assert.match(serialized, /401/)
    assert.match(serialized, /validation_error/)
    assert.doesNotMatch(serialized, /re_secret_12345678/)
    assert.doesNotMatch(serialized, /amara@example\.com/i)
    assert.doesNotMatch(serialized, /do-not-log-raw-response/)
  } finally {
    console.error = originalConsoleError
    globalThis.fetch = async (url, options) => {
      providerCalls.push({ url: String(url), options })
      return new Response(JSON.stringify({ id: 'email_test_only' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
  }
})

test('distinguishes Resend network timeouts in diagnostic logs', async () => {
  const originalConsoleError = console.error
  const logged = []
  console.error = (...args) => { logged.push(args) }
  globalThis.fetch = async () => {
    const timeoutError = new Error('The operation timed out')
    timeoutError.name = 'TimeoutError'
    throw timeoutError
  }
  try {
    const response = await handleBrochureRequest(request({ ip: '198.51.100.26' }))
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { ok: false, error: 'email_provider_error' })
    assert.equal(logged.length, 1)
    const serialized = JSON.stringify(logged[0])
    assert.match(serialized, /resend_timeout/)
    assert.match(serialized, /TimeoutError/)
  } finally {
    console.error = originalConsoleError
    globalThis.fetch = async (url, options) => {
      providerCalls.push({ url: String(url), options })
      return new Response(JSON.stringify({ id: 'email_test_only' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
  }
})

test('renders the hero trigger and accessible request form in the app bundle', async () => {
  const vite = await createServer({ configFile: 'vite.config.ts', appType: 'custom', logLevel: 'error', server: { middlewareMode: true } })
  try {
    const { SerenovaBrochureRequest } = await vite.ssrLoadModule('/src/components/project/SerenovaBrochureRequest.tsx')
    const markup = renderToStaticMarkup(createElement(SerenovaBrochureRequest))
    assert.match(markup, /Download Brochure/)
    assert.match(markup, /aria-haspopup="dialog"/)
    assert.match(markup, /Get the Serenova Brochure/)
    assert.match(markup, /name="fullName"/)
    assert.match(markup, /type="email"/)
    assert.match(markup, /Send Me the Brochure/)
  } finally {
    await vite.close()
  }
})

test('routes the API through Vite without catching normal pages', async () => {
  const originalSender = process.env.BROCHURE_FROM_EMAIL
  const originalApiKey = process.env.RESEND_API_KEY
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
    const endpoint = `${baseUrl}/api/brochure-request`
    const post = (body) => originalFetch(endpoint, {
      method: 'POST',
      headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    const invalid = await post({ fullName: 'x', email: 'visitor@example.com', website: '', requestId: 'vite-invalid' })
    assert.equal(invalid.status, 422)
    assert.equal(invalid.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await invalid.json(), { ok: false, error: 'invalid_input' })

    const oversized = await new Promise((resolve, reject) => {
      const request = httpRequest(endpoint, {
        method: 'POST',
        headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' },
      }, (response) => {
        let body = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => { body += chunk })
        response.on('end', () => resolve({ status: response.statusCode, body: JSON.parse(body) }))
      })
      request.on('error', reject)
      request.end(JSON.stringify({ fullName: 'A'.repeat(5000), email: 'visitor@example.com', website: '', requestId: 'vite-oversized' }))
    })
    assert.equal(oversized.status, 413)
    assert.deepEqual(oversized.body, { ok: false, error: 'request_too_large' })

    providerCalls.length = 0
    process.env.BROCHURE_FROM_EMAIL = 'Products Palace <info@productspalace.com>'
    const accepted = await post({ fullName: 'Test Visitor', email: 'visitor@example.com', website: '', requestId: 'vite-valid' })
    assert.equal(accepted.status, 200)
    assert.deepEqual(await accepted.json(), { ok: true })
    assert.equal(providerCalls.length, 1)
    assert.equal(JSON.parse(providerCalls[0].options.body).from, 'Products Palace <info@productspalace.com>')

    delete process.env.RESEND_API_KEY
    const unconfigured = await post({ fullName: 'Test Visitor', email: 'visitor@example.com', website: '', requestId: 'vite-unconfigured' })
    assert.equal(unconfigured.status, 503)
    assert.deepEqual(await unconfigured.json(), { ok: false, error: 'not_configured' })
    assert.equal(providerCalls.length, 1)

    const unsupported = await originalFetch(endpoint)
    assert.equal(unsupported.status, 405)
    assert.equal(unsupported.headers.get('allow'), 'POST')
    assert.deepEqual(await unsupported.json(), { ok: false, error: 'method_not_allowed' })

    const home = await originalFetch(`${baseUrl}/`)
    assert.equal(home.status, 200)
    const aboutRedirect = await originalFetch(`${baseUrl}/about`, { redirect: 'manual' })
    assert.equal(aboutRedirect.status, 301)
    assert.equal(aboutRedirect.headers.get('location'), '/about/')
    const projectPage = await originalFetch(`${baseUrl}/projects/serenova/`)
    assert.equal(projectPage.status, 200)
  } finally {
    process.env.BROCHURE_FROM_EMAIL = originalSender
    if (originalApiKey === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = originalApiKey
    await vite.close()
  }
})
