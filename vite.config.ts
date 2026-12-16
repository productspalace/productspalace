import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readFileSync } from 'node:fs'
import { Readable } from 'node:stream'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import { brandAssets } from './src/content/assets.ts'
import { brand } from './src/content/brand.ts'
import { publishedProjects } from './src/content/projects/index.ts'

const root = import.meta.dirname

/**
 * Pages are separate HTML documents (multi-page build), like the reference site:
 * every page has its own crawlable metadata, works on direct load and refresh, and
 * replays the shared loader. Add a page here and as `<page>/index.html`.
 * Development pages are added automatically for every published project in
 * src/content/projects/ (each needs `projects/<slug>/index.html`, a copy of
 * projects/serenova/index.html). See docs/architecture.md.
 */
const projectPages = Object.fromEntries(
  publishedProjects.map((p) => {
    const file = resolve(root, `projects/${p.slug}/index.html`)
    if (!existsSync(file)) {
      throw new Error(`Published project "${p.slug}" has no page: copy projects/serenova/index.html to projects/${p.slug}/index.html`)
    }
    return [`project-${p.slug}`, file]
  }),
)

const pages: Record<string, string> = {
  home: resolve(root, 'index.html'),
  about: resolve(root, 'about/index.html'),
  projects: resolve(root, 'projects/index.html'),
  ...projectPages,
}

/** URL paths (without slashes) of every page except the homepage, for the trailing-slash redirect. */
const pagePaths = new Set(['about', 'projects', ...publishedProjects.map((p) => `projects/${p.slug}`)])

/** `{{token}}` values for the HTML partials, so brand paths and copy are defined once (src/content). */
const htmlTokens: Record<string, string> = {
  'brand.name': brand.name,
  'brand.tagline': brand.tagline,
  'brand.version': brandAssets.version,
  'logo.src': brandAssets.logo.src,
  'logo.width': String(brandAssets.logo.width),
  'logo.height': String(brandAssets.logo.height),
  'favicon.png': brandAssets.favicon.png,
  'favicon.ico': brandAssets.favicon.ico,
  'favicon.appleTouch': brandAssets.favicon.appleTouch,
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * `{{project.*}}` values for a development page (projects/<slug>/index.html), from that
 * project's `seo` and hero image. Every project page is the same template.
 */
function projectTokens(path: string): Record<string, string> {
  const slug = /^\/projects\/([^/]+)\/index\.html$/.exec(path)?.[1]
  const project = publishedProjects.find((p) => p.slug === slug)
  if (!project) return {}
  const { seo, images } = project
  return {
    'project.slug': project.slug,
    'project.title': escapeAttr(seo.title),
    'project.description': escapeAttr(seo.description),
    'project.ogTitle': escapeAttr(seo.ogTitle),
    'project.ogDescription': escapeAttr(seo.ogDescription),
    'project.ogImage': seo.ogImage,
    'project.heroSrc': images.hero.src,
    'project.heroSrcSet': images.hero.srcSet ?? images.hero.src,
  }
}

const fillTokens = (html: string, file: string, tokens: Record<string, string>) =>
  html.replace(/\{\{([\w.]+)\}\}/g, (_, key: string) => {
    if (!(key in tokens)) throw new Error(`Unknown token {{${key}}} in ${file}`)
    return tokens[key]
  })

/**
 * Replaces `<!-- @partial name -->` with src/partials/name.html, so pages share one
 * head and loader, and fills `{{tokens}}` in the partials and the page (see
 * `htmlTokens`, and `projectTokens` on development pages).
 */
function htmlPartials(): Plugin {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) => {
        const tokens = { ...htmlTokens, ...projectTokens(ctx.path) }
        const withPartials = html.replace(/<!-- @partial ([\w-]+) -->/g, (_, name: string) => {
          const file = `src/partials/${name}.html`
          return readFileSync(resolve(root, file), 'utf8').trimEnd()
        })
        return fillTokens(withPartials, ctx.path, tokens)
      },
    },
  }
}

/**
 * `/about` → `/about/` (and `/projects`, `/projects/<slug>`) in dev and preview. Without
 * it the dev server's SPA fallback would answer `/about` with the homepage. Static hosts
 * do the same redirect for directory indexes (see docs/architecture.md).
 */
function trailingSlash(): Plugin {
  const redirect: Connect.NextHandleFunction = (req, res, next) => {
    const [path, query = ''] = (req.url ?? '').split('?')
    const page = path.replace(/^\/|\/$/g, '')
    if (!path.endsWith('/') && pagePaths.has(page)) {
      res.writeHead(301, { Location: `${path}/${query && `?${query}`}` })
      res.end()
      return
    }
    next()
  }
  return {
    name: 'page-trailing-slash',
    configureServer: (server) => void server.middlewares.use(redirect),
    configurePreviewServer: (server) => void server.middlewares.use(redirect),
  }
}

/** Run the shared API handlers behind Vite during local development. */
function localApiRoutes(): Plugin {
  const routes = new Map<string, (request: Request) => Promise<Response>>()
  const middleware: Connect.NextHandleFunction = (incoming, outgoing, next) => {
    let pathname: string
    try {
      pathname = new URL(incoming.url ?? '/', 'http://localhost').pathname
    } catch {
      next()
      return
    }
    const handler = routes.get(pathname)
    if (!handler) {
      next()
      return
    }

    void (async () => {
      const headers = new Headers()
      for (let index = 0; index < incoming.rawHeaders.length; index += 2) {
        headers.append(incoming.rawHeaders[index], incoming.rawHeaders[index + 1])
      }

      const method = incoming.method ?? 'GET'
      const init: RequestInit & { duplex?: 'half' } = { method, headers }
      if (method !== 'GET' && method !== 'HEAD') {
        init.body = Readable.toWeb(incoming) as ReadableStream<Uint8Array>
        init.duplex = 'half'
      }

      const request = new Request(new URL(incoming.url ?? pathname, 'http://localhost'), init)
      const response = await handler(request)
      const body = Buffer.from(await response.arrayBuffer())

      outgoing.statusCode = response.status
      response.headers.forEach((value, name) => outgoing.setHeader(name, value))
      outgoing.end(body)
    })().catch(next)
  }

  return {
    name: 'local-api-routes-dev',
    configureServer: async (server) => {
      const [brochureApiModule, contactApiModule] = await Promise.all([
        server.ssrLoadModule('/api/brochure-request.ts') as Promise<{
          handleBrochureRequest: (request: Request) => Promise<Response>
        }>,
        server.ssrLoadModule('/api/contact-enquiry.ts') as Promise<{
          handleContactEnquiry: (request: Request) => Promise<Response>
        }>,
      ])
      routes.set('/api/brochure-request', brochureApiModule.handleBrochureRequest)
      routes.set('/api/contact-enquiry', contactApiModule.handleContactEnquiry)
      server.middlewares.use(middleware)
    },
  }
}

// https://vite.dev/config/
const serverEnvNames = [
  'RESEND_API_KEY',
  'BROCHURE_FROM_EMAIL',
  'BROCHURE_REPLY_TO',
  'SERENOVA_BROCHURE_URL',
  'BROCHURE_ALLOWED_ORIGINS',
  'CONTACT_FROM_EMAIL',
  'CONTACT_RECIPIENT_EMAIL',
  'CONTACT_ALLOWED_ORIGINS',
] as const

export default defineConfig(({ mode }) => {
  // Vite does not put .env files in process.env. Load only the API's server-side
  // values here; they are never returned as client env or exposed through VITE_.
  const env = loadEnv(mode, root, '')
  for (const name of serverEnvNames) {
    if (process.env[name] === undefined && env[name] !== undefined) process.env[name] = env[name]
  }

  return {
    plugins: [htmlPartials(), trailingSlash(), localApiRoutes(), react(), tailwindcss()],
    build: {
      rollupOptions: { input: pages },
    },
  }
})
