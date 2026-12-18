import { expect, it } from 'vitest'
import { spellingDistance } from './spelling'

it.each([
  ['kurapika', 'kurapika', 0],
  ['kurpaia', 'kurapika', 2],
  ['ts eridncih', 'tserriednich', 4],
  ['crat du navrie', 'carte du navire', 3],
  // The intervening space prevents a single adjacent swap of r and a.
  ['cr ate du navrie', 'carte du navire', 4],
  ['bunge gmu', 'bungee gum', 2],
  ['chmabr 1014', 'chambre 1014', 2],
  ['chmabr 1014', 'chambre 1013', Infinity],
  ['negociaton 3', 'negociation 2', Infinity],
  ['xx', 'xi', Infinity],
  ['gel', 'gle', 1],
  ['nothing', 'hisoka', Infinity],
])('scores %s against %s', (query, title, score) => {
  expect(spellingDistance(query, title)).toBe(score)
  if (Number.isFinite(score) && score > 0)
    expect(spellingDistance(query, title, score - 1)).toBe(Infinity)
})
