import type { Stop } from './model'
import type { Point } from './projection'

export type Walk = { from: Point; to: Point; length: number; start: number }
export type Leg = { parts: Walk[]; length: number; duration: number; next?: Stop }
export function walkBetween(current: Stop | undefined, next: Stop | undefined): Leg {
  const parts: Walk[] = []
  let length = 0
  if (current && next && connected(current, next)) {
    for (const [i, to] of next.via.entries()) {
      const from = next.via[i - 1]
      if (!from) continue
      const metres = 0.35 * Math.hypot(to.x - from.x, to.y - from.y)
      if (metres < 0.001) continue
      parts.push({ from, to, start: length, length: metres })
      length += metres
    }
  }
  // The timeline compresses a walk. Keep sufficient time to read each stop.
  const duration = length ? Math.max(3, length / 1.65) + 1.2 : 2.6
  return { parts, length, duration, next }
}

function connected(from: Stop, to: Stop) {
  return (
    from.id === to.id && from.order + 1 === to.order && !!from.pin && from.pin.deck === to.pin?.deck
  )
}

export function position(leg: Leg, distance: number) {
  const at = Math.min(leg.length, Math.max(0, distance))
  const part = leg.parts.find((p) => p.start + p.length >= at) ?? leg.parts.at(-1)
  if (!part) return null
  const t = (at - part.start) / part.length
  return {
    x: part.from.x + (part.to.x - part.from.x) * t,
    y: part.from.y + (part.to.y - part.from.y) * t,
  }
}

export function travelDistance(leg: Leg, progress: number) {
  const run = leg.duration - 1.2
  const t = Math.max(0, Math.min(run, progress * leg.duration - 0.6))
  const ramp = 0.35
  const edge = (x: number) => (x * x) / (2 * ramp)
  if (t < ramp) return (leg.length * edge(t)) / (run - ramp)
  if (run - t < ramp) return leg.length * (1 - edge(run - t) / (run - ramp))
  return (leg.length * (t - ramp / 2)) / (run - ramp)
}

export function heading(leg: Leg, distance: number, smoothing: number) {
  const a = position(leg, distance - smoothing * 0.38)
  const b = position(leg, distance + smoothing)
  return a && b ? Math.atan2(b.x - a.x, b.y - a.y) : 0
}

export function shortestTurn(from: number, to: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

export function playClock(
  timing: { duration: number; speed: number; progress: number },
  advance: (progress: number) => void,
) {
  let frame = 0,
    previous = performance.now()
  let elapsed = timing.progress * timing.duration
  function tick(now: number) {
    const seconds = Math.max(0, Math.min(0.12, (now - previous) / 1000))
    previous = now
    if (!document.hidden) elapsed += seconds * timing.speed
    const progress = Math.min(1, elapsed / timing.duration)
    advance(progress)
    if (progress < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}
