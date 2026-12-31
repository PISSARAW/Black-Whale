import { expect, it, vi } from 'vitest'
import { HATSU_PROFILES } from '../nen/hatsuRegistry'
import { theShip } from './blueprint'
import { castInTour, EMPTY_WORLD, worksInTour } from './hatsu'
import type { CastContext } from './castAim'
import { TourCastController } from './pageCastController'
import { AIR_KEYS } from './pageCasting'
const ship = theShip()
const solid = ship.structures.find((s) => s.spaceId && ship.spaces.has(s.spaceId))!
const room = ship.spaces.get(solid.spaceId!)!
const remote = [...ship.spaces.values()].find((s) => s.id !== room.id)!
const rules = ['Garder le secret', 'Rester ici']
const base: CastContext = {
  ship,
  world: EMPTY_WORLD,
  activeKind: null,
  pages: null,
  hands: { first: 'sun', second: 'moon', third: 'sun' },
  position: solid.at,
  heading: 0,
  currentSpace: room,
  aimedAt: room,
  aimedSolidAt: solid,
}
function panel(context: CastContext) {
  const show = vi.fn(),
    goToSpace = vi.fn(),
    vowRules = vi.fn(() => rules)
  const controller = new TourCastController({
    read: () => context,
    isVision: () => true,
    updateHands: (h) => (context.hands = h),
    updateWorld: (w) => (context.world = w),
    updateReport: () => {},
    show,
    goToSpace,
    vowRules,
  })
  return { controller, show, goToSpace, vowRules }
}
const terrain = [
  { currentSpace: null, aimedAt: null, aimedSolidAt: null },
  { currentSpace: room, aimedAt: null, aimedSolidAt: null },
  { currentSpace: room, aimedAt: remote, aimedSolidAt: null },
  { currentSpace: room, aimedAt: room, aimedSolidAt: solid },
  { currentSpace: remote, aimedAt: room, aimedSolidAt: solid },
]
const worlds = [
  EMPTY_WORLD,
  { ...EMPTY_WORLD, forcedZetsu: 1 },
  { ...EMPTY_WORLD, solids: { [solid.id]: { bound: true } } },
  { ...EMPTY_WORLD, solids: { [solid.id]: { pocketed: true } } },
]
it.each(HATSU_PROFILES.filter(worksInTour))(
  '$id routes each gesture to the intended body, room or object',
  ({ kind }) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.37)
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    try {
      for (const scene of terrain)
        for (const world of worlds)
          for (const hand of ['first', 'second', 'third'] as const) {
            const ctx = { ...base, ...scene, activeKind: kind, world }
            const ui = panel(ctx)
            const report = ui.controller.castHand(hand)
            const targets = () => ({
              standingIn: scene.currentSpace?.id ?? null,
              targetId: scene.aimedAt?.id ?? scene.currentSpace?.id ?? null,
              targetSolidId: scene.aimedSolidAt?.id ?? null,
            })
            const gesture = () => ({
              mark:
                kind === 'polarity'
                  ? hand === 'second'
                    ? ('moon' as const)
                    : ('sun' as const)
                  : undefined,
              tune: kind === 'melody' ? AIR_KEYS[hand] : undefined,
              rules: kind === 'heart-vow' ? rules : undefined,
            })
            const expected = castInTour(world, kind, {
              ship,
              at: ctx.position,
              heading: 0,
              now: 1000,
              ...targets(),
              ...gesture(),
            })
            expect(report).toEqual(expected.report)
            expect(ui.show).toHaveBeenCalledWith(expected.report)
            expect(ctx.world).toEqual(expected.world)
            expect(ui.goToSpace).toHaveBeenCalledTimes(expected.travelTo ? 1 : 0)
            if (world.forcedZetsu) expect(report?.kind).toBe('in-forced-zetsu')
          }
    } finally {
      vi.restoreAllMocks()
    }
  },
)
it('the third gesture on the first bookmarked page advances that same palm', () => {
  const ctx: CastContext = { ...base, activeKind: 'bookmark', pages: ['polarity', 'clone'] }
  const { controller } = panel(ctx)
  expect(controller.castHand('third')).toMatchObject({ kind: 'marked', mark: 'sun' })
  expect(controller.castHand('first')).toMatchObject({ kind: 'marked', mark: 'moon' })
})
it.each(['first', 'second', 'third'] as const)(
  'requests the spoken rules of the selected page on %s',
  (hand) => {
    const ctx: CastContext = {
      ...base,
      activeKind: 'bookmark',
      pages: hand === 'second' ? ['clone', 'heart-vow'] : ['heart-vow', 'clone'],
    }
    const ui = panel(ctx)
    ui.controller.castHand(hand)
    expect(ui.vowRules).toHaveBeenCalledWith(room.id)
  },
)
