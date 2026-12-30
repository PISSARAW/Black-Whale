import { cameras, clamp, neutral, type Rig, type Shot, type Camera } from './model'
export const maxShots = 24
const safe = (n: unknown, d: number, b: number) =>
  typeof n === 'number' && Number.isFinite(n) ? clamp(n, -b, b) : d
export function readRig(input?: Partial<Rig> | null): Rig {
  if (!input) return neutral()
  return {
    yaw: safe(input.yaw, 0, 100),
    pitch: safe(input.pitch, 0, 1.3),
    scale: Math.max(0.35, safe(input.scale, 1, 6)),
    x: safe(input.x, 0, 100),
    z: safe(input.z, 0, 100),
  }
}
export function readCamera(name: unknown): Camera {
  return cameras.find((k) => k === name) ?? 'director'
}
export type Allow = {
  spaces?: Set<string>
  events: Set<string>
  actors: Set<string>
  observers: Set<string>
}
function permitted(row: Shot, allow: Allow) {
  if (row.observer !== 'canon' && !allow.observers.has(row.observer)) return false
  if (row.space && (row.observer !== 'canon' || !allow.spaces?.has(row.space))) return false
  if (!row.subjects.every((id) => allow.actors.has(id))) return false
  return true
}
function unpack(row: Shot, allow: Allow): Shot[] {
  if (!row || !allow.events.has(row.event) || !Array.isArray(row.subjects)) return []
  if (!permitted(row, allow)) return []
  return [
    {
      event: row.event,
      space: row.space || undefined,
      observer: row.observer,
      mode: row.mode === 'multi' || row.mode === 'overview' ? row.mode : 'scene',
      camera: readCamera(row.camera),
      subjects: [...new Set(row.subjects)].slice(0, 4),
      rig: readRig(row.rig),
      end: row.end ? readRig(row.end) : undefined,
      duration: Math.max(1, safe(row.duration, 4, 30)),
    },
  ]
}
export function parseShots(raw: string | null, allow: Allow): Shot[] {
  if (!raw || raw.length > 48000) return []
  try {
    const rows = JSON.parse(raw)
    return Array.isArray(rows) ? rows.slice(0, maxShots).flatMap((r) => unpack(r, allow)) : []
  } catch {
    return []
  }
}
export function nextBeat(
  index: number,
  dir: number,
  range: { first: number; last: number; loop: boolean },
) {
  const next = index + dir
  if (next > range.last) return range.loop ? range.first : null
  if (next < range.first) return range.loop ? range.last : null
  return next
}
