import { expect, it } from 'vitest'
import { fanTheories } from '@black-whale/archive/theories/fans/index'
import { readings } from './fans/readings'
import { registryAt } from './registry'
import { evaluateEntries } from './evidence'

async function at(chapter: number) {
  const rows = await evaluateEntries(registryAt(fanTheories, chapter), chapter)
  return new Map(rows.map((row) => [row.id, row.assessment]))
}
it('resolves every reading and counts the primary scene once', async () => {
  const rows = await at(420)
  for (const r of readings) {
    const claim = rows.get(r.id)!.claims[0]
    const matches = claim.evidence.filter((e) => e.eventId === r.eventId)
    expect(matches, r.id).toHaveLength(1)
    expect(matches[0]).toMatchObject({ reason: r.reason, effect: r.effect })
    expect(r.reason.fr.trim() && r.reason.en.trim()).toBeTruthy()
    expect(matches[0].links ?? []).toHaveLength(
      (r.abilities?.length ?? 0) + (r.events?.length ?? 0),
    )
    expect(claim.score).toBe({ support: 60, objection: 40, context: null }[r.effect])
  }
})
it('waits for the last source and keeps unresolved claims neutral', async () => {
  const before = (await at(416)).get('bw-062')!
  expect(before.score).toBeNull()
  expect(JSON.stringify(before)).not.toContain('private passage')
  expect((await at(417)).get('bw-062')!.score).toBe(40)
  expect((await at(419)).get('bw-050')!.score).toBeNull()
  expect((await at(420)).get('bw-050')!.score).toBe(40)
})

it('withholds the later Nen interpretation even when the claim is supplied early', async () => {
  const entries = registryAt(fanTheories, 420, 'bw-047')
  const [early] = await evaluateEntries(entries, 386)
  const [visible] = await evaluateEntries(entries, 387)
  expect(early.assessment.score).toBeNull()
  expect(JSON.stringify(early.assessment)).not.toContain('/abilities/cats-name')
  expect(visible.assessment.score).toBe(40)
})
