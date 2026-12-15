import { expect, it } from 'vitest'
import { deckOf, theShip, type TierPlan } from './blueprint'
import { MANGA_VIEWS } from './mangaViews'

function coverage(plans: TierPlan[]) {
  const spaces = plans.flatMap((plan) => plan.spaces)
  const ids = new Set(spaces.map((space) => space.id))
  const views = MANGA_VIEWS.filter((view) => ids.has(view.spaceId))
  return {
    plans: plans.length,
    spaces: spaces.length,
    doorways: plans.reduce((total, plan) => total + plan.doorways.length, 0),
    structures: plans.reduce((total, plan) => total + plan.structures.length, 0),
    panel: spaces.filter((space) => space.provenance === 'panel').length,
    views: views.length,
    framed: new Set(views.map((view) => view.spaceId)).size,
  }
}

it('attributes each walked space and inspection view to a deck and covers the pilot suite', () => {
  const ship = theShip()
  const plans = [...ship.plans.values()]
  const decks = [1, 2, 3, 4, 5].map((number) => {
    const members = plans.filter((plan) => {
      const id = deckOf(ship, plan.tier.id)?.id
      return id === 'tier-' + number || id?.startsWith('tier-' + number + '-')
    })
    return { deck: number, ...coverage(members) }
  })
  const pilot = coverage(plans.filter((plan) => plan.tier.id === 'interior-room-1014'))
  if (process.env.SHIP_AUDIT)
    process.stdout.write(JSON.stringify([...decks, { deck: 1014, ...pilot }], null, 2) + '\n')
  expect(decks.reduce((sum, deck) => sum + deck.spaces, 0)).toBe(ship.spaces.size)
  expect(decks.reduce((sum, deck) => sum + deck.views, 0)).toBe(MANGA_VIEWS.length)
  expect(pilot.spaces).toBeGreaterThan(0)
  expect(pilot.framed).toBe(pilot.spaces)
})
