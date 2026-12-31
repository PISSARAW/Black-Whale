import { describe, expect, it } from 'vitest'
import {
  assessClaim,
  assessTheory,
  type Effect,
  type Evidence,
} from '@black-whale/archive/theories/plausibility'
import { evaluateEntry, proximityEffect } from './evidence'
import { registryAt } from './registry'
import { theories } from './catalog'

function fact(effect: Effect, eventId = 'a'): Evidence {
  return {
    eventId,
    effect,
    chapter: 369,
    href: '/events/' + eventId,
    reason: { en: 'test', fr: 'test' },
  }
}

describe('plausibility', () => {
  it('reserves an empty score for insufficient evidence', () => {
    expect(assessClaim([]).score).toBeNull()
    expect(assessClaim([fact('context')]).score).toBeNull()
    expect(assessTheory([]).score).toBeNull()
  })
  it('does not count the same scene twice within or across hypotheses', () => {
    const positive = assessClaim([fact('support'), fact('support')])
    expect(positive.score).toBe(60)
    expect(assessTheory([positive, positive]).score).toBe(60)
    expect(assessTheory([positive, assessClaim([fact('objection')])]).score).toBe(50)
  })
  it('never promotes circumstantial evidence to certainty', () => {
    const facts = Array.from({ length: 10 }, (_, i) => fact('support', String(i)))
    expect(assessClaim(facts).score).toBe(90)
    expect(assessClaim(facts.map((f) => ({ ...f, effect: 'objection' }))).score).toBe(10)
  })
  it('resolves direct contradictions without averaging them away', () => {
    const yes = assessClaim([fact('confirm')])
    const no = assessClaim([fact('refute'), fact('support', 'b')])
    expect(assessTheory([yes, no])).toMatchObject({ verdict: 'refuted', score: 0 })
    expect(assessTheory([yes, yes])).toMatchObject({ verdict: 'confirmed', score: 100 })
    expect(assessTheory([yes, assessClaim([])])).toMatchObject({
      verdict: 'open',
      covered: 1,
      total: 2,
    })
    const conflict = assessClaim([fact('confirm'), fact('refute', 'c')])
    expect(assessTheory([conflict])).toMatchObject({ verdict: 'conflict', score: null })
  })
})

async function evaluate(chapter: number, query: string) {
  const [entry] = registryAt(theories, chapter, query)
  return (await evaluateEntry(entry, chapter)).assessment
}

describe('visible dossiers', () => {
  it('uses the positions at the scene and withholds the later objection entirely', async () => {
    const early = await evaluate(370, 'kurapika')
    expect(JSON.stringify(early)).not.toContain('Myuhan')
    expect(early.score).toBe(60)
    expect(early.claims[0].evidence.map((e) => e.chapter)).toEqual([369, 370])
    expect(await evaluate(376, 'kurapika')).toMatchObject({ score: 50, verdict: 'open' })
  })
  it('keeps a general suspicion separate from an individual claim', async () => {
    const result = await evaluate(420, 'rvanime')
    expect(result).toMatchObject({ score: 40, covered: 1, total: 2 })
    expect(result.claims.map((c) => c.score)).toEqual([null, 40])
  })
  it('does not transfer rules to a new version', async () => {
    const [entry] = registryAt(theories, 410, 'rvanime')
    const result = await evaluateEntry({ ...entry, previous: [entry.current] }, 410)
    expect(result.assessment).toMatchObject({ score: null, covered: 0 })
  })
})

it('only treats an exact spatial exclusion as a contradiction when presence is mandatory', () => {
  const a = {
    eventId: 'scene',
    exact: true,
    position: {
      locationId: '1014',
      status: 'CONFIRMED' as const,
      method: 'explicit' as const,
      eventIds: ['scene'],
      sourceIds: ['a'],
    },
  }
  const b = { ...a, position: { ...a.position, locationId: '1013', sourceIds: ['b'] } }
  expect(proximityEffect(a, b, 'required')).toBe('refute')
  expect(proximityEffect(a, b, 'opportunity')).toBeUndefined()
  expect(proximityEffect(a, { ...b, eventId: 'other' }, 'required')).toBeUndefined()
  expect(
    proximityEffect(a, { ...b, position: { ...b.position, status: 'LAST_KNOWN' } }, 'required'),
  ).toBeUndefined()
})
