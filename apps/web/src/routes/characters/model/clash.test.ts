import { describe, expect, it } from 'vitest'
import { Box3, Mesh, type Group } from 'three'
import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { FIGHTING_ROSTER } from '$lib/fighting/roster'
import { KAMEO_CATALOGUE } from '$lib/fighting/kameos/catalogue'
import { PALETTES } from '$lib/fighting/presentation/collection'
import { islandCast } from '../../../../../greed-island/src/lib/cast/catalogue'
import { castHumanLook } from '../../../../../greed-island/src/lib/cast/humanLook'
import { editionDetails } from '../../../../../greed-island/src/lib/cast/editionLooks'
import { hasVisualAppearance } from '../../../../../greed-island/src/lib/cast/preferredEdition'
import { disposeMeshes } from '../../../../../greed-island/src/lib/three/disposeMeshes'
import { outfits, supportsClash } from './wardrobe'
import { clashOutfits } from './clash'

const subject = (id: string) => ({ id, restricted: false, fr: true })
const combat = (id: string) => clashOutfits(subject(id), [])
const directory = () => readDataFile<CatalogCharacter[]>('characters/characters.json')

function visibleColours(root: Group) {
  const colours: number[] = []
  root.traverseVisible((node) => {
    if (node instanceof Mesh && node.material.color) colours.push(node.material.color.getHex())
  })
  const box = new Box3().setFromObject(root)
  expect(box.isEmpty()).toBe(false)
  expect(colours.length).toBeGreaterThan(0)
  disposeMeshes(root)
  return colours.join(',')
}

describe('character model sources', () => {
  it('covers the fighters and assists by model identity, with palettes only on playable fighters', async () => {
    const people = new Set((await directory()).map((p) => p.id))
    for (const { modelId } of FIGHTING_ROSTER) {
      expect(people.has(modelId), modelId).toBe(true)
      const main = clashOutfits(subject(modelId), ['escort'])[0]
      expect(main.key).toBe('clash')
      expect(main.palettes?.map((p) => p.id)).toEqual(PALETTES.map((p) => p.id))
      const distinct = new Set(PALETTES.map((p) => visibleColours(main.build(p.id))))
      expect(distinct.size, modelId).toBe(PALETTES.length)
    }
    for (const { modelId } of Object.values(KAMEO_CATALOGUE)) {
      expect(people.has(modelId), modelId).toBe(true)
      const [support] = combat(modelId)
      expect(support.label).toBe('Renfort')
      expect(support.palettes).toBeUndefined()
      visibleColours(support.build())
    }
  }, 60000)

  it('includes every visual edition with a costume in both modes and groups shared labels', async () => {
    const people = new Set((await directory()).map((p) => p.id))
    let appearances = 0
    for (const character of islandCast) {
      const id = castHumanLook(character, 'tour').human?.identity
      if (!id || !people.has(id)) continue
      const tour = outfits(subject(id)).filter((item) => item.source === 'Greed Island')
      const clash = combat(id).filter((item) => item.key.startsWith('island-'))
      expect(clash.map((item) => item.label)).toEqual(tour.map((item) => item.label))
      for (const item of clash) visibleColours(item.build())
      character.appearances.forEach((appearance, i) => {
        if (!hasVisualAppearance(appearance) || !editionDetails(character.id, i)) return
        appearances++
        const label = ['Manga', 'OAV de 1999', 'Anime de 2011'][i]
        expect(
          tour.some((item) => item.label.includes(label)),
          id + ' ' + label,
        ).toBe(true)
      })
    }
    expect(appearances).toBe(42)
    expect(combat('izunavi').map((item) => item.key)).toEqual(['register'])
    expect(combat('morrissey')).toEqual([])
  }, 60000)

  it('keeps combat changes behind the reading limit and uses the Clash solo reward', () => {
    const limited = { ...subject('hisoka'), restricted: true }
    expect(supportsClash(limited)).toBe(false)
    expect(clashOutfits(limited, ['escort'])).toEqual([])
    expect(
      combat('hisoka')[0]
        .palettes?.filter((p) => p.locked)
        .map((p) => p.id),
    ).toEqual(['ivory'])
    expect(clashOutfits(subject('hisoka'), ['escort'])[0].palettes?.some((p) => p.locked)).toBe(
      false,
    )
  })
  it('mounts each transformed hand on both the visit and the combat model', () => {
    for (const choices of [outfits(subject('padaille')), combat('padaille')]) {
      for (const key of ['axe', 'hammer', 'drill']) {
        const root = choices.find((choice) => choice.key === key)!.build()
        expect(root.getObjectByName('hand-right')?.visible).toBe(false)
        expect(root.getObjectByName('padaille-' + key + '-right-hand')?.visible).toBe(true)
        disposeMeshes(root)
      }
    }
  })
  it('uses the original equipment and body builders for each special appearance', () => {
    for (const [id, key, part] of [
      ['feitan-portor', 'pain-packer', 'pain-packer-hood'],
      ['hanzo', 'mantle', 'hanzo-skill-four-mantle'],
      ['gel', 'snake', 'gel-snake-head'],
      ['bonolenov-ndongo', 'prologue', 'bonolenov-prologue-attire'],
      ['bonolenov-ndongo', 'unwrapped', 'bonolenov-exposed-body-holes'],
      ['illumi', 'gittarackur', 'illumi-physical-needle'],
      ['prince-tserriednich', 'unmasked', 'tserriednich-reference-likeness'],
    ]) {
      const choice = combat(id).find((item) => item.key === key)!
      const root = choice.build()
      expect(root.getObjectByName(part), key).toBeDefined()
      disposeMeshes(root)
    }
    for (const id of ['prince-woble', 'oito-nephew-fake-woble']) {
      const root = outfits(subject(id))
        .find((item) => item.key === 'swaddle')!
        .build()
      expect(root.getObjectByName('woble-swaddle')).toBeDefined()
      disposeMeshes(root)
    }
  })
})
