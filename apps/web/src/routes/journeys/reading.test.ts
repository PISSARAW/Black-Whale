import { describe, expect, it } from 'vitest'
import { readingList } from './reader.server'
import { tracks } from './track'
import { comparison, narrative, previewTitle } from './narrative'
import { offscreen, visibleCast } from './mapPeople'
import { fitScene, markerLabel, project, spacedPins } from './mapFrame'

const journeys = readingList('fr')
const stories = (slug: string) => journeys.find((j) => j.slug === slug)!
const lessons = stories('silent-majority')

describe('following a witness', () => {
  it('resolves both kinds of choices to the announced scene and respects the cap', () => {
    const current = { item: lessons, step: 0, stage: lessons.stages[0] }
    const { choices } = tracks(journeys, current, 'kurapika')
    const destination = (id: string) => choices.find((p) => p.id === id)!.target
    expect(destination('loberry').stage).toBe(current.stage)
    expect(destination('bill').stage.chapter).toBe(376)
    expect(destination('furykov').stage.chapter).toBe(371)
    const capped = readingList('fr', 370)
    const item = capped.find((j) => j.slug === lessons.slug)!
    const limited = tracks(capped, { item, stage: item.stages[0], step: 0 })
    expect(limited.choices.some((p) => p.id === 'bill')).toBe(false)
  })

  it('shows only what the selected witness can see and offers another witness in place', () => {
    const [scene, attack] = lessons.stages
    expect(narrative(scene, 'kurapika')).not.toContain('poupée')
    expect(narrative(scene, 'loberry')).toContain('poupée')
    expect(comparison(scene, 'kurapika')?.id).toBe('loberry')
    expect(comparison(scene, 'loberry')?.id).toBe('kurapika')
    expect(attack.note.personal.kurapika).not.toEqual(attack.note.personal.loberry)
    expect(previewTitle(stories('nen-lessons').stages[2])).not.toContain('Deux')
  })

  it('provides bilingual notes for the same people, never pointing outside the scene', () => {
    const en = readingList('en').flatMap((j) => j.stages)
    const fr = journeys.flatMap((j) => j.stages)
    let count = 0
    fr.forEach((stage, i) => {
      const ids = stage.people.map((p) => p.id)
      for (const section of ['personal', 'narration', 'offstage'] as const) {
        const keys = Object.keys(stage.note[section])
        expect(keys).toEqual(Object.keys(en[i].note[section]))
        for (const key of keys) {
          expect(ids, stage.title).toContain(key)
          expect(stage.note[section][key]).not.toBe(en[i].note[section][key])
        }
      }
      count += Object.keys(stage.note.personal).length
      for (const id of ids) {
        const other = comparison(stage, id)
        if (other) expect(ids).toContain(other.id)
      }
    })
    expect(count).toBeGreaterThanOrEqual(120)
  })

  it('separates off-screen locations from unknown and withheld positions', () => {
    const [concert, pod] = stories('melody').stages
    expect(offscreen([concert], 'prince-kacho', true)).toContain('Couloir de secours')
    expect(offscreen([concert, pod], 'prince-kacho', true)).toBeUndefined()
    const { stages } = stories('suite-1014')
    expect(offscreen(stages.slice(0, 2), 'kurapika', true)).toBe('Position non précisée')
    const hidden = readingList('en', 394).find((j) => j.slug === 'room-3101')!.stages
    expect(offscreen(hidden, 'tassi', false)).toBeUndefined()
    expect(visibleCast(hidden[2], 'tassi')).toHaveLength(0)
    expect(comparison(hidden[1], 'tassi')).toBeUndefined()
  })
})

describe('responsive map framing', () => {
  it.each([
    { width: 286, height: 245 },
    { width: 356, height: 304 },
    { width: 636, height: 363 },
  ])('keeps people and the camera clear of controls at $width × $height', (area) => {
    for (const stage of journeys.flatMap((j) => j.stages)) {
      const actors = visibleCast(stage).map((a) => a.at)
      const { x, y, scale: k } = fitScene(stage, actors, { ...area, overview: false, extra: [] })
      const view = { ...area, k, tx: area.width / 2 - x * k, ty: area.height / 2 - y * k }
      for (const at of [...actors, stage.lens.at]) {
        const point = project(view, at)
        expect(point.x).toBeGreaterThan(30)
        expect(point.x).toBeLessThan(area.width - 60)
        expect(point.y).toBeGreaterThan(60)
        expect(point.y).toBeLessThan(area.height - 60)
      }
    }
  })
  it('keeps neighbouring camera buttons separated from each other and the portrait', () => {
    const area = { width: 356, height: 304 }
    const focus = { x: 110, y: 180 }
    const badge = markerLabel(focus, [], area)!
    const first = { x: 200, y: 140 }
    const pins = [first, { x: 215, y: 144 }, { x: 113, y: 140 }]
    const buttons = spacedPins(pins, [focus, badge], area)
    expect(buttons.map((b) => b.anchor)).toEqual(pins)
    for (const [i, button] of buttons.entries()) {
      for (const other of [focus, badge, ...buttons.slice(0, i)])
        expect(Math.hypot(button.x - other.x, button.y - other.y)).toBeGreaterThan(31)
    }
  })
})
