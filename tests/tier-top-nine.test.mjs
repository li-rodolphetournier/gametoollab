import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialTopNine, makeTopNinePng, placeInTopNine, topNineFilename, visibleTopNine } from '../src/tools/tier-top-nine.ts'

const card = (id, rank = 'pending', image) => ({ id, label: id, rank, image })

test('rank priority is S to D, retaining original intra-tier order and limiting to 9', () => {
  const others = Array.from({ length: 10 }, (_, n) => card(`d${n}`, 'D'))
  assert.deepEqual(initialTopNine([card('b', 'B'), card('not-ranked'), card('s1', 'S'), card('s2', 'S'), ...others]),
    ['s1', 's2', 'b', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5'])
  assert.deepEqual(initialTopNine([]), Array(9).fill(null))
})

test('selecting an existing card swaps slots, selecting a new one does not mutate input', () => {
  const original = Object.freeze(['one', 'two', null])
  assert.deepEqual(placeInTopNine(original, 1, 'one'), ['two', 'one', null])
  assert.deepEqual(placeInTopNine(original, 2, 'one'), [null, 'two', 'one'])
  assert.deepEqual(placeInTopNine(original, 1, 'three'), ['one', 'three', null])
  assert.deepEqual(placeInTopNine(original, 1, null), ['one', null, null])
  assert.deepEqual(placeInTopNine(original, -1, 'four'), original)
  assert.deepEqual(placeInTopNine(original, 1.5, 'four'), original)
})

test('cards removed from the board leave empty slots but images and ranks are untouched', () => {
  const first = Object.freeze(card('one', 'S', 'data:image/png;base64,abc'))
  const entries = Object.freeze([first, Object.freeze(card('two', 'D'))])
  const result = visibleTopNine(['one', 'gone', 'two'], entries)
  assert.deepEqual(result, ['one', null, 'two', null, null, null, null, null, null])
  assert.equal(first.rank, 'S')
  assert.equal(first.image, 'data:image/png;base64,abc')
})

test('exports all 9 positions to PNG, using labels even when an image fails to decode', async () => {
  const drawings = []
  const ctx = {
    fillRect: (...args) => drawings.push(['rect', ...args]),
    fillText: (...args) => drawings.push(['text', ...args]),
    measureText: (s) => ({ width: s.length * 12 }),
    drawImage: (...args) => drawings.push(['image', ...args]),
  }
  const canvas = {
    getContext: () => ctx,
    toBlob: (callback, type) => { assert.equal(type, 'image/png'); callback(new Blob(['PNG-test'], { type })) },
  }
  const oldDocument = globalThis.document
  const oldImage = globalThis.Image
  globalThis.document = { createElement: (tag) => { assert.equal(tag, 'canvas'); return canvas } }
  globalThis.Image = class {
    naturalWidth = 100
    naturalHeight = 75
    async decode() { if (this.src === 'broken') throw Error('Bad image') }
  }
  try {
    const png = await makeTopNinePng([card('Image OK', 'S', 'ok'), card('Image HS', 'D', 'broken')], 'Titre du Top 9', 'Vide')
    assert.equal(png.type, 'image/png')
    assert.deepEqual([canvas.width, canvas.height], [1080, 1160])
    assert.equal(drawings.filter((draw) => draw[0] === 'rect' && draw[3] === 324 && draw[4] === 324).length, 9)
    assert.equal(drawings.filter((draw) => draw[0] === 'image').length, 1)
    assert.deepEqual(drawings.filter((draw) => draw[0] === 'text' && /^\d$/.test(draw[1])).map((draw) => draw[1]),
      Array.from({ length: 9 }, (_, i) => String(i + 1)))
    assert.equal(drawings.filter((draw) => draw[0] === 'text' && draw[1] === 'Vide').length, 7)
    assert(drawings.some((draw) => draw[1] === 'Image HS'))
  } finally {
    if (oldDocument) globalThis.document = oldDocument; else delete globalThis.document
    if (oldImage) globalThis.Image = oldImage; else delete globalThis.Image
  }
})

test('PNG filename follows the editable title, with an empty-title fallback', () => {
  assert.equal(topNineFilename('Mes jeux préférés !'), 'mes-jeux-preferes-top-9.png')
  assert.equal(topNineFilename(' / '), 'top-9.png')
})
