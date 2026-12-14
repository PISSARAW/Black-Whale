import { expect, it } from 'vitest'
import { project, type Step } from '$lib/causal'
import { analyzeTheory } from './lab'
import { decompose } from './language'
import { copy, labPath } from './paths'
import { catalogPath } from './catalogPaths'
import { theories } from './catalog'
import { registryAt } from './registry'
import { historyAt } from './history'
import { theoryArchive } from './archive'

function step(needs: number[], signal: Step['signal'] = 'unknown'): Step {
  return { needs, signal, title: copy('a', 'a'), watch: copy('b', 'b'), sources: [] }
}
it('propagates a simulated refutation across a diamond once, without changing observations', () => {
  const steps = [step([]), step([0]), step([0]), step([1, 2], 'supported'), step([])]
  expect(project(steps).rows[0].impact).toBe(3)
  expect(project(steps).focus).toBe(0)
  const simulation = project(steps, { 0: 'refuted', 3: 'confirmed' })
  expect(simulation.rows.map((row) => row.blocked)).toEqual([false, true, true, true, false])
  expect(steps[3].signal).toBe('supported')
  expect(project(steps, { 0: 'confirmed' }).focus).toBe(1)
  expect(project(steps).rows.every((r) => !r.blocked)).toBe(true)
  expect(() => project([step([0])])).toThrow()
})
it('keeps conclusions open on missing or opposing clues and prioritizes objections', () => {
  const model = project([step([]), step([0], 'opposed'), step([1], 'supported')])
  expect(model.focus).toBe(1)
  expect(model.rows.every((r) => !r.blocked)).toBe(true)
})
it('distinguishes explanation, consequence, simultaneous requirements and simple order', () => {
  expect(decompose('A died because B died. C died so D died. E died then F died.').edges).toEqual([
    { from: 1, to: 0 },
    { from: 2, to: 3 },
  ])
  expect(decompose('A est mort et B est mort, donc C est mort').edges).toEqual([
    { from: 0, to: 2 },
    { from: 1, to: 2 },
  ])
  expect(decompose('A est mort ou B est mort donc C est mort').edges).toEqual([])
  expect(decompose('A → B → C').edges).toEqual([
    { from: 0, to: 1 },
    { from: 1, to: 2 },
  ])
  expect(() =>
    labPath([{ text: 'A', reason: null, examples: [] }], [{ from: 0, to: 0 }], []),
  ).toThrow(/Cyclic/)
})
it('challenges a reversed timeline but never proves the causal mechanism from order alone', async () => {
  const a = 'Benjamin a proclamé la loi martiale au chapitre 413'
  const b = 'Kurapika était dans la chambre 1014 au chapitre 370'
  const reversed = await analyzeTheory(a + ' donc ' + b, 420)
  expect(reversed?.path.map((s) => s.signal)).toEqual(['supported', 'opposed', 'supported'])
  expect(reversed?.score).toBeNull()
  expect(reversed?.path[1].sources.map((s) => s.chapter)).toEqual([413, 370])
  const ordered = await analyzeTheory(a + ' parce que ' + b, 420)
  expect(ordered?.path[1].signal).toBe('unknown')
  expect(ordered?.path[1].watch.fr).toContain('ordre proposé')
  expect(ordered?.score).toBeNull()
  const early = await analyzeTheory(a + ' donc ' + b, 410)
  expect(early?.path[1].sources).toEqual([])
  expect(JSON.stringify(early?.path)).not.toContain('ch-413-')
})
it('preserves uncertainty on overlapping intervals and handles if/then hypothetically', async () => {
  const r = await analyzeTheory(
    'If Tubeppa was exposed to TSK-17 in chapter 417, then Benjamin declared martial law in chapter 413',
    420,
  )
  expect(r?.path.map((s) => s.signal)).toEqual(['supported', 'unknown', 'supported'])
  expect(r?.path[1].sources).toEqual([])
  expect(r?.score).toBeNull()
  expect(
    (await analyzeTheory('Si Benjamin est infecté alors Borksen a rejoint les Heil-Ly', 420))?.path,
  ).toHaveLength(3)
})
it('binds catalogue steps to visible data, even before a delayed reveal and across versions', async () => {
  const archive = await theoryArchive()
  const at = (chapter: number, id: string) =>
    historyAt(archive, registryAt(theories, chapter, id)[0], chapter)
  const before = at(404, 'bw-024')
  expect(JSON.stringify(catalogPath(before))).not.toContain('ch-392-')
  expect(project(catalogPath(before)).rows[1].blocked).toBe(false)
  expect(project(catalogPath(at(405, 'bw-024'))).rows[1].blocked).toBe(true)
  expect(catalogPath({ ...before, previous: [before.current] })).toEqual([])
  expect(catalogPath(at(414, 'bw-071'))[1].signal).toBe('unknown')
  expect(catalogPath(at(415, 'bw-071'))[1].signal).toBe('supported')
  const all = registryAt(theories, 420)
    .map((e) => catalogPath(historyAt(archive, e, 420)))
    .filter((p) => p.length)
  expect(all).toHaveLength(14)
  for (const steps of all) expect(project(steps).rows[0].impact).toBeGreaterThan(0)
}, 15000)
