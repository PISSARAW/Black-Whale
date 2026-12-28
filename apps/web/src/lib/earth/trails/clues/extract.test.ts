import { it, expect } from 'vitest'
import { extract, review } from './extract'
const line = {
  id: 'a',
  chapter: 44,
  speaker: 'Kirua',
  text: 'I was at Heavens Arena from age 6 to 8.',
}
it.each([line.text, 'J’étais à la Tour Céleste de 6 à 8 ans.'])(
  'reads a personal account in both languages %s',
  (text) => {
    expect(extract({ ...line, text })).toMatchObject({
      site: 44,
      actor: 'killua',
      age: [6, 8],
      action: 'presence',
      basis: 'personal',
    })
  },
)
it.each([
  'I never visited Yorknew',
  'I visited Yorknew?',
  'I will visit Yorknew',
  'I visited Yorknew and Meteor City',
  'I left an unknown city',
  'Je ne suis jamais allé à York Shin',
  'I visited Yorknew in a dream',
])('withholds %s', (text) => {
  expect(extract({ ...line, text })).toBeUndefined()
})
it('filters by disclosure before checking duplicates', () => {
  const lines = [line, { ...line, chapter: 65 }]
  expect(review(lines, 44).candidates).toHaveLength(1)
  expect(review(lines, 65).candidates).toHaveLength(0)
  expect(review(lines, NaN)).toEqual({ candidates: [], pending: [] })
})
