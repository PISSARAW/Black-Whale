import { expect, it } from 'vitest'
import { checkPower, roomEffect, powerEffect } from './inference'
import { evaluateEntries } from './evidence'
import { registryAt } from './registry'
import { fanTheories } from './fans'
import { locks } from './forecasts'

const point = {
  exact: true,
  eventId: 'attack',
  position: {
    locationId: '1014',
    status: 'CONFIRMED' as const,
    method: 'explicit' as const,
    eventIds: ['attack'],
    sourceIds: ['source'],
  },
}
const other = { ...point, position: { ...point.position, locationId: '1013' } }
it('can object to either premise without turning a location into a verdict', () => {
  expect(roomEffect([point, point], 'same')).toBe('support')
  expect(roomEffect([point, point], 'apart')).toBe('objection')
  expect(roomEffect([point, other], 'same')).toBe('objection')
  expect(roomEffect([point, other], 'apart')).toBe('support')
  expect(roomEffect([point, { ...other, exact: false }], 'same')).toBeUndefined()
  expect(roomEffect([point, { ...other, eventId: 'later' }], 'same')).toBeUndefined()
  expect(
    roomEffect(
      [point, { ...other, position: { ...other.position, status: 'LAST_KNOWN' } }],
      'apart',
    ),
  ).toBeUndefined()
})

const probe = { actor: 'a', ability: 'power', expected: 'maintain' as const }
const use = {
  chapter: 400,
  eventTitle: 'Death',
  abilityId: 'power',
  userId: 'a',
  occursOnBlackWhale: true,
  status: 'MAINTAINED',
}
const fact = { eventId: 'scene', title: 'Death', chapter: 400, href: '/events/scene' }
const scope = {
  names: new Map([['a', 'Actor']]),
  abilities: { firstVisibleChapter: () => 399, name: () => 'Power', isVisible: () => true },
  chapter: 400,
  facts: new Map([['scene', fact]]),
  uses: [use],
}

it('distinguishes activation from avoidance, explanation and failure', () => {
  expect(powerEffect('avoid', 'ACTIVATED')).toBe('objection')
  expect(powerEffect('avoid', 'PREVENTED')).toBe('support')
  expect(powerEffect('observe', 'PREVENTED')).toBe('context')
  expect(powerEffect('maintain', 'EXPLAINED')).toBeUndefined()
  expect(checkPower(probe, { ...scope, uses: [{ ...use, status: 'FAILED' }] })).toMatchObject({
    effect: 'objection',
  })
})
it('requires a visible ability, a matching user and exactly one visible source', () => {
  expect(checkPower(probe, scope)).toMatchObject({ effect: 'support', eventId: 'scene' })
  expect(
    checkPower(probe, {
      ...scope,
      abilities: { ...scope.abilities, firstVisibleChapter: () => 401 },
    }),
  ).toBeUndefined()
  expect(checkPower(probe, { ...scope, chapter: 399 })).toBeUndefined()
  expect(checkPower(probe, { ...scope, facts: new Map() })).toBeUndefined()
  expect(
    checkPower(probe, {
      ...scope,
      facts: new Map([...scope.facts, ['other', { ...fact, eventId: 'other' }]]),
    }),
  ).toBeUndefined()
  for (const patch of [
    { userId: 'b' },
    { abilityId: 'other' },
    { occursOnBlackWhale: false },
    { eventTitle: undefined },
    { chapter: 398 },
  ]) {
    expect(checkPower(probe, { ...scope, uses: [{ ...use, ...patch }] })).toBeUndefined()
  }
})
it('caps repeated sightings and abstains on contradictory observations', () => {
  expect(checkPower(probe, { ...scope, uses: [use, use] })).toEqual(checkPower(probe, scope))
  expect(checkPower(probe, { ...scope, uses: [use, { ...use, status: 'FAILED' }] })).toBeUndefined()
})
async function at(chapter: number) {
  return new Map(
    (await evaluateEntries(registryAt(fanTheories, chapter), chapter)).map((r) => [
      r.id,
      r.assessment,
    ]),
  )
}
it('finds only sourced deductions and keeps P9 forecasts unchanged', async () => {
  const before = await at(414)
  expect(before.get('bw-071')?.score).toBe(60)
  const after = await at(415)
  expect(after.get('bw-071')?.score).toBe(70)
  expect(locks.find((x) => x.id === 'bw-071')?.score).toBe(60)
  expect(after.get('bw-047')?.claims[0].evidence.some((e) => e.inference)).toBe(false)
  const current = await at(420)
  const hits = [...current].flatMap(([id, a]) =>
    a.claims.flatMap((c) =>
      c.evidence.filter((e) => e.inference).map((e) => [id, e.inference, e.effect]),
    ),
  )
  expect(hits.sort()).toEqual([
    ['bw-005', 'position', 'support'],
    ['bw-047', 'nen', 'context'],
    ['bw-068', 'nen', 'support'],
    ['bw-071', 'nen', 'support'],
    ['bw-075', 'nen', 'support'],
  ])
  expect(current.get('bw-002')?.score).toBeNull()
  expect(current.get('bw-008')?.score).toBe(40)
})
it('does not apply probes to an unrelated revision or an undeclared actor', async () => {
  const [entry] = registryAt(fanTheories, 420, 'bw-005')
  const changed = structuredClone(entry)
  changed.current.hypotheses[0].actors = ['loberry']
  const rows = await evaluateEntries([changed, { ...entry, previous: [entry.current] }], 420)
  for (const row of rows) expect(row.assessment.score).toBeNull()
})
