import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { indexablePaths, render, SITE_URL } from '../dist-ssr/entry-prerender.js'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(readFileSync(join(dist, '.vite/ssr-manifest.json'), 'utf8'))

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function write(relativePath, content) {
  const output = join(dist, relativePath)
  mkdirSync(dirname(output), { recursive: true })
  writeFileSync(output, content)
}

async function writeRoute(path) {
  const { body, head, modules, quoteOverlays } = await render(path)
  const meta = Object.entries(head.meta).flatMap(([attribute, entries]) =>
    Object.entries(entries).filter(([, content]) => content).map(([key, content]) =>
      `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`,
    ),
  )
  const css = new Set([...modules].flatMap((module) => manifest[module] ?? [])
    .filter((asset) => asset.endsWith('.css') && !template.includes(`href="${asset}"`)))
  const styles = [...css].map((asset) => `<link rel="stylesheet" href="${asset}">`).join('\n    ')
  const tags = [...meta]
  if (head.canonical) tags.push(`<link rel="canonical" href="${escapeHtml(head.canonical)}">`)
  if (head.structuredData) {
    const json = JSON.stringify(head.structuredData).replace(/</g, '\\u003c')
    tags.push(`<script type="application/ld+json" data-seo-jsonld>${json}</script>`)
  }

  const renderedPath = head.canonical ? new URL(head.canonical).pathname : path
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(head.title)}</title>`)
    .replace('<!--seo-head-->', () => tags.join('\n    '))
    .replace('</head>', () => `${styles}</head>`)
    .replace('<div id="app"></div>', () => `<div id="app" data-prerendered-path="${renderedPath}">${body}</div>`)

    .replace('<div id="quote-overlays"></div>', () => `<div id="quote-overlays">${quoteOverlays}</div>`)

  const relativePath = path.slice(1)
  if (relativePath) write(`${relativePath}.html`, html)
  write(join(relativePath, 'index.html'), html)
}

for (const path of [...indexablePaths, '/404', '/socios']) {
  await writeRoute(path)
}

const urls = indexablePaths.map((path) => new URL(path, SITE_URL).href)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')}
</urlset>
`)
write('sitemap.txt', `${urls.join('\n')}\n`)
console.log(`HTML y sitemaps generados para ${urls.length} páginas indexables.`)
