import * as T from 'three'
import type { HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import { filmActor } from '../../fighting-tserriednich-hisoka/actors'
import type { Point } from '../../../src/lib/scenery/princes/shots'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { box, cameraTrack, flat, receiveLight, stage, vec, type CameraMark } from '../stage'

export const ease = T.MathUtils.smoothstep
export const mix = T.MathUtils.lerp
export const gold = 0xcaa165
export const amber = 0xffc777
export type Actor = ReturnType<typeof filmActor>

export function oval(at: Point, size: Point, material: T.Material) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 24, 16), material)
  mesh.position.set(...at)
  mesh.scale.set(...size)
  return mesh
}

export function metal(color: number, shine = 0.35) {
  return new T.MeshStandardMaterial({ color, roughness: 0.46, metalness: shine })
}

export function light(scene: T.Scene, at: Point, color: number) {
  const lamp = new T.PointLight(color, 6, 20, 1.6)
  lamp.position.set(...at)
  scene.add(lamp)
  return lamp
}

export function dream(color = 0xe9bf9f, fog = 0x121019) {
  const scene = new T.Scene()
  scene.background = new T.Color(fog)
  scene.fog = new T.FogExp2(fog, 0.077)
  const key = new T.DirectionalLight(color, 2.15)
  key.position.set(-1.6, 2.9, 2.05)
  const rim = new T.DirectionalLight(0x9ab5d7, 1.1)
  rim.position.set(1.7, 2, -2.05)
  scene.add(key, rim, new T.HemisphereLight(0xaaa0ad, 0x2a2332, 0.44))
  return { scene, key, rim }
}

export function framed(
  scene: T.Scene,
  view: {
    marks: Point[]
    aims: Point[]
    lens: number
    up?: Point
    follow?: (mark: CameraMark, progress: number) => CameraMark
  },
  update: (t: number) => void,
) {
  const route = cameraTrack(view.marks, view.aims)
  return stage(
    scene,
    {
      camera: view.marks[0],
      target: view.aims[0],
      lens: view.lens,
      up: view.up,
      track(progress) {
        const mark = route(progress)
        return view.follow?.(mark, progress) ?? mark
      },
    },
    update,
  )
}

export function cast(
  scene: T.Scene,
  id: string,
  blocking: { at: Point; yaw?: number; room?: string; guard?: boolean; pose?: HumanPose },
) {
  const model = filmActor(id, scene, {
    room: blocking.room ?? 'opening-dream',
    guard: blocking.guard,
    pose: blocking.pose,
  })
  model.root.position.set(...blocking.at)
  model.root.rotation.y = blocking.yaw ?? 0
  model.play(0)
  receiveLight(model.root)
  return model
}

export function hand(
  model: Actor,
  side: 0 | 1,
  gesture: { to: Point; pose?: HumanHandPose; weight?: number },
) {
  const end = model.joints.hands[side]
  reachHumanLimb(
    { root: model.rig.arms[side], hinge: model.joints.elbows[side], end },
    vec(gesture.to),
    {
      pole: vec(gesture.to).add(new T.Vector3(side ? 0.6 : -0.6, -0.38, 0.08)),
      weight: gesture.weight ?? 1,
    },
  )
  humanHandRig(end)?.pose(gesture.pose ?? 'book')
  return end.getWorldPosition(new T.Vector3())
}

export function tube(path: Point[], look: { radius?: number; material?: T.Material } = {}) {
  const curve = new T.CatmullRomCurve3(path.map(vec))
  return new T.Mesh(
    new T.TubeGeometry(curve, Math.max(12, path.length * 4), look.radius ?? 0.012, 7),
    look.material ?? flat(gold),
  )
}

export function room(scene: T.Scene, options: { floor: number; wall: number; z?: number }) {
  const z = options.z ?? -3.2
  scene.add(box([14, 0.12, 14], [0, -0.06, 0], options.floor))
  scene.add(box([12, 4.5, 0.15], [0, 2.2, z], options.wall))
  for (let x = -6; x <= 6; x += 0.8) {
    scene.add(box([0.036, 4.5, 0.029], [x, 2.2, z + 0.08], 0x684d39))
  }
}

export function ring(
  radius: number,
  at: Point,
  look: { color?: number; thickness?: number; floor?: boolean } = {},
) {
  const mesh = new T.Mesh(
    new T.TorusGeometry(radius, look.thickness ?? 0.012, 9, 96),
    flat(look.color ?? gold),
  )
  mesh.position.set(...at)
  if (look.floor) mesh.rotation.x = -Math.PI / 2
  return mesh
}

export function motes(scene: T.Scene, color = 0xc2a27d) {
  const count = 70
  const coordinates = new Float32Array(count * 3)
  const geometry = new T.BufferGeometry()
  const position = new T.BufferAttribute(coordinates, 3)
  geometry.setAttribute('position', position)
  const cloud = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.017,
      color,
      transparent: true,
      opacity: 0.43,
      depthWrite: false,
    }),
  )
  cloud.frustumCulled = false
  scene.add(cloud)
  return (time: number) => {
    for (let i = 0; i < count; i++) {
      position.setXYZ(
        i,
        Math.sin(i * 123.27) * 4 + 0.12 * Math.sin(time + i),
        ((i * 0.71 + time * 0.15) % 4) - 0.75,
        Math.sin(i * 36.13) * 2.7,
      )
    }
    position.needsUpdate = true
  }
}

export function links(amount: number) {
  const material = metal(0xbcc9da, 0.64)
  const group = new T.Group()
  const pieces = Array.from({ length: amount }, () => {
    const link = new T.Mesh(new T.TorusGeometry(0.025, 0.0045, 6, 16), material)
    link.scale.y = 1.35
    group.add(link)
    return link
  })
  return {
    group,
    follow(top: T.Vector3, time: number) {
      pieces.forEach((link, index) => {
        const d = index / (amount - 1)
        link.position.set(
          top.x + Math.sin(time * 2.4 - d * 1.65) * d * 0.1,
          top.y - index * 0.048,
          top.z + Math.cos(time * 1.6) * d * 0.068,
        )
        link.rotation.set(
          0.16 * Math.sin(time + d),
          index % 2 ? Math.PI * 0.46 : 0.02,
          -0.18 * Math.sin(time * 2.4 - d),
        )
      })
    },
  }
}
