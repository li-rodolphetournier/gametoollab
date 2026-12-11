import { test } from 'node:test'
import assert from 'node:assert/strict'
import { genreTemplate, illustratedTierTemplates } from '../src/tools/tier-template-genres.ts'

test('the 16 original cards are ready to rank in a fresh independent copy', () => {
  const fr = genreTemplate('fr')
  const first = fr.entries()
  const second = fr.entries()
  assert.equal(first.length, 16)
  assert.equal(new Set(first.map((card) => card.label)).size, 16)
  for (const [i, card] of first.entries()) {
    assert.equal(card.rank, 'pending')
    assert.notEqual(card.id, second[i].id)
    assert.equal(card.image, second[i].image)
    assert.match(decodeURIComponent(card.image), /<svg.*<path/)
    assert.doesNotMatch(decodeURIComponent(card.image), /<script|<image|fetch\(/)
  }
  first[0].rank = 'S'
  assert.equal(second[0].rank, 'pending')
  assert.equal(genreTemplate('en-GB').title, 'Video game genres')
  assert.equal(genreTemplate('en').entries()[1].label, 'Adventure')
})

test('two templates offer 24 distinct illustrations and translated captions', () => {
  const templates = illustratedTierTemplates('fr')
  assert.deepEqual(templates.map(({count}) => count), [16,8])
  const entries = templates.flatMap((template) => template.entries())
  assert.equal(new Set(entries.map(({image}) => image)).size, 24)
  assert.equal(illustratedTierTemplates('en')[1].title, 'Ways to play')
  assert.equal(templates[1].entries()[1].label, 'Coop locale')
  assert.equal(illustratedTierTemplates('en')[1].entries()[1].label, 'Local co-op')
})
