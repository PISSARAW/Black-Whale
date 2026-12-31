import { it, expect } from 'vitest'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { reviewedHypothesesAt } from '../hypothesisReviews'
import { withFeasibility } from '../feasibility/world'
import { crosscheck, comparisons, type ConnectedHypothesis } from './index'

const catalogue = registryAt(theories, 420)
const points = catalogue.flatMap((entry) => reviewedHypothesesAt(entry, 420, () => null))
const linked = async () => crosscheck(await withFeasibility(points, 420), 420)
const key = (a: string, b: string) => [a, b].sort().join('|')
const ids = new Set(points.map((p) => p.id))

it('has unique, bilingual, direct comparisons between existing claims', () => {
  const seen = new Set<string>()
  for (const [a, , b, fr, en] of comparisons) {
    expect(a).not.toBe(b)
    expect(ids.has(a) && ids.has(b)).toBe(true)
    expect(seen.has(key(a, b))).toBe(false)
    expect(fr.trim().length).toBeGreaterThan(20)
    expect(en.trim().length).toBeGreaterThan(20)
    seen.add(key(a, b))
  }
  expect(seen.size).toBe(319)
})

function prerequisites(rows: ConnectedHypothesis[]) {
  const byId = new Map(rows.map((p) => [p.id, p]))
  function visit(id: string, seen: Set<string>) {
    for (const link of byId.get(id)!.links) {
      if (link.kind !== 'requires' || seen.has(link.id)) continue
      seen.add(link.id)
      visit(link.id, seen)
    }
    return seen
  }
  return rows.map((p) => visit(p.id, new Set()))
}

// Review the entire unordered matrix, including pairs with no direct editorial link.
// Test reachability through prerequisites, common evidence and direct conflicts separately.
it('checks every pair without promoting common evidence to corroboration', async () => {
  const rows = await linked()
  const needs = prerequisites(rows)
  const counts = { conflict: 0, requires: 0, same: 0, reinforces: 0 }
  let pairs = 0,
    unlinkedOverlap = 0,
    across = 0,
    indirect = 0
  const violations: string[] = []
  expect(rows).toHaveLength(384)
  expect(rows.filter((p) => p.links.length)).toHaveLength(373)
  type Link = ConnectedHypothesis['links'][number]
  function checkLink(
    ab: Link | undefined,
    ba: Link | undefined,
    { pair, common, dependent }: { pair: string; common: Link['common']; dependent: boolean },
  ) {
    if (!ab || !ba) throw Error(pair)
    if (ab.kind === 'conflict' && dependent) violations.push(pair)
    expect(ab.common).toEqual(common)
    expect(ba.reason).toEqual(ab.reason)
    expect(ba.kind).toBe(
      ab.kind === 'requires' ? 'neededBy' : ab.kind === 'neededBy' ? 'requires' : ab.kind,
    )
    if (ab.theory !== ba.theory) across++
    counts[ab.kind === 'neededBy' ? 'requires' : ab.kind]++
  }

  for (const [i, a] of rows.entries()) {
    expect(needs[i].has(a.id)).toBe(false)
    for (let j = i + 1; j < rows.length; j++) {
      pairs++
      const b = rows[j]
      const ab = a.links.find((l) => l.id === b.id)
      const ba = b.links.find((l) => l.id === a.id)
      const common = a
        .review!.references.map((r) => r.number)
        .filter((n) => b.review!.references.some((r) => r.number === n))
      const dependent = needs[i].has(b.id) || needs[j].has(a.id)
      if (!ab && !ba) {
        if (common.length) unlinkedOverlap++
        if (dependent) indirect++
        continue
      }
      checkLink(ab, ba, { pair: key(a.id, b.id), common, dependent })
    }
  }
  expect(violations).toEqual([])
  expect(pairs).toBe(73536)
  expect(across).toBe(140)
  expect(counts).toEqual({ requires: 56, conflict: 46, reinforces: 214, same: 3 })
  expect(unlinkedOverlap).toBeGreaterThan(0)
  expect(indirect).toBeGreaterThan(0)
})

it('distinguishes a duplicate from support and a universal claim from its converse', async () => {
  const rows = await linked()
  const father = rows.find((p) => p.id === 'bw-012-1-claim-father')!
  expect(father.links.find((l) => l.theory === 'bw-134')?.kind).toBe('same')
  expect(
    father.links.filter((l) => l.theory === 'beyond-no-royal-child').map((l) => l.kind),
  ).toEqual(['conflict', 'conflict'])
  const all = rows.find((p) => p.id === 'beyond-no-royal-child-1-all-princes')!
  expect(all.links.some((l) => l.kind === 'requires' && l.id.endsWith('-fourth-prince'))).toBe(true)
  expect(
    rows
      .find((p) => p.id === 'bw-063-1-claim-duration')!
      .links.some((l) => l.id.endsWith('-window') && l.kind === 'conflict'),
  ).toBe(false)
})
it('filters both endpoints and their readings when changing chapter', async () => {
  const entry = catalogue.find((x) => x.id === 'bw-012')!
  for (const chapter of [420, 410, 420]) {
    const visible = await withFeasibility(
      reviewedHypothesesAt(entry, chapter, () => null),
      chapter,
    )
    const before = structuredClone(visible)
    const rows = crosscheck(visible, chapter)
    expect(visible).toEqual(before)
    expect(JSON.stringify(rows).includes('bw-134')).toBe(chapter === 420)
    expect(
      rows
        .flatMap((r) => r.links)
        .every((l) => l.common.every((n) => n === 'volume-0' || n <= chapter)),
    ).toBe(true)
  }
  expect(crosscheck(await linked(), NaN)).toEqual([])
})
it('accounts for the eleven independent cases without revealing them at earlier limits', async () => {
  const rows = await linked()
  expect(rows.filter((p) => p.distinction)).toHaveLength(11)
  for (const row of rows.filter((p) => !p.links.length)) {
    expect(row.distinction?.fr).toBeTruthy()
    expect(row.distinction?.en).toBeTruthy()
  }
  const early = registryAt(theories, 410).flatMap((entry) =>
    reviewedHypothesesAt(entry, 410, () => null),
  )
  expect(crosscheck(await withFeasibility(early, 410), 410).some((p) => p.distinction)).toBe(false)
})
