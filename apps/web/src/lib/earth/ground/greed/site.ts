import { overview } from './overview'
import { Mesh, Quaternion, type Scene } from 'three'
import { SetPiece, hills, grove, lawn } from '../exam/kit'
import { water, ridge } from '../expedition/water'
import { sceneryView } from '../sceneryView'
import { models } from './models'
import { surface } from './surface'
import { interiors } from './rooms'
import { paths } from './paths'
import type { Original } from '../originals'
import { smooth } from '../../urban/approach'

type Place = keyof typeof models
// Local dimensions, eye position and heading in each atlas model.
type View = [x: number, z: number, yaw: number, look: number]
type Site = [Place, number, View]
const back = Math.PI
const sites: Record<number, Site> = {
  66: ['shore', 4, [-4, -2.9, 0.72, 0.1]],
  67: ['start', 2.3, [0, 3.8, back, -0.08]],
  68: ['antokiba', 2.7, [0, 21.1, back, -0.41]],
  69: ['rubicuta', 2.5, [-10, -1, 1.87, -0.16]],
  70: ['masadora', 3, [0, 10, back, -0.28]],
  71: ['badlands', 3, [0, 19, back, -0.15]],
  72: ['village', 2.4, [-2, 11, back, -0.17]],
  73: ['dorias', 2.7, [0, 17, back, -0.2]],
  74: ['aiai', 2.3, [0, 9, back, -0.43]],
  75: ['bunzen', 2.7, [0, 15, back, -0.1]],
  76: ['soufrabi', 3, [-20.5, 2.4, 1.9, -0.08]],
  77: ['lighthouse', 3, [-8.9, 6.6, 2.31, -0.46]],
  78: ['port', 2.6, [0, 14.4, back, -0.13]],
  79: ['elena', 3, [0, 5.2, back, -0.24]],
  80: ['limeiro', 3, [-3, 10.1, 3.05, -0.46]],
  81: ['castle', 2.6, [0, 13.8, back, -0.57]],
}
const levels: Partial<Record<Place, number>> = {
  shore: -0.02,
  soufrabi: -0.24,
  lighthouse: -0.023,
  port: -0.53,
  elena: -0.52,
}
function headland(p: SetPiece) {
  for (const s of [-1, 1])
    for (let i = 0; i < 18; i++) {
      const x = s * (50 + i * 3),
        z = 5 + Math.sin(i * 0.22) * 13
      p.add('leaf', [x, -3, z], { size: [10, 7 + i * 0.48, 9], color: 0x526557 })
      p.add('leaf', [x, 1 + i * 0.41, z], { size: [9, 4, 8], color: 0x416445 })
    }
  p.box([0, -1, -50], [115, 2, 61], 0x516753)
  grove(p, (_, z) => z > -26, 720)
}
function surround(p: SetPiece, name: Place, scale: number) {
  const sea = levels[name]
  if (sea !== undefined) {
    water(p, sea * scale)
    if (name === 'shore') headland(p)
    else ridge(p, 147)
    return
  }
  const dry = name === 'badlands'
  p.base(dry ? 0xcf976d : 0x779551, name === 'limeiro' ? -1 : -0.06, 480)
  if (dry) {
    ridge(p, 170)
    return
  }
  hills(p)
  if (name === 'start') lawn(p, (x, z) => Math.abs(x) < 10 && z < 32)
  const radius = name === 'castle' ? 50 : Math.min(66, scale * 23)
  grove(p, (x, z) => Math.hypot(x, z) < radius, 480)
}
export function greedSite(scene: Scene, id: number): Original {
  const [name, scale, [x, z, yaw, look]] = sites[id]!
  const p = new SetPiece()
  const root = models[name]()
  const { rooms, active } = interiors(name, root, scale)
  surround(p, name, scale)
  const top = surface(root)
  root.traverse((o) => {
    if (o instanceof Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  // Hide the sectioned roof at eye level, but retain the silhouette from above.
  const roof = root.getObjectByName('Toiture de la tour d’Elena')
  const height = paths[name]
  const ground = (u: number, v: number) => height(u, v, top(u, v))
  root.scale.multiplyScalar(scale)
  p.root.add(root)
  for (const room of rooms) p.root.add(room.root)
  p.floor = (u, v) => active(u)?.at(u, v) ?? ground(u / scale, v / scale) * scale
  p.limit = (u, v) => Number.isFinite(p.floor(u, v))
  p.mist = 215
  const view = sceneryView(scene, p, {
    source: 'greed-island/' + name,
    at: [x * scale, z * scale, yaw],
    look,
    extent: scale * 86,
  })
  const stops = rooms.map((r) => r.stop)
  if (name === 'start')
    stops.push({
      label: ['Meadow', 'Prairie'],
      x: 3.48 * scale,
      z: 17 * scale,
      yaw: back + 0.23,
      look: -0.25,
    })
  if (name === 'elena')
    stops.push({
      label: ['Terminal', 'Terminal'],
      x: 1.05 * scale,
      z: 0.12 * scale,
      yaw: back - 0.12,
      look: -0.04,
    })
  if (stops.length)
    view.stops = [
      {
        label: name === 'start' ? ['Reception', 'Accueil'] : ['Exterior', 'Extérieur'],
        x: x * scale,
        z: z * scale,
        yaw,
        look,
      },
      ...stops,
    ]
  const island = name === 'shore' ? overview(p.root, root) : undefined
  const orientation = new Quaternion()
  const frame = view.frame!
  view.frame = (camera, eye) => {
    const room = eye.height < 20 ? active(eye.x) : undefined
    root.visible = !room
    if (roof) roof.visible = eye.height > 20
    for (const r of rooms) r.root.visible = r === room
    const t = smooth(15, 35, eye.height)
    if (t > 0 && !island) {
      orientation.copy(camera.quaternion)
      camera.position.x *= 1 - t
      camera.position.z += (eye.height * 1.24 - camera.position.z) * t
      camera.lookAt(0, scale * (name === 'limeiro' ? 7 : 2), 0)
      camera.quaternion.slerp(orientation, 1 - t)
    }
    frame(camera, eye)
    island?.(camera, eye.height)
  }
  return view
}
