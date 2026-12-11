import { test } from 'node:test'
import assert from 'node:assert/strict'
import { genreTemplate } from '../src/tools/tier-template-genres.ts'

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
