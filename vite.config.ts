import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Connect, type Plugin } from 'vite'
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

// https://vite.dev/config/
export default defineConfig({
  plugins: [htmlPartials(), trailingSlash(), react(), tailwindcss()],
  build: {
    rollupOptions: { input: pages },
  },
})
