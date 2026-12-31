import { removeGumLinks } from './bungeeNetwork'
import { arenaObjects } from './arenaActions'
import { damageArenaObject } from './arenaSimulation'
import { otherSide } from './frameData'
import type { FightState, FightImpact, ArcadeFighter } from './types'

/** One swept contact per new impact. A solid surface absorbs displacement, never adds a hit. */
export function resolveTerrainImpact(before: FightState, after: FightState): FightState {
  const hit = freshContact(before, after)
  if (!hit) return after
  const side = otherSide(hit.attacker)
  const actor = after[side]
  const start = before[side].x
  const surface = firstSurface(after, actor, start)
  if (!surface) return after
  const { entry, edge, direction } = surface
  const force = impactLoad(hit)
  const world = force ? damageArenaObject(after, entry.id, force) : after
  if (force >= entry.health) return releaseBrokenCover(world, entry.id)
  const bounce = force ? Math.min(1.6, Math.abs(actor.x - edge) * 0.45, Math.abs(edge - start)) : 0
  return {
    ...world,
    [side]: { ...actor, x: edge - direction * bounce },
    impact: force ? { ...hit, wallSplat: true } : hit,
  }
}
function impactLoad(hit: FightImpact) {
  if (hit.blocked || hit.damage <= 0 || !(hit.knockdown || hit.counterHit || hit.wallSplat))
    return 0
  return Math.max(1, Math.round(hit.damage * 0.6))
}
function firstSurface(state: FightState, actor: ArcadeFighter, start: number) {
  if (actor.hanzoProjection || actor.x === start) return
  const direction = Math.sign(actor.x - start)
  return arenaObjects(state)
    .filter((e) => e.kind === 'crate' && actor.y < e.y + e.arena!.height && actor.y + 16 > e.y)
    .map((entry) => ({ entry, direction, edge: entry.x - direction * (entry.arena!.width + 2.5) }))
    .filter(({ edge }) => (edge - start) * direction >= 0 && (actor.x - edge) * direction > 0)
    .sort((a, b) => (a.edge - b.edge) * direction)[0]
}

function freshContact(before: FightState, after: FightState) {
  if (!after.environment.immersive || !after.arena) return
  const hit = after.impact
  if (!hit || hit.sequence === before.impact?.sequence) return
  if (hit.avoided || hit.parried || hit.invulnerable) return
  return hit
}

function releaseBrokenCover(state: FightState, id: string) {
  const arena = state.arena!
  const tether = { ...arena.tether }
  for (const side of ['player', 'opponent'] as const) {
    if (tether[side]?.objectId === id) delete tether[side]
  }
  return removeGumLinks(
    { ...state, arena: { ...arena, tether } },
    (link) => link.target.kind === 'entity' && link.target.id === id,
  )
}
