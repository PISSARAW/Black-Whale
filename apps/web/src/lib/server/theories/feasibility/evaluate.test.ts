import { expect, it } from 'vitest'
import { readDataFile } from '../../data-files'
import { indexMeasurements, measure, type Sample } from './evaluate'
import scenarios from './measurements.synthetic.json'
import { measurements } from './measurements'
import { queries } from './queries'
import { plans } from './plans'
import { policyFor } from './policy'

const label = { fr: 'Contrôle', en: 'Check' }
const events = readDataFile<Parameters<typeof indexMeasurements>[0]>('events/events.json')
const sample = (chapter: number, values: Sample['values']) => ({ chapter, values })
function run(id: string, ...records: Sample[]) {
  const sources = records.map((r, i) => ({
    id: String(i),
    chapter: r.chapter,
    sources: [{ chapterId: 'ch-' + r.chapter }],
  }))
  const index = indexMeasurements(
    sources,
    422,
    Object.fromEntries(records.map((r, i) => [String(i), r])),
  )
  return measure('bw-' + id.replace('/', '-1-claim-'), index, label)
}
it('binds each formerly missing test to real, chapter-sourced observations', async () => {
  const ids = Object.keys(plans).filter((id) => policyFor(id).kind === 'measurement')
  expect(ids).toHaveLength(72)
  expect(Object.keys(queries).sort()).toEqual(ids.sort())
  const index = indexMeasurements(await events, 420)
  const sources = new Set([...index.values()].flat().map((x) => x.eventId))
  expect([...sources].sort()).toEqual(Object.keys(measurements).sort())
  for (const id of ids) {
    const result = measure(id, index, label)
    expect(result.anchors.length, id).toBeGreaterThan(0)
    expect(measure(id, new Map(), label).status, id).toBe('unknown')
    if (result.status === 'unknown')
      expect(result.measurement!.missing.length, id).toBeGreaterThan(0)
  }
})
it('keeps observations private until disclosure and separates two tests of one ability', async () => {
  const at = async (ch: number) => indexMeasurements(await events, ch)
  const id = 'bw-132-1-claim-radius'
  expect(measure(id, await at(418), label).anchors).toEqual([])
  expect(measure(id, await at(419), label)).toMatchObject({
    status: 'compatible',
    measurement: { values: { estimatedRadiusMetres: 36 } },
  })
  expect(measure('bw-132-1-claim-chain', await at(420), label).status).toBe('unknown')
  expect(measure('bw-132-1-claim-window', await at(420), label).status).toBe('compatible')
  expect(measure('bw-014-1-claim-swap', await at(411), label).status).toBe('unknown')
  expect(measure('bw-014-1-claim-swap', await at(412), label).status).toBe('compatible')
  expect(measure('bw-015-1-claim-switch', await at(412), label).status).toBe('unknown')
})
it('does not count the departure or an earlier sighting as survival', async () => {
  const original = await events
  const id = 'bw-042-1-claim-hisoka'
  const ledger = {
    ...measurements,
    extra: sample(421, { authenticatedSurvivor: 'Hisoka', evacuationSec: 10, hisokaActionSec: 11 }),
  }
  const check = (chapter: number, source: number) =>
    measure(
      id,
      indexMeasurements(
        [...original, { id: 'extra', chapter: 421, sources: [{ chapterId: 'ch-' + source }] }],
        chapter,
        ledger,
      ),
      label,
    )
  expect(check(420, 421).status).toBe('unknown')
  expect(check(421, 420).status).toBe('unknown')
  expect(check(421, 421).status).toBe('compatible')
})
it('distinguishes missing, conflicting, zero and measured values', () => {
  const base = sample(420, { casinoOpponent: 'Hisoka', exitsSurveyed: true, netDeployed: true })
  const open = sample(421, { uncoveredExits: 1 })
  const closed = sample(422, { uncoveredExits: 0 })
  expect(run('079/gum', base).status).toBe('unknown')
  expect(run('079/gum', base, closed).status).toBe('compatible')
  expect(run('079/gum', base, open).status).toBe('excluded')
  expect(run('079/gum', base, open, closed)).toMatchObject({
    status: 'unknown',
    measurement: { conflicts: ['uncoveredExits'] },
  })
  expect(run('079/gum', closed).status).toBe('unknown')
})
it('uses strict and inclusive temporal boundaries and requires an uninterrupted cycle', () => {
  const delay = (beyondExitSec: number) =>
    run(
      '120/escape',
      sample(421, {
        cellVisitor: 'Cleapatro',
        redeployStartSec: 15,
        redeployEndSec: 18,
        beyondExitSec,
        escapeRoute: 'unguarded',
      }),
    )
  expect(delay(15).status).toBe('compatible')
  expect(delay(19).status).toBe('excluded')
  const cycle = sample(421, {
    visionUser: 'Tserriednich',
    firstWindowEndSec: 10,
    secondWindowStartSec: 10,
  })
  expect(run('132/chain', cycle).status).toBe('unknown')
  expect(run('132/chain', cycle, sample(422, { zetsuContinuous: true })).status).toBe('compatible')
  expect(
    run(
      '080/death',
      sample(421, {
        rematchTarget: 'Hisoka',
        duelEndSec: 30,
        leaderDeathSec: 30,
        leaderDeathIdentity: 'Chrollo',
      }),
    ).status,
  ).toBe('excluded')
})

// These are independent hypothetical episodes. None enter the production ledger.
it.each(Object.keys(queries))('can actually evaluate a complete episode for %s', (id) => {
  const values: Sample['values'] = scenarios[id as keyof typeof scenarios]
  const event = { id: 'simulation', chapter: 421, sources: [{ chapterId: 'ch-421' }] }
  const index = indexMeasurements([event], 421, { simulation: sample(421, values) })
  const result = measure(id, index, label)
  expect(result.status).toBe('compatible')
  expect(result.measurement?.missing).toEqual([])
  expect(result.measurement?.values).toEqual(values)
})
