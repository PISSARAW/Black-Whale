import type { Apparition } from './apparitions'
import type { Post } from './cast/types'
import type { Senses } from './cast/sensing'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { GUARDIAN_PRESENTATION } from './nenAppearance'
import { seedOf } from './cast/stations'

export interface Watch {
  at: Vec2
  strength: number
  remaining: number
}
export type Watches = Record<string, Watch>

/** One simulation beat. A body alone never identifies an aura. */
export function watchBeat(previous: Watches, sensed: Senses, at: Vec2): Watches {
  const next: Watches = {}
  for (const [id, watch] of Object.entries(previous)) {
    if (watch.remaining > 1) next[id] = { ...watch, remaining: watch.remaining - 1 }
  }
  for (const [id, kind] of Object.entries(sensed)) {
    const strength = Math.min(3, (previous[id]?.strength ?? 0) + (kind === 'body' ? 1 : 2))
    next[id] = { at: [...at], strength, remaining: 2 + strength * 2 }
  }
  return next
}

export function searchHeading(post: Post, watch: Watch | undefined, time: number) {
  if (!watch) return post.heading
  const dx = watch.at[0] - post.at[0],
    dz = watch.at[1] - post.at[1]
  return Math.atan2(dx, dz) + Math.sin(time * 1.6) * 0.12 * watch.strength
}

export function guardianWatch(
  actor: Apparition,
  visitor: { at: Vec2; room: string | null; raised: boolean; concealed: boolean },
  time: number,
): Apparition {
  if (actor.spaceId !== visitor.room) return actor
  const anchor = GUARDIAN_PRESENTATION[actor.kind]?.anchor
  if (!anchor || anchor === 'shoulders') return actor
  const offset = seedOf(actor.id) % 31
  const dx = visitor.at[0] - actor.at[0],
    dz = visitor.at[1] - actor.at[1]
  const attentive = visitor.raised && !visitor.concealed && Math.hypot(dx, dz) < 5 + actor.size * 3
  const sweep = Math.sin(time * 0.32 + offset)
  const heading = attentive ? Math.atan2(dx, dz) : (actor.heading ?? 0) + sweep * 0.45
  const lift = anchor === 'hover' ? 0.06 * (1 + Math.sin(time * 0.9 + offset)) : 0
  return { ...actor, heading, y: actor.y + lift }
}

export function auraPower(reserve: number, seconds: number, calm: boolean) {
  const level = Math.min(1, Math.max(0, reserve / 100))
  const wave = calm
    ? 0
    : Math.sin(seconds * 2.7) * 0.04 + Math.sin(seconds * 6.3) * (1 - level) * 0.07
  return 0.4 + level * 0.4 + wave
}

/** Shortest turn across the -π / π seam, independent of render rate. */
export function turnGuardian(current: number, target: number, delta: number) {
  const diff = target - current
  return (
    current + Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-5 * Math.max(0, delta)))
  )
}
