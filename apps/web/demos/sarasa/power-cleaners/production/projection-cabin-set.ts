import * as T from 'three'
import { buildShip, ceilingOf, floorOf } from '../../../../src/lib/tour/blueprint'
import { wallSegments } from '../../../../src/lib/tour/geometry-doors'
import { sourceBoundBoundsOf } from '../../../../src/lib/tour/sourceBoundInteriorContext'
import { buildSourceBoundInteriorDetails } from '../../../../src/lib/tour/sourceBoundInteriorView'
import { sourceBoundStyleFor } from '../../../../src/lib/tour/sourceBoundInteriorStyles'

const cabinId = 'tier-5-standard-cabins-cabin-1'

export function box(size: T.Vector3Tuple, at: T.Vector3Tuple, material: T.Material) {
  const mesh = new T.Mesh(new T.BoxGeometry(...size), material)
  mesh.position.set(...at)
  return mesh
}

const paint = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.79 })

function label() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 132
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#212d37'
  ctx.fillRect(0, 0, 512, 132)
  ctx.strokeStyle = '#a1a5a3'
  ctx.lineWidth = 3
  ctx.strokeRect(7, 7, 498, 118)
  ctx.font = 'bold 45px sans-serif'
  ctx.fillStyle = '#e0ded1'
  ctx.fillText('BLACK WHALE 01', 26, 55)
  ctx.font = '28px sans-serif'
  ctx.fillText('TIER 5  ·  FORWARD CABINS', 26, 100)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const plate = new T.Mesh(
    new T.PlaneGeometry(1.26, 0.325),
    new T.MeshBasicMaterial({ map: texture }),
  )
  plate.position.set(-1.25, 2.1, -2.925)
  return plate
}

export function cabinSet(scene: T.Scene) {
  const plan = buildShip().plans.get('interior-tier5-standard-cabins')!
  const space = plan.spaces.find(({ id }) => id === cabinId)!
  const style = sourceBoundStyleFor(space.locationId!)!
  const { centreX, centreZ } = sourceBoundBoundsOf(space)
  const floor = floorOf(space, plan.tier)
  const ceiling = ceilingOf(space, plan.tier)
  const installed = buildSourceBoundInteriorDetails({
    THREE: T,
    plan,
    spaceId: cabinId,
    reveal: false,
  })!
  installed.position.set(-centreX, -floor, -centreZ)
  const wall = paint(style.wall)
  for (const { start, end } of wallSegments(space, plan.doorways)) {
    const length = Math.hypot(end[0] - start[0], end[1] - start[1])
    const panel = box(
      [length, ceiling, 0.108],
      [(start[0] + end[0]) / 2 - centreX, ceiling / 2, (start[1] + end[1]) / 2 - centreZ],
      wall,
    )
    panel.rotation.y = -Math.atan2(end[1] - start[1], end[0] - start[0])
    scene.add(panel)
  }
  const metal = paint(style.metal)
  const darker = paint(style.ceiling)
  scene.add(
    installed,
    label(),
    box([0.038, 0.09, 5.94], [-2.937, 2.43, 0], darker),
    box([5.96, 0.1, 0.1], [0, 2.46, -2.933], metal),
  )
  for (const x of [-2.05, 0, 2.07]) {
    scene.add(box([0.032, 2.9, 0.044], [x, 1.48, -2.937], metal))
  }
}

export function tvSet(scene: T.Scene, texture: T.Texture) {
  const set = new T.Group()
  set.position.set(2.62, 1.35, -1.37)
  set.rotation.y = -Math.PI / 2 + 0.22
  const dark = paint(0x272b35)
  set.add(box([1.59, 0.97, 0.15], [0, 0, -0.025], dark))
  const display = new T.Mesh(
    new T.PlaneGeometry(1.43, (1.43 * 9) / 16),
    new T.MeshBasicMaterial({ map: texture, toneMapped: false }),
  )
  display.position.set(0, 0.028, 0.054)
  set.add(
    display,
    box(
      [0.028, 0.014, 0.011],
      [0.668, -0.414, 0.057],
      new T.MeshBasicMaterial({ color: 0x649698 }),
    ),
  )
  scene.add(set, box([0.31, 0.26, 0.34], [2.83, 1.35, -1.37], dark))
  return display
}
