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

it.each([
  'Mito said that Ging left Whale Island',
  'Mito raconte que Ging a quitté l’île de la Baleine',
])('separates the witness in %s', (text) => {
  expect(extract({ ...line, text, speaker: 'Mito' })).toMatchObject({
    actor: 'ging',
    witness: 'Mito',
    action: 'leave',
    site: 14,
    basis: 'reported',
  })
})
it('distinguishes a match archive from a proposed matchup', () => {
  const record = {
    ...line,
    speaker: undefined,
    medium: 'record' as const,
    text: 'Hisoka vs Kastro at Heavens Arena 2 years earlier.',
  }
  expect(extract(record)).toMatchObject({
    actor: 'hisoka',
    site: 44,
    basis: 'archive',
    yearsEarlier: 2,
  })
  expect(extract({ ...record, medium: 'dialogue' })).toBeUndefined()
})
it('does not attach a second person’s location to the first', () => {
  expect(extract({ ...line, text: 'I left home and Ging visited Yorknew.' })).toBeUndefined()
  expect(extract({ ...line, text: 'Mito said Ging returned to Whale Island.' })).toBeUndefined()
})
it('reads an archived location at the beginning of a scene', () => {
  expect(
    extract({
      id: 'record',
      chapter: 351,
      medium: 'record',
      text: "At Heaven's Arena, Chrollo reveals his strategy.",
    }),
  ).toMatchObject({ site: 44, actor: 'chrollo', basis: 'archive' })
})
