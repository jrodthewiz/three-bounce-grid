import test from 'node:test'
import assert from 'node:assert/strict'
import { bake, volume } from './index.js'
const red = { center: [0, 2, 0], width: 3, height: 3, rgb: [1, 0, 0] }
test('front receives reflected red, back is dark, and distance attenuates', () => {
  const job = { panels: [red], size: 8 },
    result = bake(job),
    data = result.data
  const k = 4 * (8 * 4 + 64 * 4)
  assert.deepEqual(bake(job), result)
  assert.equal(data[k + 12], 0)
  assert.ok(data[k + 16] > data[k + 28] && data[k + 28] > 0)
  assert.equal(data[k + 17], 0)
  const field = volume(result)
  assert.equal(field.texture.image.depth, 8)
  field.texture.dispose()
})
test('empty field is clear sky', () => {
  assert.deepEqual(
    [...bake({ panels: [], size: 2 }).data.slice(0, 4)],
    [0, 0, 0, 255],
  )
  assert.throws(() => bake({ panels: [], size: 0 }), RangeError)
})
