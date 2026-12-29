import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { section } from '$lib/war/desk/section'
import { assess } from '$lib/war/desk/model'
import { clampPoint, cuttings } from '$lib/war/desk/arrange'
import { dossiers } from './warDossiers'
import { hideoutClues } from './hideout'

const at = async (chapter: number, locale: 'fr' | 'en' = 'fr') =>
  dossiers({ chapter, locale }, await hideoutClues(chapter, locale))

describe('Mystery desk', () => {
  it('lets the reader revisit earlier versions without disclosing later testimony, suspects or verdicts', async () => {
    expect(await at(368)).toEqual([])
    const first = await at(369)
    expect(first.map((f) => f.key)).toEqual(['silent'])
    expect(first[0].clues).toHaveLength(2)
    expect(first[0].suspects).toHaveLength(0)
    expect(JSON.stringify(first)).not.toMatch(/barrigen|myuhan|serpents|borksen|beyond|halkenburg/i)
    expect((await at(399))[0].suspects).toHaveLength(0)
    expect((await at(400))[0].suspects.map((p) => p.id)).toEqual(['shedule', 'ryoji'])
    const earlier = await at(408)
    const hideout = earlier.find((f) => f.key === 'heil-ly')
    expect(JSON.stringify(hideout)).not.toMatch(/borksen|morena|voconte|vibration/i)
    expect(earlier.find((f) => f.key === 'rights')?.resolved).toBe(false)
    expect((await at(413)).find((f) => f.key === 'rights')?.resolved).toBe(true)
  })
  it.each(['en', 'fr'] as const)(
    'has source material and illustrations for all visible entries in %s',
    async (locale) => {
      const files = await at(420, locale)
      expect(files).toHaveLength(5)
      for (const f of files) {
        expect(existsSync('static/photos/' + f.photo + '.webp')).toBe(true)
        expect(f.plan.view).not.toContain('NaN')
        expect(f.plan.rooms.some((r) => r.refs.length)).toBe(true)
        for (const p of [...f.people, ...f.suspects]) {
          expect(existsSync('static/photos/portraits/' + p.id + '.webp')).toBe(true)
          for (const ref of p.refs) expect(f.clues[ref].detail).toBeTruthy()
        }
        for (const h of f.theories) {
          expect(assess(h, [])).toBe('open')
          for (const i of [...h.support, ...h.against]) expect(f.clues[i]?.title).toBeTruthy()
        }
      }
      const suspects = files[0].suspects
      expect(suspects).toHaveLength(4)
      for (const person of suspects) expect(person.source?.href).toContain('track=bw-')
    },
  )
  it('distinguishes removing decisive evidence from changing the published resolution', async () => {
    const file = (await at(413)).find((f) => f.key === 'rights')!
    expect(file.theories.map((h) => assess(h, [0, 1, 2, 3]))).toEqual(['excluded', 'proven'])
    expect(file.theories.map((h) => assess(h, [0, 1, 2]))).toEqual(['open', 'supported'])
    expect(file.resolved).toBe(true)
  })
  it('projects every ship cutaway and its markers through a full turn', async () => {
    const files = await at(420)
    for (const plan of files.flatMap((f) => (f.cutaway ? [f.cutaway, f.plan] : [f.plan]))) {
      for (const angle of [0, 34, 79, 90, 180, 270, 359]) {
        const view = section(plan, angle)
        expect(view.layers.length).toBeGreaterThan(0)
        expect(JSON.stringify(view.layers)).not.toMatch(/NaN|Infinity|undefined/)
        for (const [x, y] of view.rooms.filter((r) => r.name).map((r) => r.center)) {
          expect(x).toBeGreaterThan(0)
          expect(x).toBeLessThan(1000)
          expect(y).toBeGreaterThan(0)
          expect(y).toBeLessThan(700)
        }
      }
    }
  })
  it('matches the location of each attack to the proper room as the chapters unlock', async () => {
    const [early] = await at(370)
    const [later] = await at(376)
    const room = (f: typeof early, id: string) => f.plan.rooms.find((r) => r.key.endsWith(id))
    expect(room(early, '-bathroom')?.refs).toEqual([])
    expect(room(later, '-bathroom')?.refs).toEqual([3])
    expect(room(later, '-living')?.refs).toEqual([0, 1, 2])
    expect(later.plan.doors.length).toBeGreaterThan(0)
  })
  it('keeps draggable portraits within the scene', async () => {
    const [file] = await at(420)
    for (const card of cuttings(file)) {
      expect(clampPoint(card, -100, -10).x).toBeGreaterThan(card.width / 2)
      expect(clampPoint(card, 2000, 2000).y + card.height).toBeLessThanOrEqual(700)
    }
  })
})
