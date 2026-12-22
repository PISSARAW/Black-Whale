import { expect, it } from 'vitest'
import { theories } from '../catalog'
import { replay } from '../history'
import { reviewData } from '../reviewScenes'
import { compareWorld, evaluateWorld } from './audit'
import { extract, integrate } from './extract'
import { measure } from './evaluate'
import { reassessment } from './reassessment'
import statements from './statements.json'

function read(...keyEvents: string[]) {
  return extract({ events: [], chapters: [{ number: 421, keyEvents }] }, 421)
}
const testLabel = { fr: 'Contrôle', en: 'Check' }
const variants: [string, Record<string, unknown>][] = [
  ['The biological father of Woble is Beyond Netero.', { wobleFather: 'Beyond' }],
  ['La mère biologique de Feitan est Kikyo Zoldyck.', { feitanMother: 'Kikyo' }],
  ['Woble est la fille biologique de Beyond Netero.', { wobleFather: 'Beyond' }],
  ["Tserriednich is Beyond's biological son.", { tserriednichFather: 'Beyond' }],
  ['A DNA test identifies Beyond as the father of Tserriednich.', { tserriednichFather: 'Beyond' }],
  ['Tserriednich was fathered by Beyond.', { tserriednichFather: 'Beyond' }],
  ['An offer of assistance was declined by Kuroro.', { chrolloHelpResponse: 'refused' }],
  ['An offer of assistance was accepted by Kuroro.', { chrolloHelpResponse: 'accepted' }],
  ['The former Hei-Ly boss was killed by Morena.', { predecessorKiller: 'Morena' }],
  ['The Hei-Ly was infiltrated by Sheila.', { heiLyInfiltrator: 'Sheila' }],
  ['The casino trap was set by Hisoka.', { trapCreator: 'Hisoka' }],
  ['Prince Woble is registered as the 14th prince.', { registeredFourteenth: 'Woble' }],
  ['The winner of the battle for succession is Prince Benjamin.', { officialWinner: 'Benjamin' }],
  ['Tserriednich foresees ten seconds ahead.', { visionSeconds: 10 }],
  ['Tserriednich voit les dix secondes suivantes.', { visionSeconds: 10 }],
  ['The yacht separates at 10 minutes after departure.', { separationSec: 600 }],
  ['Tserriednich maintains Zetsu without interruption between visions.', { zetsuContinuous: true }],
  ['The fourth prince Tserriednich finds Hisoka in the VIP casino.', { casinoOpponent: 'Hisoka' }],
  ['Oito confirme que le bébé de la chambre 1014 est son neveu.', { childIn1014: 'OitoNephew' }],
  ['Chrollo Lucilfer refused an offer of assistance.', { chrolloHelpResponse: 'refused' }],
  ['Marayam has won the succession war.', { officialWinner: 'Marayam' }],
]
it.each(variants)('recognizes a nonliteral relation in %s', (text, expected) => {
  expect(Object.hasOwn(statements, text.toLowerCase().slice(0, -1))).toBe(false)
  expect(read(text)[0].facts[0]).toMatchObject({ statement: text, values: expected })
})
it.each([
  'The biological father of Woble is not Beyond Netero.',
  'Woble is the biological father of Beyond.',
  'Hisoka was set by the casino trap.',
  'Sheila was infiltrated by the Hei-Ly.',
  'Marayam would have won the succession war.',
  'The supposed winner of the battle for succession is Marayam.',
  'The biological father of Woble is Beyond. This was a hoax.',
  'The legal father of Tserriednich is Nasubi.',
  'Le père biologique de Woble serait Beyond.',
  'Selon un garde, la mère biologique de Feitan est Kikyo.',
  'The yacht moves independently before an unknown event.',
  'The yacht separates around ten minutes after departure.',
  'Marayam has not won the succession war.',
  'Rumour: the former Hei-Ly boss was killed by Morena.',
  'The casino trap was set by Hisoka or Chrollo.',
  'Tserriednich sees up to twelve seconds into the future.',
  'The yacht separates. The yacht moves independently.',
])('rejects uncertain or reversed claims in %s', (text) => {
  expect(read(text)[0].facts).toHaveLength(0)
})
function yacht(...texts: string[]) {
  const idx = integrate(new Map(), read(...texts))
  idx.set('departureHour', [{ chapter: 359, eventId: 'departure', value: 0 }])
  return measure('bw-043-1-claim-yacht', idx, testLabel)
}
const separation = 'After the yacht breaks away, the yacht moves independently.'
const reverse = 'The yacht moves independently before the yacht separates.'
it('normalizes temporal clauses while preserving direction, ties and absence of absolute times', () => {
  const result = yacht(
    separation,
    'Le yacht se détache avant que le yacht avance de façon autonome.',
  )
  expect(result.status).toBe('compatible')
  expect(result.measurement?.missing).toEqual([])
  expect(result.measurement?.values).not.toHaveProperty('separationSec')
  expect(yacht(reverse).status).toBe('excluded')
  expect(
    yacht('The yacht moves independently at the same instant as the yacht separates.').status,
  ).toBe('excluded')
  expect(yacht(separation, reverse).status).toBe('unknown')
  expect(
    yacht(
      separation,
      'The yacht separates 10 minutes after departure.',
      'The detached yacht moves under its own power 550 seconds after departure.',
    ).status,
  ).toBe('unknown')
})
it('uses dated corroboration without treating a mistaken death as a succession advantage', async () => {
  const data = await reviewData()
  const assess = (chapter: number) =>
    measure('bw-091-1-claim-advantage', integrate(new Map(), extract(data, chapter)), testLabel)
  expect(assess(417).measurement?.values).not.toHaveProperty('mistakenDeath')
  expect(assess(418)).toMatchObject({
    status: 'unknown',
    measurement: {
      values: { mistakenDeath: true },
      missing: ['stillEligible', 'successionGainFromMistake'],
    },
  })
})
it('replays the exact P22 cohort and keeps case context separate from decisive observations', async () => {
  const rows = await evaluateWorld(theories, await replay(theories, [420]), 420)
  const audit = compareWorld(rows, [])
  const result = reassessment(
    { chapter: 420, checks: [...audit.values()] },
    extract(await reviewData(), 420),
  )!
  expect(result.total).toBe(292)
  expect(result.stillUnknown).toBe(292)
  expect(result.enriched).toBe(13)
  expect(new Set(result.rows.map((r) => r.id)).size).toBe(292)
  const exit = result.rows.find((r) => r.id === 'bw-132-1-claim-exit')!
  expect(exit.context.some((c) => c.key === 'fieldExitResetsIllusion')).toBe(true)
  expect(exit.measurement?.missing).toContain('zetsuAtExit')
}, 15000)
