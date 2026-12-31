import type { Apparition } from './apparitions'
import type { Ship } from './blueprint'
import { standingSurface } from './standingSurface'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export const GRIMMEL_ARCHER_ID = 'cast:prince-halkenburg'
export const GRIMMEL_DRAW_SECONDS = 0.78
export const GRIMMEL_FLIGHT_SECONDS = 0.4
export const GRIMMEL_IMPACT_SECONDS = GRIMMEL_DRAW_SECONDS + GRIMMEL_FLIGHT_SECONDS

type BodyLocation = Pick<Apparition, 'spaceId' | 'tierId' | 'at' | 'y' | 'heading'>

export interface GrimmelPossession {
  body: Apparition
  formerBodies: readonly Apparition[]
}

export function grimmelArcher(location: BodyLocation): Apparition {
  return {
    ...location,
    id: GRIMMEL_ARCHER_ID,
    kind: 'avatar',
    size: 0.42,
    colour: 0xd9c589,
    stage: 0,
    hidden: false,
    human: { identity: 'prince-halkenburg', role: 'witness', dress: 'suit', pose: 'idle' },
  }
}

export function exchangeGrimmelBodies(
  possession: GrimmelPossession | null,
  origin: BodyLocation,
  target: Apparition,
): GrimmelPossession {
  const archer = possession?.body ?? grimmelArcher(origin)
  const former = {
    ...archer,
    ...origin,
    hidden: false,
    pick: false,
    human: { ...archer.human!, firstPerson: false, pose: 'fallen' as const, pace: undefined },
  }
  return { body: target, formerBodies: [...(possession?.formerBodies ?? []), former] }
}

export function grimmelBodyIsInCast(
  id: string,
  possession: GrimmelPossession | null,
  archerActive: boolean,
): boolean {
  if (possession) {
    return id !== possession.body.id && !possession.formerBodies.some((body) => body.id === id)
  }
  return !archerActive || id !== GRIMMEL_ARCHER_ID
}

export function grimmelFacing(from: Vec2, toward: Vec2): number {
  return Math.atan2(from[0] - toward[0], from[1] - toward[1])
}

const PRACTICE_ROOM = 'tier-1-royal-residential-sector-room-1009-living'
const BANQUET_HALL = 'tier-1-banquet-hall'

const practiceSetups = {
  practice: {
    spaceId: PRACTICE_ROOM,
    at: [0.08, -0.65] as Vec2,
    targetSpaceId: 'tier-1-royal-residential-sector-room-1009-entrance',
    targetAt: [0.08, -4.88] as Vec2,
    allyAt: [-1.25, 0.35] as Vec2,
  },
  banquet: {
    spaceId: BANQUET_HALL,
    at: [-1, 8.15] as Vec2,
    targetSpaceId: BANQUET_HALL,
    targetAt: [-1, 1.15] as Vec2,
    allyAt: [-3.34, 6.6] as Vec2,
  },
}

export function grimmelPracticeSetup(key: string | null) {
  return key === 'practice' || key === 'banquet' ? practiceSetups[key] : null
}

export function grimmelPracticeActors(
  ship: Ship,
  setup: NonNullable<ReturnType<typeof grimmelPracticeSetup>>,
): Apparition[] {
  const people = [
    {
      identity: 'balsamilco-might',
      spaceId: setup.targetSpaceId,
      at: setup.targetAt,
      dress: 'combat',
    },
    { identity: 'sumidori', spaceId: setup.spaceId, at: setup.allyAt, dress: 'suit' },
  ] as const
  return people.flatMap(({ identity, spaceId, at, dress }) => {
    const space = ship.spaces.get(spaceId)
    const plan = space && ship.plans.get(space.tierId)
    if (!space || !plan) return []
    return [
      {
        id: `cast:${identity}`,
        kind: 'avatar',
        spaceId,
        tierId: space.tierId,
        at,
        y: standingSurface(plan, at, space),
        heading: 0,
        size: 0.42,
        colour: 0xd9c589,
        stage: 0,
        hidden: false,
        human: { identity, role: 'guard', dress, pose: 'idle' },
      },
    ]
  })
}
