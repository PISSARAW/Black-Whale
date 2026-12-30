import type { DisplayPresence, SceneCharacter } from '../workspaceTypes'
import type { Apparition } from '$lib/tour/apparitions'
export type TimelineItem = {
  chapter: { number: number }
  event: {
    id: string
    title: string
    sourceId?: string | null
    summary: string
    locationId: string | null
    occurredAtLabel?: string | null
  }
}
export type Venue = { id: string; name: string; slug: string; type: string }
export type Actor = DisplayPresence & {
  identity?: string
  slug?: string
  shown: Apparition | null
  active: boolean
  character?: string
  role?: string
}
export type Frame = {
  id: string
  chapter: number
  title: string
  hour: number
  locationId?: string | null
  slug?: string
  actors: Actor[]
  subjective: boolean
  nen: string | null
  source: string
  observerBody?: string
}
export function cast(options: {
  slugs: Record<string, string>
  presences: DisplayPresence[]
  avatars: Apparition[]
  cast: SceneCharacter[]
  identities: Map<string, string>
}): Actor[] {
  const appearances = new Map(options.avatars.map((a) => [a.id.slice(7), a]))
  const people = new Map(options.cast.map((c) => [c.bodyId, c]))
  return options.presences
    .map((p) => {
      const actor = people.get(p.entityId)
      return {
        ...p,
        slug: p.locationId ? options.slugs[p.locationId] : undefined,
        shown: appearances.get(p.entityId) ?? null,
        active: !!actor,
        identity: actor?.name,
        character: options.identities.get(p.entityId),
        role: actor?.participationType,
      }
    })
    .sort(
      (a, b) =>
        Number(b.active) - Number(a.active) ||
        Number(!!b.shown) - Number(!!a.shown) ||
        a.name.localeCompare(b.name),
    )
}
export type Mode = 'overview' | 'section' | 'scene' | 'multi' | 'walk' | 'compare'
export const cameras = ['director', 'eyes', 'shoulder', 'portrait', 'free'] as const
export type Camera = (typeof cameras)[number]
export type Rig = { yaw: number; pitch: number; scale: number; x: number; z: number }
export const neutral = (): Rig => ({ yaw: 0, pitch: 0, scale: 1, x: 0, z: 0 })
export type Shot = {
  event: string
  space?: string
  mode: 'overview' | 'scene' | 'multi'
  camera: Camera
  subjects: string[]
  rig: Rig
  end?: Rig
  duration: number
  observer: string
}
export type Alternate = {
  trip: import('./itinerary').Journey
  event: string
  actor: string
  location: Venue
  source: string
  summary: string
}
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export const smooth = (n: number) => n * n * (3 - 2 * n)
export function interpolate(start: Rig, end: Rig | undefined, progress: number) {
  if (!end) return start
  const t = smooth(clamp(progress, 0, 1))
  const mix = (key: keyof Rig) => start[key] + (end[key] - start[key]) * t
  return { yaw: mix('yaw'), pitch: mix('pitch'), scale: mix('scale'), x: mix('x'), z: mix('z') }
}
export function subjects(actors: Actor[], chosen: string[], count: number) {
  const ids = new Set(chosen.slice(0, count))
  const places = new Set(actors.filter((a) => ids.has(a.entityId)).map((a) => a.locationId))
  for (const p of actors) {
    if (ids.size >= count) break
    if (p.shown && !places.has(p.locationId)) {
      ids.add(p.entityId)
      places.add(p.locationId)
    }
  }
  for (const p of actors) {
    if (ids.size >= count) break
    if (p.shown) ids.add(p.entityId)
  }
  return [...ids]
}
