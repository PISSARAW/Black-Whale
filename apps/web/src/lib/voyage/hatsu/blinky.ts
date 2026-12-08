import type { Text } from './catalogueTypes'

const debris = {
  driftwood: {
    blockage: 0.37,
    label: ['Aspirer le morceau de bois', 'Vacuum the driftwood'] as Text,
  },
  rope: {
    blockage: 0.45,
    label: ['Aspirer le bout emmêlé', 'Vacuum the tangled line'] as Text,
  },
}
export type DebrisId = keyof typeof debris
export type BlinkyTarget = DebrisId | 'fish'
export const blinkyTargets = {
  driftwood: debris.driftwood.label,
  rope: debris.rope.label,
  fish: ['Viser le poisson', 'Aim at the fish'] as Text,
}
export const liveTarget: Text = [
  'Blinky ne peut pas aspirer le poisson vivant.',
  'Blinky cannot vacuum the living fish.',
]

export function createBlinkyIntake() {
  const remaining = new Set<DebrisId>(['driftwood', 'rope'])
  let draw: { id: DebrisId; started: number; until: number } | undefined

  return {
    start(id: BlinkyTarget, time: number) {
      if (id === 'fish' || draw || !remaining.has(id)) return
      draw = { id, started: time, until: time + 0.65 }
    },
    step(time: number) {
      if (!draw || time < draw.until) return
      remaining.delete(draw.id)
      draw = undefined
    },
    has: (id: DebrisId) => remaining.has(id),
    get draw() {
      return draw
    },
    get clear() {
      return remaining.size === 0
    },
    get intake() {
      return 1 - Array.from(remaining).reduce((total, id) => total + debris[id].blockage, 0)
    },
  }
}
