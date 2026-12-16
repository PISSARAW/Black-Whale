import { expect, it } from 'vitest'
import { acquisition, visitGap } from './visits'

it('classifies hosts without exposing referral paths or accepting lookalikes', () => {
  const source = (ref: string) => acquisition(ref, 'https://exploreblackwhale.com')
  expect(source('https://www.reddit.com/r/hunter?private')).toBe('community')
  expect(source('https://gemini.google.com/app')).toBe('ai')
  expect(source('https://notgoogle.com')).toBe('other')
  expect(source('')).toBe('unknown')
  expect(source('https://exploreblackwhale.com/fr')).toBe('internal')
})

it('separates reloads from days with a returning browser', () => {
  expect([null, 'bad', '41', '40', '39', '38', '33', '32', '10', '9'].map(
    (day) => visitGap(day, 40),
  )).toEqual(['first', 'first', 'first', 'same_day', '1d', '2-7d', '2-7d', '8-30d', '8-30d', '31d+'])
})
