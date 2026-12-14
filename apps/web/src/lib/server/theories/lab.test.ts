import { it, expect, vi } from 'vitest'
import { analyzeTheory } from './lab'
import { parseCondition, splitTheory } from './language'
import { actions, load } from '../../../routes/theories/lab/+page.server'

it('separates claims without splitting a pair or asserting a conditional', () => {
  expect(
    splitTheory('A et B étaient dans la même pièce et C est mort. D died because E was infected.'),
  ).toEqual(['A et B étaient dans la même pièce', 'C est mort', 'D died', 'E was infected'])
  expect(splitTheory('If A died then B is infected')).toHaveLength(1)
  const names = new Map([
    ['a', 'Foo Bar'],
    ['b', 'Foo Baz'],
  ])
  expect(parseCondition('Foo died', names)).toBeUndefined()
  expect(parseCondition('Foo Bar died', names)).toMatchObject({ actor: 'a', value: 'dead' })
  expect(parseCondition('Foo Bar did not die', names)).toBeUndefined()
  expect(parseCondition('Foo Bar died?', names)).toBeUndefined()
})
it('grounds novel combinations in a single scene without counting it twice', async () => {
  const report = await analyzeTheory(
    'Au chapitre 370, Belerainte et Loberry étaient dans la même pièce. Kurapika was in room 1014 in chapter 370.',
    420,
  )
  expect(report).toMatchObject({ score: 60, covered: 2 })
  expect(report!.points.map((p) => p.kind)).toEqual(['pair', 'room'])
  expect(report!.points[0].examples[0].href).toContain('ch-370-silent-majority')
})
it('distinguishes a dated objection, an unanchored possibility and a missing position', async () => {
  const report = await analyzeTheory(
    'Kurapika was in room 1001 in chapter 370. Kurapika was in room 1001. Ryoji et Loberry étaient dans la même pièce au chapitre 370.',
    420,
  )
  expect(report!.points.map((p) => p.reason)).toEqual([null, 'undated', 'missing'])
  expect(report!.points[0].assessment.score).toBe(40)
  expect(report!.score).toBeNull()
})
it('tests Nen and social or physical observations independently', async () => {
  const report = await analyzeTheory(
    'Camilla aurait activé Cat’s Name au chapitre 416. Marayam maintained Room 1013 Isolation. Borksen a rejoint les Heil-Ly. Benjamin declared martial law. Tubeppa a été exposée au TSK-17. Tubeppa est infectée.',
    420,
  )
  expect(report!.points.map((p) => p.assessment.score)).toEqual([40, 60, 60, 60, 60, null])
  expect(report!.points[0].examples[0].links?.[0].href).toBe('/abilities/cats-name')
  expect(report!.score).toBeNull()
})
it('retains unresolved text without turning it into evidence', async () => {
  const report = await analyzeTheory('Je pense que Benjamin est infecté, donc il va gagner.', 420)
  expect(report).toMatchObject({ covered: 1, score: null })
  expect(report!.points[1]).toMatchObject({
    text: 'il va gagner',
    reason: 'unparsed',
    examples: [],
  })
})
it('respects delayed revelations and does not infer a death from an absence', async () => {
  expect((await analyzeTheory('Momoze died in chapter 368', 371))!.score).toBeNull()
  expect((await analyzeTheory('Momoze died in chapter 368', 372))!.score).toBe(60)
})
it('bounds workload before scanning the voyage', async () => {
  for (const s of ['  ', 'x'.repeat(1201), 'a.'.repeat(9)])
    expect(await analyzeTheory(s, 420)).toBeNull()
  expect(await analyzeTheory('A died', 358)).toBeNull()
})
function request(cap: string, fields: Record<string, string>) {
  const url = new URL('https://example.org/theories/lab?chapter=420')
  return {
    url,
    cookies: { get: () => cap },
    setHeaders: vi.fn(),
    getClientAddress: () => 'lab-test',
    request: new Request(url, { method: 'POST', body: new URLSearchParams(fields) }),
  }
}
it('caps POST separately from GET and does not expose a future event', async () => {
  const event = request('415', {
    chapter: '420',
    theory: "Camilla activated Cat's Name in chapter 416",
  })
  expect(await load(event as unknown as Parameters<typeof load>[0])).toMatchObject({
    max: 415,
    chapter: 415,
  })
  expect(event.setHeaders).toHaveBeenCalledWith(
    expect.objectContaining({ 'cache-control': 'private, no-store', vary: 'Cookie' }),
  )
  const post = actions.default
  const result = await post(event as unknown as Parameters<typeof post>[0])
  expect(result).toMatchObject({ result: { chapter: 415, score: null } })
  expect(JSON.stringify(result)).not.toContain('ch-416-')
  const invalid = request('420', { theory: 'Kurapika died', chapter: '410x' })
  expect(await post(invalid as unknown as Parameters<typeof post>[0])).toMatchObject({
    status: 400,
  })
})
it('evaluates explicit dated negatives without using absence as proof', async () => {
  const report = await analyzeTheory(
    "Kurapika n’était pas dans la chambre 1014 au chapitre 370. Camilla did not activate Cat's Name in chapter 416. Ryoji was not in room 1014 in chapter 370. Belerainte était dans la même chambre que Loberry au chapitre 370.",
    420,
  )
  expect(report!.points.map((p) => p.assessment.score)).toEqual([40, 60, null, 60])
})
