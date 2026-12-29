import { describe, expect, it } from 'vitest'
import { Box3 } from 'three'
import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { disposeMeshes } from '../../../../../greed-island/src/lib/three/disposeMeshes'
import { outfits } from './wardrobe'

const looks = (id: string, restricted = false) => outfits({ id, fr: true, restricted })

describe('character model wardrobe', () => {
  it('groups matching editions and keeps Feitan’s armour as a distinct outfit', () => {
    const choices = looks('feitan-portor')
    expect(choices.map((c) => c.label)).toContain('Manga · OAV de 1999')
    const armour = choices.find((c) => c.key === 'pain-packer')!
    expect(armour.swatch.jacket).not.toBe(choices[0].swatch.jacket)
    const root = armour.build()
    expect(root.getObjectByName('pain-packer-hood')).toBeDefined()
    disposeMeshes(root)
  })

  it('uses the three existing Greed Island editions of Hisoka, after the ship model', () => {
    expect(looks('hisoka').map((item) => item.key)).toEqual([
      'ship',
      'island-0',
      'island-1',
      'island-2',
    ])
    // The Illumi flashback uses the same model, with no edition-specific wardrobe.
    expect(looks('illumi').map((item) => item.key)).toEqual(['ship'])
    expect(looks('morrissey').map((item) => item.key)).toEqual(['ship'])
  })
  it('does not disclose disguises or undated changes at a reading limit', () => {
    expect(looks('bonolenov-ndongo').some((item) => item.key === 'lynch')).toBe(true)
    expect(looks('bonolenov-ndongo', true).some((item) => item.key === 'lynch')).toBe(false)
    expect(looks('prince-fugetsu', true)).toHaveLength(1)
    expect(looks('prince-fugetsu').map((item) => item.key)).toEqual(['ship', 'banquet', 'night'])
  })
  it('builds a non-empty 3D figure for each available outfit in the directory', async () => {
    const people = await readDataFile<CatalogCharacter[]>('characters/characters.json')
    for (const person of people) {
      const { id, shipLocation } = person
      const choices = outfits({ id, role: shipLocation?.role, restricted: false, fr: false })
      expect(choices[0].key).toBe('ship')
      for (const choice of choices) {
        const root = choice.build()
        const bounds = new Box3().setFromObject(root)
        expect(bounds.isEmpty(), id + ' ' + choice.key).toBe(false)
        expect(Number.isFinite(bounds.max.y - bounds.min.y), id).toBe(true)
        disposeMeshes(root)
      }
    }
  }, 60000)
})
