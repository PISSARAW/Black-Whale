import { it, expect } from 'vitest'
import {
  newLayer,
  maxPins,
  decode,
  encode,
  library,
  segments,
  swap,
  decks,
  deckName,
  type Pin,
  type Plan,
} from './atlas'
const pin: Pin = {
  x: 401,
  y: 135,
  color: 0,
  icon: 'number',
  label: 'Entrée',
  note: '第1階 鯨',
  deck: 'tier-1',
}
const plan: Plan = { name: 'L’enquête', chapter: 410, layers: [{ ...newLayer(), pins: [pin] }] }
it('round trips every deck with Unicode notes and a URL-safe fragment', () => {
  const full = {
    ...plan,
    layers: [{ ...newLayer(), pins: decks.map((deck) => ({ ...pin, deck })) }],
  }
  expect(decode(encode(full))).toEqual(full)
  expect(new Set(decks.map(deckName)).size).toBe(11)
})
it('keeps routes separate across deck changes', () => {
  const other: Pin = { ...pin, deck: 'tier-2' }
  const pins = [pin, other, pin]
  expect(segments(pins, 'tier-1')).toEqual([])
  expect(segments(swap(pins, 1, 1), 'tier-1')).toHaveLength(1)
  expect(pins[1]).toBe(other)
})
it('rejects unknown, damaged and overlong fragments', () => {
  for (const bad of ['#map1=xxx', '#map1=', 'javascript:alert(1)', '#map1=' + 'a'.repeat(100001)])
    expect(decode(bad)).toBeNull()
})
it('rejects invalid coordinates, arbitrary asset keys and excessive notes', () => {
  for (const bad of [
    { x: -1 },
    { x: 1001 },
    { y: 601 },
    { color: -1 },
    { deck: '__proto__' },
    { note: 'z'.repeat(241) },
  ]) {
    expect(() =>
      library(
        JSON.stringify([{ ...plan, layers: [{ ...newLayer(), pins: [{ ...pin, ...bad }] }] }]),
      ),
    ).toThrow()
  }
})
it('bounds library and pin count and validates chapter', () => {
  expect(() => library(JSON.stringify(Array(31).fill(plan)))).toThrow()
  expect(() =>
    encode({ ...plan, layers: [{ ...newLayer(), pins: Array(maxPins + 1).fill(pin) }] }),
  ).toThrow()
  expect(() => encode({ ...plan, chapter: NaN })).toThrow()
  expect(library(null)).toEqual([])
})
