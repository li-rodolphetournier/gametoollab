import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultRows, isTierImage, maxImageBytes, moveRow, placeEntry, removeRowEntries, rowTextColor, textCardLabels } from '../src/tools/tier-board.ts'

const cards = [
  { id: 'one', label: 'One', rank: 'S', image: 'data:image/png;base64,abc' },
  { id: 'two', label: 'Two', rank: 'B' },
  { id: 'three', label: 'Three', rank: 'S' },
  { id: 'four', label: 'Four', rank: 'pending' },
]
const idsFor = (entries, rank) => entries.filter((entry) => entry.rank === rank).map((entry) => entry.id)

test('legacy saved ranks retain their labels and immutable order', () => {
  assert.deepEqual(defaultRows.map((row) => row.id), ['S', 'A', 'B', 'C', 'D'])
  assert.deepEqual(defaultRows.map((row) => row.label), ['S', 'A', 'B', 'C', 'D'])
  assert.deepEqual(moveRow(defaultRows, 'S', 1).map((row) => row.id), ['A', 'S', 'B', 'C', 'D'])
  assert.equal(defaultRows[0].id, 'S')
  assert.equal(moveRow(defaultRows, 'S', -1), defaultRows)
})

test('card reorder supports the same rank and precise placement across ranks', () => {
  assert.deepEqual(idsFor(placeEntry(cards, 'one', 'S', 'three', true), 'S'), ['three', 'one'])
  const moved = placeEntry(cards, 'two', 'S', 'three')
  assert.deepEqual(idsFor(moved, 'S'), ['one', 'two', 'three'])
  assert.deepEqual(idsFor(moved, 'B'), [])
  assert.equal(placeEntry(cards, 'one', 'S', 'one'), cards)
  assert.equal(cards[1].rank, 'B')
})

test('removing a row preserves every card and its image', () => {
  const available = removeRowEntries(cards, 'S')
  assert.deepEqual(idsFor(available, 'pending'), ['one', 'three', 'four'])
  assert.equal(available[0].image, cards[0].image)
  assert.equal(available.length, cards.length)
})

test('bulk inputs skip blank lines and reject disallowed or oversized images', () => {
  assert.deepEqual(textCardLabels(' PC\r\n\n Nintendo  \n  '), ['PC', 'Nintendo'])
  assert.equal(isTierImage({ type: 'image/png', size: maxImageBytes }), true)
  assert.equal(isTierImage({ type: 'image/jpeg', size: maxImageBytes + 1 }), false)
  assert.equal(isTierImage({ type: 'image/svg+xml', size: 12 }), false)
  assert.equal(isTierImage({ type: 'image/webp', size: 0 }), false)
})

test('rank text uses black or white against light and dark colors', () => {
  assert.equal(rowTextColor('#ffffff'), '#000000')
  assert.equal(rowTextColor('#000000'), '#ffffff')
})
