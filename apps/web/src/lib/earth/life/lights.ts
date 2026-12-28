import type { Atlas } from '../types'
import type { Project } from '../sphere'
import { smooth } from '../urban/approach'
import { climate } from '../ground/daylight'
import { region } from '../nature/region'
export function cities(atlas: Atlas) {
  const ids = new Set(atlas.directory?.filter((e) => e.kind === 'city').map((e) => e.id))
  return atlas.pins.filter((p) => ids.has(p.id) && p.survey?.precision !== 'unknown')
}
export function lights(atlas: Atlas) {
  const pins = cities(atlas),
    state = region(atlas)
  return (c: CanvasRenderingContext2D, project: Project, view: { zoom: number; time: number }) => {
    const weight = smooth(2, 7, view.zoom) * (1 - smooth(18, 30, view.zoom))
    if (!weight) return
    c.save()
    for (const pin of pins) {
      const p = project(pin.at)
      if (p.z <= 0) continue
      const { darkness, mist } = climate(view.time, pin.at, state)
      if (!darkness) continue
      c.globalAlpha = weight * darkness * (1 - 0.65 * mist)
      const radius = 3 + view.zoom * 0.42
      const light = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius)
      light.addColorStop(0, '#fff5b3')
      light.addColorStop(0.28, '#ffc075b8')
      light.addColorStop(1, '#ff934400')
      c.fillStyle = light
      c.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2)
    }
    c.restore()
  }
}
