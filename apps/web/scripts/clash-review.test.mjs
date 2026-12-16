import { test } from 'vitest'
import assert from 'node:assert/strict'
import { reviewFlags, validReview } from './clash-review.mjs'
function fixture() {
  return {
    hits: 2,
    reactions: 2,
    overlap: 0,
    review: {
      frames: [{ side: 'player', frame: 9, slide: null, travel: 0, turn: 0, extent: 1 }],
      contacts: [
        { frame: 9, gap: 0 },
        { frame: 24, gap: 0.01 },
      ],
    },
  }
}
test('rejects missing surfaces, intersections, invalid poses and clipped bodies', () => {
  assert.ok(validReview(fixture()))
  for (const change of [{ extent: 1.01 }, { turn: NaN }, { travel: Infinity }]) {
    const row = fixture()
    Object.assign(row.review.frames[0], change)
    assert.equal(validReview(row), false)
  }
  assert.equal(validReview({ ...fixture(), overlap: 0.1 }), false)
  const row = fixture()
  row.review.contacts[1].gap = null
  assert.equal(validReview(row), false)
})
test('locates drift, discontinuities and long reach separately from hard failures', () => {
  const row = fixture()
  assert.deepEqual(reviewFlags(row.review), [])
  Object.assign(row.review.frames[0], { slide: 0.05, travel: 0.4, turn: 1 })
  row.review.contacts[1].gap = 0.25
  assert.deepEqual(
    reviewFlags(row.review).map((f) => f.frame),
    [9, 9, 9, 24],
  )
  assert.ok(validReview(row))
})
