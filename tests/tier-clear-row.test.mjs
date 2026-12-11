import { test } from 'node:test'
import assert from 'node:assert/strict'
import { removeRowEntries } from '../src/tools/tier-board.ts'

test('clearing one row retains every card, its identity, order and image', () => {
  const first = { id: 'one', label: 'One', rank: 'S', image: 'data:image/png;base64,abc' }
  const other = { id: 'two', label: 'Two', rank: 'D' }
  const waiting = { id: 'three', label: 'Three', rank: 'pending' }
  const last = { id: 'four', label: 'Four', rank: 'S' }
  assert.deepEqual(removeRowEntries([first, other, waiting, last], 'S'), [
    { ...first, rank: 'pending' }, other, waiting, { ...last, rank: 'pending' },
  ])
  assert.equal(first.rank, 'S')
})
test('accepts custom rank ids and preserves all other ranks', () => {
  assert.deepEqual(removeRowEntries([{ rank: 'custom-1' }, { rank: 'custom-2' }], 'custom-2'), [
    { rank: 'custom-1' }, { rank: 'pending' },
  ])
})
