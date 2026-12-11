import assert from 'node:assert/strict'
import { test } from 'node:test'
import { maxTierTransferBytes, parseTierTransfer, serializeTierTransfer } from '../src/tools/tier-list-portable.ts'

const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLttAAAAABJRU5ErkJggg=='
const sample = { id: 'existing-id', label: 'Mario', rank: 'S', image }
const encode = (entries, title = 'Classement', version = 1) => JSON.stringify({
  format: 'gamertoollab-tier-list', version, board: { title, entries },
})

test('round trip preserves title, order, ranks, pending entries and image, but not saved-list or card IDs', () => {
  const { text, omittedImages } = serializeTierTransfer(' Test ', [sample, { id: 'another-id', label: 'Zelda', rank: 'pending' }])
  assert.equal(omittedImages, 0)
  assert.ok(!text.includes('existing-id') && !text.includes('another-id'))
  assert.deepEqual(parseTierTransfer(text), {
    title: 'Test',
    entries: [{ label: 'Mario', rank: 'S', image }, { label: 'Zelda', rank: 'pending' }],
  })
})

test('remote URLs, JavaScript, SVG, mismatched MIME and malformed data are rejected during import', () => {
  for (const unsafe of ['https://example.com/image.png', '/local.svg', 'javascript:alert(1)', 'data:image/svg+xml;base64,PHN2Zy8+', image.replace('image/png', 'image/jpeg'), 'data:image/png;base64,/////???']) {
    assert.throws(() => parseTierTransfer(encode([{ label: 'Mario', rank: 'S', image: unsafe }])), /Unsafe image/)
  }
})

test('unsupported images are explicitly counted and omitted on export without losing the entries', () => {
  const transfer = serializeTierTransfer('Rankings', [{ ...sample, image: 'data:image/svg+xml,%3Csvg%2F%3E' }])
  assert.equal(transfer.omittedImages, 1)
  assert.deepEqual(parseTierTransfer(transfer.text).entries, [{ label: 'Mario', rank: 'S' }])
})

test('malformed schemas, bounds and versions are rejected', () => {
  for (const invalid of ['null', '{}', encode([], 'x', 2), encode([], '   '), encode([], 'x'.repeat(81)), encode(Array.from({ length: 25 }, () => sample)), encode([{ label: 'Mario', rank: 'E' }]), encode([{ label: 4, rank: 'A' }]), encode([{ label: 'x'.repeat(41), rank: 'A' }]), ' '.repeat(maxTierTransferBytes + 1)]) {
    assert.throws(() => parseTierTransfer(invalid))
  }
})

test('incoming id and metadata are not copied', () => {
  const dirty = [{ ...sample, metadata: { url: 'https://example.com/' } }]
  const parsed = parseTierTransfer(encode(dirty))
  assert.deepEqual(Object.keys(parsed.entries[0]).sort(), ['image', 'label', 'rank'])
})
