import * as THREE from 'three'

const skinTones = ['#d3a681', '#b57f57', '#e3b492', '#875b44']

function personPart(color: THREE.Material, size: [number, number, number], y: number) {
  const part = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), color)
  part.scale.set(...size)
  part.position.y = y
  return part
}

function limb(material: THREE.Material, x: number, arm: boolean) {
  const pivot = new THREE.Group()
  const joint = new THREE.Group()
  const length = arm ? 0.225 : 0.293
  const width = arm ? 0.106 : 0.128
  const depth = arm ? 0.11 : 0.146
  pivot.position.set(x, arm ? 1.18 : 0.62, 0)
  joint.position.y = -length
  joint.add(personPart(material, [width, length, depth], -length / 2))
  pivot.add(personPart(material, [width, length, depth], -length / 2), joint)
  return { pivot, joint }
}

export function streetPerson(color: THREE.ColorRepresentation, index: number) {
  const root = new THREE.Group()
  const shoes = new THREE.MeshStandardMaterial({ color: '#403833', roughness: 0.9 })
  const coat = new THREE.MeshStandardMaterial({ color, roughness: 0.92 })
  const head = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({
      color: skinTones[index % skinTones.length],
      roughness: 0.86,
    }),
  )
  head.position.y = 1.43
  head.scale.set(0.135, 0.165, 0.137)
  const legs = [-0.111, 0.111].map((x) => limb(shoes, x, false))
  const arms = [-0.235, 0.235].map((x) => limb(coat, x, true))
  const body = new THREE.Group()
  body.add(personPart(coat, [0.39, 0.68, 0.235], 0.96), head)
  for (const { pivot } of [...legs, ...arms]) body.add(pivot)
  root.add(body)
  return { root, body, legs, arms, head }
}

export function residentStride(
  actor: ReturnType<typeof streetPerson>,
  phase: number,
  motion: { speed: number; alert?: boolean },
) {
  const jog = Math.max(0, Math.min(1, (motion.speed - 0.9) / 1.15))
  const walking = Math.min(1, motion.speed / 0.68)
  actor.body.rotation.x = jog * 0.16
  actor.body.position.y = Math.abs(Math.sin(phase)) * (0.03 + jog * 0.09) * walking
  actor.head.rotation.x = motion.alert ? 0.09 : 0
  for (const side of [0, 1]) {
    const stride = Math.sin(phase + side * Math.PI) * walking
    actor.legs[side].pivot.rotation.x = stride * (0.37 + jog * 0.31)
    actor.legs[side].joint.rotation.x = Math.max(0, -stride) * (0.34 + jog * 0.7)
    actor.arms[side].pivot.rotation.x = -stride * (0.43 + jog * 0.34)
    actor.arms[side].joint.rotation.x = -0.21 - jog * (0.68 + stride * 0.21)
    if (motion.alert && side === 1) actor.arms[side].joint.rotation.x -= 0.32
  }
}

export function easeHeading(current: number, target: number, elapsed: number) {
  const turn = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return current + turn * (1 - Math.exp(-elapsed * 10))
}
