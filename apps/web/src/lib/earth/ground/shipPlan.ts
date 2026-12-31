import * as T from 'three'
import { spaceAt, theShip, type TierPlan } from '../../tour/blueprint'
import { distanceToBoundary, interiorPoint } from '../../tour/geometry'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import type { Point } from './metres'
import { smooth } from '../urban/approach'

export function nearestSpace(plan: TierPlan, p: Point) {
  const at: Vec2 = [p.x, p.z]
  const found = spaceAt(plan, at)
  if (found) return found
  let best = Infinity,
    space = plan.spaces[0]!
  for (const candidate of plan.spaces) {
    const d = distanceToBoundary(at, candidate.footprint)
    if (d < best) {
      best = d
      space = candidate
    }
  }
  return space
}
export function levels() {
  return [...theShip().plans.values()]
    .filter((p) => p.tier.kind === 'deck')
    .sort((a, b) => b.tier.elevation - a.tier.elevation)
}
function outline(c: CanvasRenderingContext2D, s: Space) {
  c.beginPath()
  for (const [x, z] of s.footprint) c.lineTo(x, z)
  c.closePath()
}
function label(c: CanvasRenderingContext2D, s: Space, fr: boolean) {
  const [x, z] = interiorPoint(s.footprint)
  const radius = distanceToBoundary([x, z], s.footprint)
  if (radius < 2.2) return
  const lines = (fr ? s.nameFr : s.name).split(' ')
  c.font = '600 ' + Math.min(3.6, radius * 0.66) + 'px system-ui'
  c.fillStyle = '#f6fafb'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const width =
    Math.max(...s.footprint.map((v) => v[0])) - Math.min(...s.footprint.map((v) => v[0]))
  const height =
    Math.max(...s.footprint.map((v) => v[1])) - Math.min(...s.footprint.map((v) => v[1]))
  c.save()
  c.translate(x, z)
  if (height > width * 1.6) c.rotate(-Math.PI / 2)
  c.fillText(lines.join(' '), 0, 0, Math.min(radius * 4, Math.max(width, height) * 0.85))
  c.restore()
}
function draw(c: CanvasRenderingContext2D, plan: TierPlan, fr: boolean) {
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, 3072, 1728)
  c.setTransform(9, 0, 0, 9, 1536, 864)
  c.lineWidth = 0.2
  c.strokeStyle = '#acc8d6'
  for (const s of plan.spaces) {
    outline(c, s)
    c.fillStyle = s.category === 'corridor' ? '#42617a' : s.openAir ? '#467f87' : '#1c394d'
    c.fill()
    c.stroke()
    label(c, s, fr)
  }
  c.lineWidth = 0.5
  c.strokeStyle = '#62dacc'
  for (const d of plan.doorways) {
    c.beginPath()
    c.moveTo(...d.start)
    c.lineTo(...d.end)
    c.stroke()
  }
  for (const link of theShip().links) {
    const here = plan.spaces.some((s) => s.id === link.from)
    if (!here && !plan.spaces.some((s) => s.id === link.to)) continue
    const [x, z] = here ? link.at : (link.atTo ?? link.at)
    c.fillStyle = '#ffcb70'
    c.beginPath()
    c.arc(x, z, 0.65, 0, 2 * Math.PI)
    c.fill()
  }
}
export function deckChart(scene: T.Scene) {
  const image = document.createElement('canvas')
  image.width = 3072
  image.height = 1728
  const texture = new T.CanvasTexture(image)
  texture.colorSpace = T.SRGBColorSpace
  const surface = new T.Mesh(
    new T.PlaneGeometry(image.width / 9, image.height / 9),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
    }),
  )
  surface.rotation.x = -Math.PI / 2
  surface.renderOrder = 100
  scene.add(surface)
  let current: TierPlan | undefined
  return {
    show(plan: TierPlan, h: number, fr: boolean) {
      surface.material.opacity = smooth(10, 26, h) * (1 - smooth(153, 260, h))
      surface.visible = surface.material.opacity > 0
      if (!surface.visible || current === plan) return
      current = plan
      draw(image.getContext('2d')!, plan, fr)
      texture.needsUpdate = true
    },
    dispose() {
      surface.removeFromParent()
      surface.geometry.dispose()
      surface.material.dispose()
      texture.dispose()
    },
  }
}
