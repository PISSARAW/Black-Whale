import { get } from 'svelte/store'
import { traffic } from '../ground/traffic'
import { scale } from '../ground/metres'
import { project } from '../urban/draw'
import { side } from '../urban/site'
import type { LocatedCity } from '../urban/cache'
import { climate } from '../ground/daylight'
import { seconds } from './clock'
import { settings } from './settings'
export function activity(city: LocatedCity) {
  const agents = traffic(city),
    anchor = city.anchor
  const state = settings(anchor?.region)
  function dot(c: CanvasRenderingContext2D, p: { x: number; z: number; color: string }, r: number) {
    const x = p.x / scale,
      y = p.z / scale
    const h = city.s.relief[Math.round(x) + side * Math.round(y)] ?? 0
    const [a, b] = project(x, y, Math.max(0, h))
    c.fillStyle = p.color
    c.beginPath()
    c.arc(a, b, r, 0, Math.PI * 2)
    c.fill()
  }
  return (c: CanvasRenderingContext2D, zoom: number) => {
    if (!anchor) return
    const t = seconds(anchor.region, 0)
    const { mist, darkness } = climate(t, anchor.at, anchor.region)
    c.save()
    c.fillStyle = 'rgba(6,16,45,' + darkness * 0.55 + ')'
    c.fillRect(-1600, -1600, 3200, 3200)
    if (get(state).activity) {
      const frame = agents(t)
      if (zoom >= 1.5) for (const p of frame.walkers) dot(c, p, 1.25)
      for (const v of frame.vehicles) dot(c, v, v.bus ? 3.5 : 2.4)
    }
    c.fillStyle = 'rgba(202,225,230,' + mist * 0.3 + ')'
    c.fillRect(-1600, -1600, 3200, 3200)
    c.restore()
  }
}
