import { describe, it, expect } from 'vitest'
import { parseQuestion } from './question'

describe('world questions', () => {
  it.each([
    ['Kurapika et Oito ont-ils pu se croiser ?', 'encounter'],
    ['Could Hisoka have met Chrollo?', 'encounter'],
    ['Copresence Kurapika Oito', 'encounter'],
    ['Co-presence of Kurapika and Oito', 'encounter'],
    ['Alibi de Kurapika dans la chambre 1014', 'alibi'],
    ['Does Kurapika have an alibi for room 1014?', 'alibi'],
    ['Trajectoire de Kurapika', 'trajectory'],
    ['Show me the route of Kurapika', 'trajectory'],
    ['Théorie : Kurapika a rencontré Oito', 'theory'],
    ['Theory: Kurapika was in room 1014', 'theory'],
    ['Position reconstruite de Kurapika', 'position'],
    ['Where was Hisoka likely hiding?', 'position'],
  ])('recognizes %s', (text, kind) => {
    expect(parseQuestion(text)).toMatchObject({ kind: 'world', world: { kind } })
  })

  it('distinguishes room codes from chapters even when followed by au chapitre', () => {
    expect(
      parseQuestion('Accès entre les chambres 1009 et 1014 au chapitre 380 ?', 375),
    ).toMatchObject({
      kind: 'world',
      requested: 380,
      since: 380,
      cap: 375,
      world: {
        kind: 'access',
        text: 'acces entre les chambres 1009 et 1014',
        rooms: ['1009', '1014'],
      },
    })
    expect(parseQuestion('Alibi de Hanzo en chambre 1013 au chapitre 375')).toMatchObject({
      since: 375,
      requested: 375,
      world: { kind: 'alibi', rooms: ['1013'] },
    })
  })

  it.each([
    'From room 302 to room 1014',
    'Access between rooms 302 and 1014',
    'Accès de la chambre 302 à la chambre 1014',
  ])('keeps both ranges for %s', (text) => {
    expect(parseQuestion(text + ' ch. 370–390')).toMatchObject({
      since: 370,
      cap: 390,
      world: { kind: 'access', rooms: ['302', '1014'] },
    })
  })

  it('leaves room-only questions uncapped and accepts chapter ranges without a prefix', () => {
    expect(parseQuestion('Access between rooms 1009 and 1014').requested).toBeUndefined()
    expect(parseQuestion('Trajectoire de Melody entre 370 et 380')).toMatchObject({
      since: 370,
      cap: 380,
      world: { text: 'trajectoire de melody' },
    })
  })

  it.each([
    ['Where was Kurapika in chapter 360?', 'position'],
    ['Où était Kurapika au chapitre 360 ?', 'position'],
    ['Que sait Kurapika ?', 'knowledge'],
    ['Who is Oito?', 'person'],
    ['chapitres 382-383', 'event'],
    ['Quels sont les pouvoirs de Kurapika ?', 'power'],
  ])('preserves %s', (text, kind) => {
    expect(parseQuestion(text).kind).toBe(kind)
    expect(parseQuestion(text).world).toBeUndefined()
  })
})
