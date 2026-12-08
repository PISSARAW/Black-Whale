import * as THREE from 'three'
import { ease } from './cast'
import { v } from './escapeCamera'
import { air, attack, grille, plug, speaker, wire } from './steelSoundScore.json'

export const microphoneAt = v(1.46, 2.89, 25.64)
export const speakerAt = v(114.46, 2.64, 0.61)
export const conductor = new THREE.CatmullRomCurve3([
  microphoneAt.clone(),
  v(1.8, 2.89, 25.64),
  v(3.2, 3.16, 24.85),
  v(7.8, 3.55, 20.84),
  v(13.1, 3.54, 20.35),
  v(22.6, 3.52, 20.14),
  v(34.0, 3.62, 19.95),
  v(46, 3.53, 18.2),
  v(63.3, 3.5, 15.3),
  v(78, 3.31, 10.6),
  v(93, 3.4, 7.0),
  v(103.15, 3.31, 4.19),
  v(109.13, 3.2, 3.65),
  v(113.65, 2.79, 2.64),
  v(114.46, 2.64, 1.52),
  speakerAt.clone(),
])
conductor.arcLengthDivisions = 900

const up = v(0, 1, 0)
const normal = v(0, 0, 1)
const steel = new THREE.MeshStandardMaterial({ color: 0x3c4a59, metalness: 0.42, roughness: 0.39 })
const brass = new THREE.MeshStandardMaterial({ color: 0xb29364, metalness: 0.36, roughness: 0.41 })
const matte = new THREE.MeshStandardMaterial({ color: 0x202631, metalness: 0.18, roughness: 0.65 })

function bars({ radius, count, depth }: { radius: number; count: number; depth: number }) {
  const root = new THREE.Group()
  const stock = new THREE.BoxGeometry(radius * 2, depth, depth)
  const first = -(count - 1) * 0.5
  for (let i = 0; i < count; i++) {
    const offset = ((first + i) * radius) / (count * 0.55)
    const cross = new THREE.Mesh(stock, steel)
    const upright = new THREE.Mesh(stock, steel)
    cross.position.y = offset
    upright.rotation.z = Math.PI / 2
    upright.position.x = offset
    root.add(cross, upright)
  }
  return root
}

function pickup(scene: THREE.Scene) {
  const group = new THREE.Group()
  group.position.copy(microphoneAt)
  group.rotation.y = -Math.PI / 2
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.092, 0.25, 28, 1, true), matte)
  shell.rotation.x = Math.PI / 2
  shell.position.z = -0.125
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.012, 8, 28), brass)
  const mesh = bars({ radius: 0.082, count: 6, depth: 0.006 })
  mesh.position.z = 0.005
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.028, 2.78, 12), steel)
  foot.position.set(microphoneAt.x + 0.17, 1.38, microphoneAt.z)
  group.add(shell, ring, mesh)
  scene.add(group, foot)
}

function cabinetWall(root: THREE.Group, position: THREE.Vector3) {
  const horizontal = Math.abs(position.y) > 0
  const geometry = new THREE.BoxGeometry(horizontal ? 0.71 : 0.052, horizontal ? 0.052 : 0.69, 0.49)
  const part = new THREE.Mesh(geometry, matte)
  part.position.copy(position)
  root.add(part)
}

function loudspeaker(scene: THREE.Scene) {
  const box = new THREE.Group()
  box.position.copy(speakerAt)
  box.rotation.y = Math.PI
  for (const position of [
    v(-0.35, 0, -0.22),
    v(0.35, 0, -0.22),
    v(0, -0.35, -0.22),
    v(0, 0.35, -0.22),
  ]) {
    cabinetWall(box, position)
  }
  const cone = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.052, -0.33),
        new THREE.Vector2(0.096, -0.25),
        new THREE.Vector2(0.259, -0.048),
        new THREE.Vector2(0.275, 0.003),
      ],
      48,
    ),
    new THREE.MeshStandardMaterial({ color: 0x555f6d, roughness: 0.53, side: THREE.DoubleSide }),
  )
  cone.rotation.x = Math.PI / 2
  const surround = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.016, 8, 45), brass)
  const grille = bars({ radius: 0.281, count: 10, depth: 0.008 })
  grille.position.z = 0.019
  box.add(cone, surround, grille)
  scene.add(box)
  return cone
}

function cableSkin(scene: THREE.Scene) {
  const metal = new THREE.MeshStandardMaterial({
    color: 0xc09457,
    metalness: 0.41,
    roughness: 0.45,
  })
  const left = new THREE.CatmullRomCurve3(
    conductor.points.map((point) => point.clone().add(v(0, -0.12, -0.17))),
  )
  const right = new THREE.CatmullRomCurve3(
    conductor.points.map((point) => point.clone().add(v(0, -0.14, 0.17))),
  )
  for (const [curve, radius, material] of [
    [conductor, 0.038, metal],
    [left, 0.039, matte],
    [right, 0.034, steel],
  ] as const) {
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 420, radius, 8, false), material))
  }
  const bracket = new THREE.BoxGeometry(0.063, 0.089, 0.54)
  const straps = new THREE.InstancedMesh(bracket, steel, 60)
  const instance = new THREE.Object3D()
  for (let i = 0; i < straps.count; i++) {
    const progress = 0.023 + (0.942 * i) / (straps.count - 1)
    instance.position.copy(conductor.getPointAt(progress)).add(v(0, -0.15, 0))
    instance.quaternion.setFromUnitVectors(v(1, 0, 0), conductor.getTangentAt(progress))
    instance.updateMatrix()
    straps.setMatrixAt(i, instance.matrix)
  }
  scene.add(straps)
}

function feedthroughs(scene: THREE.Scene) {
  const housing = new THREE.CylinderGeometry(0.62, 0.62, 0.29, 30, 1, true).rotateX(Math.PI / 2)
  const foot = new THREE.BoxGeometry(0.11, 0.09, 0.085)
  const rim = new THREE.TorusGeometry(0.625, 0.025, 8, 30)
  const bounds = [13, 16.5, 44.98, 65, 69, 103, 109]
  const samples = conductor.getSpacedPoints(1000)
  for (const x of bounds) {
    const index = samples.findIndex((point) => point.x >= x)
    const point = samples[index]!
    const along = samples[index + 1]!.clone().sub(point).normalize()
    const collar = new THREE.Group()
    collar.position.copy(point).add(v(0, 0.08, 0))
    collar.quaternion.setFromUnitVectors(normal, along)
    const sleeve = new THREE.Mesh(
      housing,
      new THREE.MeshStandardMaterial({
        color: 0x697783,
        roughness: 0.46,
        metalness: 0.35,
        side: THREE.DoubleSide,
      }),
    )
    const front = new THREE.Mesh(rim, steel)
    const back = new THREE.Mesh(rim, steel)
    front.position.z = 0.15
    back.position.z = -0.15
    collar.add(sleeve, front, back)
    for (let bolt = 0; bolt < 8; bolt++) {
      const angle = (bolt * Math.PI) / 4
      const fastener = new THREE.Mesh(foot, brass)
      fastener.position.set(0.615 * Math.cos(angle), 0.615 * Math.sin(angle), 0.16)
      fastener.rotation.z = angle
      collar.add(fastener)
    }
    scene.add(collar)
  }
}

function serviceChase(scene: THREE.Scene) {
  const steelwork = new THREE.MeshStandardMaterial({
    color: 0x303c49,
    metalness: 0.31,
    roughness: 0.53,
  })
  const frames = new THREE.MeshStandardMaterial({
    color: 0x546471,
    metalness: 0.36,
    roughness: 0.43,
  })
  const panels = new THREE.InstancedMesh(new THREE.BoxGeometry(), steelwork, 58 * 4)
  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(), frames, 58 * 3)
  const fixture = new THREE.Object3D()
  const deck = [
    { y: -0.48, z: 0, height: 0.072, width: 1.95 },
    { y: 0.18, z: -0.97, height: 1.26, width: 0.073 },
    { y: 0.19, z: 0.97, height: 1.28, width: 0.073 },
    { y: 0.79, z: -0.62, height: 0.075, width: 0.7 },
  ]
  for (let i = 0; i < 58; i++) {
    const from = conductor.getPointAt(0.086 + (0.848 * i) / 58)
    const to = conductor.getPointAt(0.086 + (0.848 * (i + 1)) / 58)
    const tangent = to.clone().sub(from).normalize()
    const side = tangent.clone().cross(up).normalize()
    const lift = side.clone().cross(tangent)
    const middle = from.clone().lerp(to, 0.5)
    const length = from.distanceTo(to)
    fixture.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent, lift, side))
    deck.forEach((plate, j) => {
      fixture.position.copy(middle).addScaledVector(lift, plate.y).addScaledVector(side, plate.z)
      fixture.scale.set(length - 0.027, plate.height, plate.width)
      fixture.updateMatrix()
      panels.setMatrixAt(i * 4 + j, fixture.matrix)
    })
    for (const [j, z] of [
      [0, -0.935],
      [1, 0.935],
    ] as const) {
      fixture.position.copy(from).addScaledVector(side, z).addScaledVector(lift, 0.16)
      fixture.scale.set(0.082, 1.31, 0.089)
      fixture.updateMatrix()
      ribs.setMatrixAt(i * 3 + j, fixture.matrix)
    }
    fixture.position.copy(from).addScaledVector(lift, -0.412)
    fixture.scale.set(0.085, 0.075, 1.86)
    fixture.updateMatrix()
    ribs.setMatrixAt(i * 3 + 2, fixture.matrix)
  }
  scene.add(panels, ribs)
}

function pulse(scene: THREE.Scene) {
  const hardware = new THREE.Group()
  const rings = Array.from({ length: 6 }, (_, index) => {
    const material = new THREE.MeshBasicMaterial({
      color: index < 2 ? 0xffd09a : 0xee8048,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.037, 6, 38), material)
    hardware.add(ring)
    return ring
  })
  const light = new THREE.PointLight(0xffae64, 0, 4.2, 1.62)
  scene.add(hardware, light)
  return { rings, light }
}

type PulsePose = { flute: THREE.Vector3; ear: THREE.Vector3; travel: number }

function airPulse(t: number, start: THREE.Vector3, ear: THREE.Vector3) {
  if (t < grille)
    return {
      start,
      end: microphoneAt,
      progress: ease(attack, grille, t),
      scale: 0.076,
      strength: 0.42,
    }
  return {
    start: speakerAt.clone().add(v(0, 0, -0.1)),
    end: ear,
    progress: ease(air - 0.2, plug, t),
    scale: 0.32,
    strength: 0.55,
  }
}

export function steelSoundRig(scene: THREE.Scene) {
  pickup(scene)
  const cone = loudspeaker(scene)
  cableSkin(scene)
  serviceChase(scene)
  feedthroughs(scene)
  const { rings, light } = pulse(scene)
  return (t: number, { flute, ear, travel }: PulsePose) => {
    cone.position.z = 0.009 * Math.sin(t * 38) * ease(speaker - 0.38, speaker + 0.63, t)
    const inCable = t >= grille && t < air - 0.2
    if (inCable) {
      const ahead = Math.min(1, travel + 0.009 + 0.004 * ease(grille, wire, t))
      for (const [i, ring] of rings.entries()) {
        const u = Math.max(0, ahead - i * 0.0027)
        ring.position.copy(conductor.getPointAt(u))
        ring.quaternion.setFromUnitVectors(normal, conductor.getTangentAt(u))
        ring.scale.setScalar(0.061 + i * 0.012)
        ring.material.opacity = 0.7 - 0.09 * i
      }
      light.position.copy(rings[0]!.position).addScaledVector(up, 0.19)
      light.intensity = 6.4
      return
    }
    const wave = airPulse(t, flute, ear)
    const next = wave.end.clone().sub(wave.start).normalize()
    const stop = t < grille ? 1 : 1 - ease(plug - 0.015, plug + 0.17, t)
    const compress = t < grille ? 1 : 1 - 0.89 * ease(plug - 1.22, plug, t)
    for (const [i, ring] of rings.entries()) {
      const u = THREE.MathUtils.clamp(wave.progress - 0.045 * i, 0, 1)
      ring.position.copy(wave.start).lerp(wave.end, u)
      ring.quaternion.setFromUnitVectors(normal, next)
      ring.scale.setScalar(wave.scale * (0.27 + 0.73 * u) * (1 + 0.19 * i) * compress)
      ring.material.opacity = stop * wave.strength * (1 - 0.146 * i) * ease(0.45, 0.67, t)
    }
    light.position.copy(rings[0]!.position)
    light.intensity = stop * ease(0.48, 0.84, t) * (t < grille ? 0.32 : 0.86)
  }
}
