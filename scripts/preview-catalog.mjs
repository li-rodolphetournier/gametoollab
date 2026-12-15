import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as icons from 'lucide-react'
import ts from 'typescript'

async function loadData(path) {
  const source = await readFile(path, 'utf8')
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))
}

const { toolCatalog } = await loadData('src/tools/catalog.ts')
const { toolSections } = await loadData('src/tools/navigation.ts')
const iconSource = await readFile('src/app/(public)/CatalogIcon.tsx', 'utf8')
function iconMap(name) {
  const body = iconSource.split('const ' + name + ':')[1]?.split('}')[0] ?? ''
  return Object.fromEntries([...body.matchAll(/['"]?([\w-]+)['"]?\s*:\s*(\w+)/g)].map(([, key, value]) => [key, value]))
}
const sections = iconMap('sectionIcons')
const tools = iconMap('toolIcons')
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
function icon(name) {
  return renderToStaticMarkup(createElement(icons[name] ?? icons.CircleHelp, { size: 21, strokeWidth: 1.8, 'aria-hidden': true }))
}

const css = await readFile('src/app/(public)/catalog-design.css', 'utf8')
const html = `<!doctype html>
<html lang="fr" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GamerToolLab — Aperçu du catalogue</title><style>
:root{color-scheme:dark;--bg:#071221;--surface:#101f34;--line:#2d4765;--text:#f4faff;--muted:#becfe4}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,sans-serif}
.shell{width:min(1120px,calc(100% - 2.5rem));margin:auto}a{color:inherit}h1,h2,p{margin:0}
.listing-hero{padding:2rem 0;border-bottom:1px solid var(--line)}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.1}
.catalog-section{margin:2rem 0}.catalog-section h2{display:flex;align-items:center;gap:.7rem;margin-bottom:1rem}
.section-mark{display:grid;place-items:center}.tool-grid{display:grid}
${css}
</style></head><body><main class="shell home-design">
<header class="listing-hero"><p>GamerToolLab</p><h1>Aperçu du catalogue</h1></header>
<nav class="catalog-preview-nav" aria-label="Catégories">
${toolSections.map(({ id, title }) => `<a href="#${id}">${icon(sections[id])}${escape(title)}</a>`).join('')}
</nav>
${toolSections.map(({ id, title }) => {
  const entries = toolCatalog.filter((tool) => tool.category === title)
  if (!entries.length) return ''
  return `<section class="catalog-section" id="${id}"><h2><span class="section-mark">${icon(sections[id])}</span>${escape(title)}</h2>
  <div class="tool-grid">${entries.map((tool) => `<article class="catalog-card"><span class="catalog-icon">${icon(tools[tool.slug])}</span>
  <span class="catalog-card-content"><strong>${escape(tool.title)}</strong><span class="catalog-card-description">${escape(tool.description)}</span></span>
  <span class="catalog-card-footer"><span>Ouvrir</span>${icon('ArrowRight')}</span></article>`).join('')}</div></section>`
}).join('')}
</main></body></html>`
await writeFile('apercu-catalogue.html', html, 'utf8')
