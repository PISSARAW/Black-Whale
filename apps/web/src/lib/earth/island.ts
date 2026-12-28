import { smooth } from './urban/approach'
import type { Atlas } from './types'
import type { Project } from './sphere'

// Illustrative roads follow the same projected points as the town labels.
export const roads = [
  [78, 67, 68, 71, 70, 69, 78],
  [69, 79, 72, 73, 74, 75, 70, 72],
  [75, 76, 77, 80, 75],
  [68, 81, 80, 71],
  [69, 71],
]
export function islandRoads(atlas: Atlas) {
  const pins = atlas.pins.filter((p) => p.island)
  return (ctx: CanvasRenderingContext2D, project: Project, zoom: number) => {
    if (!pins.length) return
    const start = atlas.outer ? 22 : 14
    const opacity = smooth(start, start + 6, zoom)
    if (!opacity) return
    const points = new Map(pins.map((p) => [Number(p.id.slice(3)), project(p.at)]))
    if (points.get(70)!.z <= 0) return
    ctx.save()
    ctx.globalAlpha = opacity
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (const chain of roads) {
      const first = points.get(chain[0]!)!
      ctx.moveTo(first.x, first.y)
      for (const id of chain.slice(1)) {
        const p = points.get(id)!
        ctx.lineTo(p.x, p.y)
      }
    }
    ctx.lineWidth = 4
    ctx.strokeStyle = '#44372399'
    ctx.stroke()
    ctx.lineWidth = 1.7
    ctx.strokeStyle = '#f6d29b'
    ctx.stroke()
    for (const p of points.values()) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#ffe2a1'
      ctx.fill()
      ctx.strokeStyle = '#463621'
      ctx.stroke()
    }
    ctx.restore()
  }
}
