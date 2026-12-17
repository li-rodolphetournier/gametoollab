import test from 'node:test'
import assert from 'node:assert/strict'
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server.js'
import nextConfig from '../next.config.mjs'
import { findGuide, frenchToolHref, guideForTool, guideHref, practicalGuides } from '../src/tools/practical-guides.ts'
import { frenchToolSearchCopy } from '../src/tools/tool-search-copy.ts'

test('all guides have distinct French canonical paths and one reciprocal tool', () => {
  assert.equal(practicalGuides.length, 3)
  assert.equal(new Set(practicalGuides.map(({ slug }) => guideHref(slug))).size, 3)
  for (const guide of practicalGuides) {
    assert.equal(findGuide(guide.slug), guide)
    assert.equal(guideForTool(guide.toolSlug), guide)
    assert.match(frenchToolHref(guide.toolSlug), /^\/outils\/[a-z\-]+$/)
    assert.ok(Object.hasOwn(frenchToolSearchCopy, guide.toolSlug))
    assert.ok(guide.sources.length >= 2 && guide.sources.every(({ href }) => href.startsWith('https://')))
  }
  assert.equal(findGuide('inconnu'), undefined)
})

test('www permanently redirects to the canonical host with path and query preserved', async () => {
  for (const path of ['/', '/outils/calculateur-stockage-jeux?ref=guide', '/en/tools/clan-name-generator', '/sitemap.xml']) {
    const response = await unstable_getResponseFromNextConfig({
      url: 'https://www.gamertoollab.com' + path,
      headers: { host: 'www.gamertoollab.com' },
      nextConfig,
    })
    assert.equal(response.status, 308)
    assert.equal(response.headers.get('location'), 'https://gamertoollab.com' + path)
  }
  for (const host of ['gamertoollab.com', 'www-gamertoollab.com', 'preview.example.com']) {
    const response = await unstable_getResponseFromNextConfig({
      url: 'https://' + host + '/outils',
      headers: { host },
      nextConfig,
    })
    assert.notEqual(response.status, 308)
  }
})
