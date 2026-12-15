import { expect, it } from 'vitest'
import { editionFor, serial } from './license'

it('accepts only known editions and defaults to 2011', () => {
  expect(editionFor(null)).toBe('2011')
  expect(editionFor('invalid')).toBe('2011')
  expect(editionFor('1999')).toBe('1999')
  expect(editionFor('Manga')).toBe('Manga')
})

it('preserves leading zeroes on the decorative twelve-digit serial', () => {
  expect(serial('00000000-0001-4a56-8123-a123456789ac')).toBe('000000000001')
  expect(serial('12345678-9123-4567-8123-a123456789ac')).toMatch(/^\d{12}$/)
})
