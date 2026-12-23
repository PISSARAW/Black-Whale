import { expect, it } from 'vitest'
import { theories as catalogue } from './catalog'
import snapshot from './atomic-420.json'
import { replay } from './history'
import { reviewsAt } from './reviewQueue'
import { review420 } from './review420'

it('accounts for exactly the original P16 alerts and preserves earlier chapters', async () => {
  const participants = new Set(snapshot.map((row) => row.theory))
  const theories = catalogue.filter((row) => participants.has(row.id))
  const original = await replay(theories, [419, 420], 'p15')
  const current = await replay(theories, [419, 420])
  const alerts = (await reviewsAt(theories, original, 420))!.candidates
  const rows = (await reviewsAt(theories, current, 420))!.candidates
  const keys = (list: typeof rows) =>
    list.flatMap((t) => [t.id, ...t.atoms.map((a) => a.id)]).sort()
  expect(rows).toHaveLength(23)
  expect(keys(rows)).toHaveLength(64)
  expect(keys(rows)).toEqual(keys(alerts))
  expect(keys(rows)).toEqual(Object.keys(review420).sort())
  const changed: string[] = []
  for (const row of rows) {
    const old = original.series[row.id].at(-1)!.assessment
    expect(row.outcome?.before).toBe(old.score)
    for (const atom of row.atoms) {
      expect(atom.outcome?.before).toBe(old.credibility!.ratings[atom.id].score)
      if (atom.outcome!.after !== atom.outcome!.before) changed.push(atom.id)
    }
  }
  expect(changed.sort()).toEqual([
    'bw-041-1-claim-change',
    'bw-041-1-claim-lie',
    'bw-079-1-claim-gum',
    'bw-100-1-claim-trap',
    'bw-109-1-claim-prevent',
    'bw-128-1-claim-final',
    'bw-128-1-claim-prince',
  ])
  expect(
    rows
      .filter((x) => x.outcome!.before !== x.outcome!.after)
      .map((x) => [x.id, x.outcome!.after])
      .sort(([a], [b]) => String(a).localeCompare(String(b))),
  ).toEqual([
    ['bw-041', 48],
    ['bw-079', 51],
    ['bw-100', 45],
    ['bw-109', 39],
    ['bw-128', 42],
  ])
  for (const [id, points] of Object.entries(current.series)) {
    expect(points.filter((p) => p.chapter < 420)).toEqual(
      original.series[id].filter((p) => p.chapter < 420),
    )
    if (!review420[id]) expect(points).toEqual(original.series[id])
  }
  expect(await reviewsAt(theories, current, 419)).toBeNull()
}, 15000)
