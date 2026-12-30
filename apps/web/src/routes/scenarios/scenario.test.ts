import { expect, it } from 'vitest'
import { hunt, maxSteps, trajectories, troupe } from '$lib/scenarios/model'
import { scenarios } from '$lib/server/scenarios'
import { scenarioQuery } from '$lib/seo/resultShare'
import { connected, firstTie, interpretation, ordered, storyText } from './decisions'
import { layout, wire } from './network'
import { portraits } from './people'

const start = (chapter: number) => scenarios(chapter, 'fr', new URLSearchParams())

it('starts with the featured proposal and compares each camp against the uncut network', async () => {
  const { model, rows, ties } = await start(420)
  expect(model).toEqual({ source: troupe, stance: 100, response: 0.5, steps: 3, omitted: hunt })
  const camp = rows.find((row) => row.id === 'mafia-heilly')!
  expect(camp.delta).toBe(22)
  expect(interpretation(camp, 3, true)).toBe('Opposition réduite')
  expect(interpretation(camp, 0, false)).toBe('Before the decision')
  expect(rows.filter((row) => row.delta === -7)).toHaveLength(2)
  expect(storyText(firstTie(troupe, ordered(ties))!, true).cut).toBe('Se retirer')
})

it('round trips the initial step and keeps the selected question when a link is restored', async () => {
  const { model } = await start(420)
  const keep = { ...model, source: 'prince-benjamin', omitted: '', steps: 0 }
  const params = new URLSearchParams(scenarioQuery(420, keep))
  params.set('story', 'benjamin-tserriednich-rivalry')
  const shared = await scenarios(420, 'en', params)
  expect(shared.model).toEqual(keep)
  expect(shared.story).toBe(params.get('story'))
  expect(shared.rows[0].values).toEqual([100])
  params.set('story', hunt)
  expect((await scenarios(370, 'fr', params)).story).toBeUndefined()
})

it('limits leaders and members to the actors and chapters already available', async () => {
  const early = await start(383)
  expect(early.ties.some((t) => t.id === hunt)).toBe(false)
  expect(portraits(early.actors, 383, true).some((p) => p.camp === troupe)).toBe(false)
  const current = await start(384)
  const faces = portraits(current.actors, 384, true)
  expect(faces.some((p) => p.id === 'dogman')).toBe(false)
  expect(faces.some((p) => p.id === 'hinrigh-biganduffno')).toBe(false)
  expect(faces.some((p) => p.id === 'chrollo-lucilfer')).toBe(true)
})

it.each([348, 380, 383, 384, 399, 401, 411, 420])(
  'draws every available decision on both layouts at chapter %i',
  async (chapter) => {
    const panel = await start(chapter)
    for (const tie of panel.ties) {
      const model = { ...panel.model, source: tie.from, omitted: tie.id, steps: maxSteps }
      const ids = connected(model.source, panel.ties)
      const actors = panel.actors.filter((a) => ids.has(a.id))
      const ties = panel.ties.filter((t) => ids.has(t.from))
      const people = portraits(actors, chapter, true)
      const rows = trajectories(actors, ties, model)
      for (const width of [360, 705, 1280]) {
        const space = { width, height: width === 360 ? 365 : 660, detail: width === 705 }
        const scene = layout(space, { model, ties, rows, people })
        expect(Object.keys(scene.positions)).toHaveLength(people.length)
        for (const p of Object.values(scene.positions)) {
          expect(p.x).toBeGreaterThan(0)
          expect(p.x).toBeLessThan(width)
          expect(p.y).toBeGreaterThan(0)
          expect(p.y).toBeLessThan(space.height)
        }
        const line = wire(tie, scene, space)
        expect(line.path).not.toContain('NaN')
        expect(line.path).not.toBe(line.full)
      }
    }
  },
)
