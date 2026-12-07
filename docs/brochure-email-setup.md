# Serenova brochure email setup

The production host configured in this repository is Vercel. `vercel.json` builds the Vite site
into `dist/` and configures the root `api/` directory as Vercel Functions. The default export in
`api/brochure-request.ts` uses the Node.js request/response function signature. It disables
automatic body parsing so it can enforce the 4 KB limit on raw bodies, then adapts the request to
the shared `handleBrochureRequest` Web API handler. Vercel supports both this Node.js request/response
shape and Web Handler exports. See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite)
and [Node.js Functions guide](https://vercel.com/docs/functions/runtimes/node-js).

For local development, `npm run dev` installs a Vite middleware for the exact
`/api/brochure-request` path. It converts the incoming Node request to a Web `Request`, calls the
same `handleBrochureRequest`, and copies the Web `Response` status, headers and body back to Vite.
Other paths continue through Vite normally. Unsupported methods reach the handler and return its
`405` response. The middleware runs only in Vite development; production uses Vercel's function
routing.

The endpoint sends one transactional email to the address the visitor submitted. The site does
not store brochure requests or subscribe visitors to marketing. Resend processes the email and
its delivery events; no lead database is connected.

## Current asset status

No approved Serenova brochure PDF is present in this repository. The request form is implemented,
but the endpoint returns a safe configuration error without sending anything until
`SERENOVA_BROCHURE_URL` points to the approved PDF. Do not use a placeholder or an unrelated
project file. The website does not retain the uploaded file; the approved brochure must first be
hosted at a stable public HTTPS URL, or an approved secure download service must provide that URL.

The official logo used by the email is `public/assets/brand/logo-lockup.png`, served at the
absolute URL `https://www.productspalace.com/assets/brand/logo-lockup.png`.

## 1. Create a Resend account

Create the Products Palace account at [Resend](https://resend.com/). Use a team-owned account so
production credentials are not tied to an individual's personal mailbox. Do not paste API keys or
passwords into chat, documentation or source files.

## 2. Add the Products Palace sending domain

In the Resend dashboard, open **Domains** and add `productspalace.com`. Follow the dashboard's
current verification flow. Resend will generate the exact DNS records for this account.

## 3. Add the supplied DNS records

In the DNS manager for `productspalace.com`, add each sending record exactly as Resend displays it:

- Add the supplied DKIM record or records.
- Add the supplied SPF record at the host Resend specifies. If an SPF record already exists for
  that host, merge the new provider include into the existing SPF policy as directed by the DNS
  and mail administrators. There must not be multiple SPF TXT records at the same host.
- Add any other record Resend explicitly marks as required for sending.

Do not copy record examples from another account. DNS targets and verification tokens are generated
for the domain and account; none are invented in this guide. Inspect existing DNS first. Do not
overwrite existing SPF, DKIM, MX or DMARC records. This transactional sender does not need inbound
mail routing, so do not change MX records unless a separate, approved mail-receiving setup requires
it.

SPF says which mail services are permitted to send for the domain. DKIM attaches a cryptographic
signature so a receiving service can check that the message was authorised and was not changed in
transit. DMARC tells receiving services how to handle messages that fail domain authentication and
gives the domain owner a way to receive reports. Keep any existing DMARC policy; have the domain's
mail administrator review it before changing it. Resend's current dashboard provides the exact
records and status for the account ([domain setup guide](https://resend.com/docs/dashboard/domains/introduction)).

## 4. Verify the domain

Return to **Domains** in Resend and ask it to verify the records. DNS changes can take time to
propagate. Resolve any record mismatch in the DNS manager, then run verification again. Wait until
Resend reports the sending domain as verified.

## 5. Choose and verify a sender address

Choose a monitored mailbox on `productspalace.com`. The suggested address is
`brochures@productspalace.com`, subject to Products Palace approving and creating it. Verify or
authorise the sender in Resend as required by the account. The endpoint fixes the display name to
`Products Palace` and rejects sender addresses outside the Products Palace domain.

The app does not use this sender until the server environment contains the approved mailbox and
Resend accepts it. `BROCHURE_REPLY_TO` is optional; set it only to an approved, monitored address.
The footer does not invent a phone number, office address or contact email.

## 6. Create a restricted API key

In **API Keys**, create a separate production key with **Sending access**, restricted to the
verified Products Palace domain if that option is available. Keep the key server-side. Resend's
[API key guide](https://resend.com/docs/dashboard/api-keys/introduction) describes the current
dashboard flow and permissions.

## 7. Configure local environment variables

Copy `.env.example` to `.env.local` if you do not already have a local environment file. Set the
values locally; `.env.local` is ignored by Git. Vite loads these values into the server process for
the development middleware. They are not added to client-side `import.meta.env`; never prefix a
secret with `VITE_` because Vite exposes `VITE_` variables to browser code.

```env
RESEND_API_KEY=
BROCHURE_FROM_EMAIL="Products Palace <info@productspalace.com>"
BROCHURE_REPLY_TO=
SERENOVA_BROCHURE_URL=
BROCHURE_ALLOWED_ORIGINS=https://www.productspalace.com,https://productspalace.com,http://localhost:5173
```

Use a Resend verified Products Palace sender for `BROCHURE_FROM_EMAIL` (either the email address
alone or the displayed-name format above). `BROCHURE_REPLY_TO` is optional; leave it empty if it
is not needed. If set, use a valid bare email address without a display name or angle brackets. The
configured sender and brochure URL must pass the handler's checks before it sends.

Leave `SERENOVA_BROCHURE_URL` blank until the real approved PDF has been uploaded and its URL
checked. The endpoint accepts only absolute HTTPS URLs, and the URL is read only from trusted server
configuration. A visitor cannot submit a download URL.

Start the site and local API route with:

```sh
npm run dev
```

Open `http://localhost:5173/`. The middleware reads `.env.local` in the Vite server process. For a
live send, use an approved test setup and a mailbox you control. A successful API response means
Resend accepted the request; it does not prove final delivery. Do not send tests to real visitors.

From PowerShell, confirm the route and validation without sending an email:

```powershell
$invalid = @{ fullName = 'x'; email = 'not-an-email'; website = ''; requestId = [guid]::NewGuid().ToString() } | ConvertTo-Json
Invoke-WebRequest -Method Post -Uri http://localhost:5173/api/brochure-request -Headers @{ Origin = 'http://localhost:5173' } -ContentType 'application/json' -Body $invalid -SkipHttpErrorCheck
Invoke-WebRequest -Method Get -Uri http://localhost:5173/api/brochure-request -SkipHttpErrorCheck
```

The first response should be `422`; the second should be `405` with `Allow: POST`. To exercise the
valid send path, replace the email below with a mailbox you control. This sends a real email whenever
the local environment contains valid Resend settings:

```powershell
$valid = @{ fullName = 'Local Test'; email = 'you@your-domain.com'; website = ''; requestId = [guid]::NewGuid().ToString() } | ConvertTo-Json
Invoke-WebRequest -Method Post -Uri http://localhost:5173/api/brochure-request -Headers @{ Origin = 'http://localhost:5173' } -ContentType 'application/json' -Body $valid -SkipHttpErrorCheck
```

## 8. Add production settings to Vercel

In the Vercel project for Products Palace, add these variables for the **Production** environment:

- `RESEND_API_KEY`
- `BROCHURE_FROM_EMAIL`
- `SERENOVA_BROCHURE_URL`
- `BROCHURE_REPLY_TO` only if approved
- `BROCHURE_ALLOWED_ORIGINS` only if an approved staging hostname is needed

Add the production secret through Vercel's Environment Variables settings or its CLI. Do not commit
it. Redeploy after changing production variables. Make sure the production custom domain is one of
the allowed website origins (`https://www.productspalace.com` or `https://productspalace.com`). For
an approved staging hostname, add its exact origin, including `https://` and no path, to
`BROCHURE_ALLOWED_ORIGINS`.

## 9. Configure the approved PDF URL

Upload the final approved Serenova PDF to Products Palace's chosen public HTTPS asset host and set
its absolute file URL in `SERENOVA_BROCHURE_URL`. Confirm that the URL opens the actual brochure in
a signed-out browser, returns a PDF, and works on mobile. Do not use localhost, a relative path or a
file path from this computer. If the file must have controlled access, use an approved signed-link
service that supplies a working HTTPS URL and manage its expiry so links in delivered emails remain
valid.

## 10. Test before launch

First run the automated checks:

```sh
npm test
npm run lint
npm run build
```

Then test a deployed preview with the approved test configuration and a mailbox you control. Check
that a valid request reaches Resend, that the visitor receives the message, and that the email's
**Download Serenova Brochure** link opens the approved PDF. Inspect the Resend event for provider
acceptance and later delivery, bounce or complaint status. An accepted send request is not proof of
final delivery. Also verify invalid input, missing configuration, provider failure, repeat submits,
and the rate limit. Do not run a live-email test until the domain, sender, key and actual brochure
URL are set.

The application does not store the provider message ID or the visitor's lead details. Resend's
dashboard is the provider's source for email status. A lead-management system can be connected later
if Products Palace selects one; the current implementation does not claim that leads are recorded.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| The button reports that sending failed before setup | Confirm the API key, approved sender and real brochure URL are set in the server environment. The endpoint deliberately sends nothing while any required value is missing. |
| `POST /api/brochure-request` returns 404 locally | Start the project with `npm run dev` from the repository root and check that the path is exactly `/api/brochure-request`. A `GET` to that path should return `405`, which confirms the Vite route was reached. |
| `POST /api/brochure-request` returns 404 in production | Deploy the project to Vercel with the repository root as its project root. Static-only hosting does not execute the configured Vercel function. |
| The API returns `403` | The browser `Origin` must exactly match an allowed origin. Check `BROCHURE_ALLOWED_ORIGINS` for the local or deployed site origin, with no path or trailing slash. |
| The API returns `422` | Check the full name, email, request ID and hidden `website` honeypot. A filled honeypot or invalid field is rejected before sending. |
| The API returns `503` | One or more server settings are missing or invalid: `RESEND_API_KEY`, an approved `BROCHURE_FROM_EMAIL`, or an absolute HTTPS `SERENOVA_BROCHURE_URL`; also check `BROCHURE_REPLY_TO` if set. |
| The API returns `405` | The endpoint accepts `POST` only. |
| Resend rejects the message | Check the Resend domain verification status, sender mailbox, key scope, API key environment and the provider's event details. The visitor receives a generic failure without provider internals. |
| Domain verification remains pending | Compare each DNS host, type and value with the current Resend dashboard. Check for conflicting or duplicate SPF records and allow time for DNS propagation. |
| The email lands in spam | Check SPF/DKIM alignment and the existing DMARC policy with the mail administrator. Review Resend's delivery event and the recipient provider's spam guidance. |
| The download link fails | Check that `SERENOVA_BROCHURE_URL` is the final absolute HTTPS URL and that the approved PDF is publicly readable or its signed URL has not expired. |
| A staging request is blocked | Add the exact approved staging origin to `BROCHURE_ALLOWED_ORIGINS` and redeploy. Never use `*`. |

Rate limiting is deliberately basic and held in each warm function instance; it can reset when an
instance restarts and is not a shared counter across Vercel instances. Concurrent instances can
therefore each allow up to the local limit. The hidden honeypot, origin check, small request limit,
provider idempotency key and per-instance limit add baseline abuse protection, but do not provide a
globally enforced limit. If traffic warrants a shared limit, connect a managed rate-limit store.
