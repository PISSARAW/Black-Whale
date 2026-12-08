import * as T from 'three'
import { box } from '../stage'
import { eyeJar } from '../scarletCollection'
import { cast, dream, ease, framed, hand, light, metal, motes, ring, room } from './sets'

function glass() {
  const prop = new T.Group()
  const clear = new T.MeshPhongMaterial({
    color: 0xbad2e5,
    transparent: true,
    opacity: 0.37,
    side: T.DoubleSide,
    shininess: 85,
    depthWrite: false,
  })
  const profile = [
    [0.074, 0],
    [0.052, 0.008],
    [0.013, 0.018],
    [0.011, 0.133],
    [0.049, 0.153],
    [0.075, 0.216],
    [0.073, 0.267],
    [0.071, 0.279],
  ].map(([r, y]) => new T.Vector2(r, y))
  prop.add(new T.Mesh(new T.LatheGeometry(profile, 32), clear))
  const wine = new T.Mesh(new T.CylinderGeometry(0.067, 0.038, 0.053, 24), metal(0x711829, 0.15))
  wine.position.y = 0.185
  prop.add(wine, ring(0.074, [0, 0.275, 0], { floor: true, thickness: 0.002, color: 0xbacada }))
  return prop
}

export function aheadOfGlass() {
  const { scene, key } = dream(0xe4b199, 0x15151d)
  key.intensity = 1.38
  room(scene, { floor: 0x372b33, wall: 0x39313a, z: -1.84 })
  const prince = cast(scene, 'prince-tserriednich', { at: [-0.29, 0, -0.52], yaw: 0.93 })
  const held = glass(),
    warning = glass()
  warning.position.set(0.66, 1.26, -0.95)
  warning.scale.setScalar(1.09)
  scene.add(held, warning)
  for (const z of [-0.99, -0.48, 0.06]) {
    const pane = box([0.009, 2.1, 1.26], [1, 0.99, z], 0x769db0)
    pane.rotation.y = 0.22
    const glaze = new T.MeshBasicMaterial({
      color: 0x8db0bd,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
    })
    const surface = new T.Mesh(pane.geometry, glaze)
    surface.position.copy(pane.position)
    surface.rotation.copy(pane.rotation)
    scene.add(surface)
  }
  for (const [x, z] of [
    [-1.11, 0.58],
    [-0.81, 0.2],
    [1.39, -0.63],
    [1.73, -0.84],
  ]) {
    const jar = eyeJar([x, 1.22, z])
    jar.scale.setScalar(0.81)
    scene.add(jar)
  }
  scene.add(box([3.44, 0.08, 0.54], [0.06, 0.9, -0.45], 0x433338))
  const shards = Array.from({ length: 29 }, (_, i) => {
    const g = new T.BufferGeometry()
    const l = 0.03 + (i % 6) * 0.008
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute([-0.021, 0, 0, 0.027, 0.014, 0, 0.011, l, 0], 3),
    )
    g.computeVertexNormals()
    const fragment = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        color: i % 4 === 0 ? 0xcfaf91 : 0x7d99b3,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.64,
      }),
    )
    scene.add(fragment)
    return fragment
  })
  const dust = motes(scene, 0x939caa)
  return framed(
    scene,
    {
      marks: [
        [-1.0, 1.37, 1.76],
        [-0.48, 1.54, 1.54],
        [0.33, 1.45, 1.31],
        [0.92, 1.34, 1.24],
      ],
      aims: [
        [-0.39, 1.54, -0.18],
        [0.08, 1.61, -0.41],
        [0.36, 1.59, -0.57],
        [0.6, 1.44, -0.91],
      ],
      lens: 30,
      follow(mark, progress) {
        const pour = ease(progress, 0.11, 0.39)
        const fracture = ease(progress, 0.41, 0.76)
        const glassEdge = held.position.clone().add(new T.Vector3(0, 0.18, 0))
        const flash = shards[14].position.clone()
        const point = glassEdge.lerp(flash, fracture * 0.9)
        mark.aim.lerp(point, 0.67 * pour)
        mark.at.x += 0.24 * fracture
        return mark
      },
    },
    (t) => {
      const lift = ease(t, 0.25, 2.14),
        split = ease(t, 2.38, 4.55)
      prince.play(t)
      prince.rig.head.rotation.y += 0.21 * ease(t, 0.78, 3.8)
      const wrist = hand(prince, 1, {
        to: [0.11 + 0.1 * lift, 1.23 + 0.14 * lift, -0.13],
        pose: 'fist',
      })
      held.position.copy(wrist).add(new T.Vector3(0.05, -0.03, 0.05))
      held.rotation.z = 0.1 + 0.14 * lift
      warning.rotation.z = -0.12 * lift
      warning.visible = t < 2.66
      shards.forEach((shard, i) => {
        const a = i * 2.39
        shard.visible = t >= 2.66
        shard.position.set(
          0.65 + Math.cos(a) * (0.059 + 0.51 * split),
          1.43 + Math.sin(a) * (0.15 + 0.5 * split) - 0.16 * split ** 2,
          -0.89 + split * (0.12 + (i % 7) * 0.09),
        )
        shard.rotation.set(t * 1.5 + i, t * 0.67 - i, t * 2.4 + i * 0.06)
      })
      dust(t)
    },
  )
}

export function corridor(scene: T.Scene, palette: { wall: number; light: number; inset?: number }) {
  const lamps: T.Mesh<T.BoxGeometry, T.MeshStandardMaterial>[] = []
  const width = palette.inset ?? 1.86
  scene.add(box([width * 2, 0.09, 21], [0, -0.06, -6.5], 0x242532))
  for (const side of [-1, 1]) {
    scene.add(box([0.14, 3, 21], [side * width, 1.5, -6.5], palette.wall))
    for (let i = 0; i < 8; i++) {
      const z = 1.05 - i * 2.03
      scene.add(box([0.11, 3.04, 0.15], [side * (width - 0.105), 1.5, z], 0x3e3341))
      const lamp = box([0.04, 0.66, 0.095], [side * (width - 0.21), 2.22, z - 0.22], palette.light)
      lamp.material.emissive.setHex(palette.light)
      lamp.material.emissiveIntensity = 0.7
      scene.add(lamp)
      lamps.push(lamp)
    }
  }
  return lamps
}

export function ivoryCard() {
  const card = new T.Group()
  card.add(box([0.173, 0.251, 0.008], [0, 0, 0], 0xe9d5af))
  return card
}
