# Products Palace

Products Palace is a multi-page Vite 8 + React 19 + TypeScript website. Its pages are built as
separate HTML documents for static routing and metadata. The shared site shell uses Tailwind CSS
v4, GSAP motion and Lenis scrolling. Project content and registered assets live in `src/content/`.

## Local development

Install the dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

The Serenova brochure request runs through a Vite development middleware during local development,
so `npm run dev` serves both the site and `/api/brochure-request`. Production uses the existing
Vercel Node function in `api/brochure-request.ts`. Keep its environment variables in `.env.local`
or the Vercel project settings; never add a `VITE_` prefix to secrets.

## Build and checks

```sh
npm test
npm run lint
npm run build
```

The test command uses Node's TypeScript stripping support (Node 22.6 or later). The build produces
static files in `dist/`.

## Pages and project setup

- Home: `/`
- About: `/about/`
- Projects: `/projects/`
- Project detail: `/projects/<slug>/`

See [`docs/architecture.md`](docs/architecture.md), [`docs/design-system.md`](docs/design-system.md),
and [`asset-manifest.md`](asset-manifest.md) for structure, UI conventions and assets.

## Serenova brochure email

The project hero opens a full-name and email request dialog. A Vercel server function validates
the request and sends a Products Palace email through Resend. No approved Serenova brochure PDF was
found in the repository, so the endpoint does not send until the approved HTTPS PDF URL and sender
credentials have been configured. There is no lead database connected.

See [`docs/brochure-email-setup.md`](docs/brochure-email-setup.md) for Resend domain setup, DNS,
server-only environment variables, deployment requirements, testing and troubleshooting.
