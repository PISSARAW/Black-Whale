import { describe, expect, it } from 'vitest'
import { catalogue, featuredChapters, matches, ready, stretch } from './catalogue'
import { exercises } from './exercises'

const gum = {
  id: 'bungee-gum',
  name: 'Bungee Gum',
  category: 'transmuter',
  owner: 'hisoka',
  description: 'Hisoka gives his aura the elasticity of rubber.',
  sources: [39, 55, 62, 176, 357],
  canonStatus: 'canon',
}

describe('ability archive', () => {
  it('finds a localized profile by accentless text, source and rule', () => {
    const [power] = catalogue({ abilities: [gum], spoilerLimit: null }, 'fr')
    const filters = { category: 'Transformation', owner: power!.owner, query: 'retracte 62 hisoka' }
    expect(matches(power!, filters)).toBe(true)
    expect(matches(power!, { ...filters, owner: 'Kurapika' })).toBe(false)
    expect(featuredChapters(power!)).toEqual([55, 62, 357])
  })

  it('does not reintroduce a profile, scene, or searchable facts after masking', () => {
    const masked = { ...gum, category: 'unknown', owner: undefined, description: '', sources: [39] }
    const [power] = catalogue({ abilities: [masked], spoilerLimit: 39 }, 'fr')
    expect(power!.scene).toBeUndefined()
    expect(power!.profile).toBeNull()
    expect(power!.search).not.toContain('hisoka')
    expect(featuredChapters(power!)).toEqual([39])
  })

  it('keeps the strand intact at 10 m and resets the broken strand on reattachment', () => {
    const cast = ready()
    cast.metres = stretch(10)
    expect(exercises['bungee-gum'](cast, 0, 0).label[0]).toBe('Rétracter')
    cast.metres = stretch(10.1)
    const broken = exercises['bungee-gum'](cast, 0, 0)
    expect(broken.label[0]).toBe('Rattacher')
    broken.run()
    expect(cast).toEqual(ready())
  })

  it('cycles through a finite set of victims and restores the eaten words', () => {
    const cast = ready()
    const spread = () => exercises.contagion(cast, 2, 0).run()
    spread()
    expect(cast.count).toBe(2)
    spread()
    expect(cast.count).toBe(1)
    exercises['indoor-fish'](cast, 0, 3).run()
    expect(cast.count).toBe(0)
  })
})
