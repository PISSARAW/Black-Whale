import { shortcutKey } from '$lib/tour/shortcutKey'
import { TOUR_SECRETS } from '$lib/tour/tourSecrets'
import { secrets } from './secrets'
import { describe, expect, it } from 'vitest'
import { blueprint, theShip } from '$lib/tour/blueprint'
import { findPlaces } from '$lib/tour/search'
import { TSERRIEDNICH_ROUTE } from '$lib/tour/tserriednichRoute'
import { routeStops } from './route'
import { arabicName } from './names'
import { isArabicWalk, walkLink } from './path'
import { arabicMessages } from './arabic'
import { reroute } from '../../../hooks'

describe('Arabic walk', () => {
  it('runs the same scene without claiming unrelated language routes', () => {
    const url = new URL('https://exploreblackwhale.com/ar/tour?world=free&space=room')
    expect(reroute({ url } as never)).toBe('/tour')
    expect(walkLink('/tour' + url.search)).toBe(url.pathname + url.search)
    for (const path of [
      '/ar/black-whale/tour',
      '/ar/tour/modes',
      '/tourism',
      '/fr/tour',
      '/tour/sources',
    ]) {
      expect(isArabicWalk(path)).toBe(false)
      expect(walkLink(path)).toBe(path)
    }
  })
  it('names every level, space and object, including serial numbers', () => {
    const invalid = [...blueprint.tiers, ...blueprint.spaces, ...blueprint.structures].filter(
      ({ name }) => {
        const label = arabicName(name)
        return (
          !/\p{Script=Arabic}/u.test(label) ||
          /[a-z#]/i.test(label) ||
          String(name.match(/\d+/g)) !== String(label.match(/\d+/g))
        )
      },
    )
    expect(invalid.map((x) => x.name)).toEqual([])
  })
  it('finds the apartment kitchen using harakat and Eastern Arabic digits', () => {
    const ship = theShip()
    const words = {
      nameOf: ({ name }: { name: string }) => arabicName(name),
      sourceOf: ({ source }: { source: string }) => source,
      insideOf: arabicMessages.tour.insideOf,
    }
    const results = findPlaces(ship, words, { text: 'مَطْبَخ ١٠٠٤' })
    expect(results.shown[0]?.label).toContain('المطبخ — 1004')
    expect(findPlaces(ship, words, { text: 'ممر الملكات' }).shown.length).toBeGreaterThan(0)
  })
  it('has a title and instructions for every guided stop', () => {
    for (const step of TSERRIEDNICH_ROUTE)
      expect(routeStops[step.id]).toEqual([
        expect.stringMatching(/\p{Script=Arabic}/u),
        expect.stringMatching(/\p{Script=Arabic}/u),
      ])
  })
})

it('supports Arabic keyboard layouts without remapping Latin layouts', () => {
  expect(shortcutKey({ key: 'ن', code: 'KeyK' })).toBe('k')
  expect(shortcutKey({ key: 'ة', code: 'KeyM' })).toBe('m')
  expect(shortcutKey({ key: 'A', code: 'KeyQ' })).toBe('a')
})
it('includes every secret caption', () => {
  for (const secret of TOUR_SECRETS) expect(secrets[secret.id]).toHaveLength(2)
})
