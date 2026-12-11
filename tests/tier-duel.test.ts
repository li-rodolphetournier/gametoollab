import assert from 'node:assert/strict'
import { test } from 'node:test'
import { duelPair, duelSignature, readDuelState, startDuel, voteInDuel } from '../src/tools/tier-duel-state.ts'

function finish(ids: string[], preference: string[], resume = false) {
  let state = startDuel(ids)
  for (;;) {
    const pair = duelPair(state)
    if (!pair) return state
    assert.notEqual(pair.left, pair.right)
    const winner = preference.indexOf(pair.left) < preference.indexOf(pair.right) ? pair.left : pair.right
    state = voteInDuel(state, winner)
    assert(state.votes < 120, 'duel must finish with at most 24 cards')
    if (resume) {
      const recovered = readDuelState(JSON.stringify(state), ids)
      assert(recovered)
      state = recovered
    }
  }
}

test('two cards can finish with either choice', () => {
  assert.deepEqual(finish(['a', 'b'], ['a', 'b']).ordered, ['a', 'b'])
  assert.deepEqual(finish(['a', 'b'], ['b', 'a']).ordered, ['b', 'a'])
})

test('an odd set is completely ranked, including cards whose labels can match', () => {
  const ids = ['zelda-copy-1', 'zelda-copy-2', 'mario', 'metroid', 'kirby']
  const preference = ['metroid', 'zelda-copy-2', 'mario', 'kirby', 'zelda-copy-1']
  assert.deepEqual(finish(ids, preference, true).ordered, preference)
  assert.deepEqual(ids, ['zelda-copy-1', 'zelda-copy-2', 'mario', 'metroid', 'kirby'])
})

test('a full 24-card board always terminates with the selected order', () => {
  const ids = Array.from({ length: 24 }, (_, i) => String(i))
  for (let shift = 0; shift < ids.length; shift++) {
    const preference = [...ids.slice(shift), ...ids.slice(0, shift)].reverse()
    const result = finish(ids, preference, true)
    assert.deepEqual(result.ordered, preference)
    assert(result.votes <= 95)
  }
})

test('moving a card on the board does not change the resume key', () => {
  assert.equal(duelSignature(['z', 'a', 'm']), duelSignature(['a', 'z', 'm']))
  assert.notEqual(duelSignature(['z', 'a', 'm']), duelSignature(['a', 'z', 'k']))
})

test('incorrect choices and unsuitable saved state are ignored', () => {
  const state = startDuel(['a', 'b', 'c'])
  assert.equal(voteInDuel(state, 'c'), state)
  assert.equal(readDuelState('{', ['a', 'b', 'c']), undefined)
  assert.equal(readDuelState(JSON.stringify(state), ['a', 'b', 'd']), undefined)
  assert.equal(readDuelState(JSON.stringify({ ...state, pending: ['b', 'b'] }), ['a', 'b', 'c']), undefined)
  assert.equal(readDuelState(JSON.stringify({ ...state, high: 100 }), ['a', 'b', 'c']), undefined)
})
