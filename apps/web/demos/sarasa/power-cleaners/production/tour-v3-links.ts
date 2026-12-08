import * as T from 'three'
import { part } from './tour-pose'
import { bridgeLocks, bridgeStride } from './tour-v9-bridge'

const ease = T.MathUtils.smoothstep
const metal = (color: number) =>
  new T.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.52 })

function stripePiece() {
  const prop = new T.Group()
  prop.add(new T.Mesh(new T.BoxGeometry(0.42, 0.28, 0.16), metal(0x40495b)))
  const pink = new T.MeshStandardMaterial({
    color: 0xff368d,
    emissive: 0xf32170,
    emissiveIntensity: 1.24,
  })
  for (const x of [-0.082, 0.077]) {
    const stripe = new T.Mesh(new T.BoxGeometry(0.048, 0.275, 0.169), pink)
    stripe.position.x = x
    stripe.rotation.z = -0.22
    prop.add(stripe)
  }
  const rivet = new T.Mesh(new T.SphereGeometry(0.049, 10, 8), metal(0xf3bd59))
  rivet.position.set(-0.174, 0.076, 0.083)
  prop.add(rivet)
  return prop
}

export function grafinoShot(scene: T.Scene, close: boolean) {
  const prop = stripePiece()
  const nozzle = part(scene, 'bombe-portee-left') ?? part(scene, 'bombe-portee-right')
  const root = part(scene, 'grafino-manga')!
  const can = nozzle ?? root.children[0]
  const origin = new T.Vector3()
  const tint = new T.PointLight(0xff6694, 0, 5)
  scene.add(prop, tint)
  return (_: number, time: number) => {
    const fire = close ? ease(time, 0.015, 0.31) : ease(time, 0.53, 1.1)
    can.getWorldPosition(origin)
    if (!nozzle) origin.set(-0.82, 1.65, 0.94)
    prop.visible = close || time > 0.49
    prop.position
      .copy(origin)
      .add(
        new T.Vector3(-0.11 + 0.49 * fire, 0.21 + 0.21 * fire, 0.16 + (close ? 1.32 : 1.91) * fire),
      )
    prop.rotation.set(0.24 + fire * (close ? 0.22 : 1.6), 0.28 + fire * 0.35, -0.25 + 0.75 * fire)
    prop.scale.setScalar(close ? 1.0 + fire * 0.38 : 0.85)
    tint.position.copy(prop.position)
    tint.intensity = fire * 8.6
  }
}

export function sameScrap(scene: T.Scene) {
  const item = stripePiece()
  const wave = new T.Mesh(
    new T.TorusGeometry(0.28, 0.027, 8, 44),
    new T.MeshBasicMaterial({ color: 0xffc7e4, transparent: true, depthWrite: false }),
  )
  const contact = new T.Vector3(-1.26, 1.52, 1.53)
  wave.position.copy(contact)
  wave.lookAt(-3, 2.32, 4.9)
  scene.add(item, wave)
  const hit = 0.58
  const from = new T.Vector3(-2.2, 1.93, 2.64)
  const rebound = new T.Vector3(2.35, 2.7, 2.13)
  return (_: number, time: number) => {
    const age = Math.max(0, time - hit)
    const p = ease(time, 0, hit)
    item.visible = age < 0.49
    item.position.copy(from).lerp(contact, p).addScaledVector(rebound, age)
    item.position.y -= 4.8 * age ** 2
    item.rotation.set(0.19 + time * 1.92, time * 1.22, -0.23 + time * 3.74)
    wave.visible = time >= hit && age < 0.5
    wave.scale.setScalar(0.36 + age * 5.3)
    wave.material.opacity = 0.88 * (1 - ease(age, 0.06, 0.47))
  }
}

export function markedBeam(length: number) {
  const beam = new T.Group()
  const brass = metal(0xb47c49)
  const iron = metal(0x46505c)
  const stripe = new T.MeshBasicMaterial({ color: 0xffa43e })
  beam.add(new T.Mesh(new T.BoxGeometry(length, 0.164, 0.17), iron))
  for (const y of [-0.108, 0.108]) {
    const flange = new T.Mesh(new T.BoxGeometry(length, 0.047, 0.29), brass)
    flange.position.y = y
    beam.add(flange)
  }
  for (const x of [-0.41, -0.34, 0.34, 0.41]) {
    const label = new T.Mesh(new T.BoxGeometry(0.09, 0.25, 0.302), stripe)
    label.position.x = x * length
    beam.add(label)
  }
  return beam
}

export function bridgeBeam(scene: T.Scene) {
  const beam = markedBeam(1.92)
  scene.add(beam)
  return (_: number, time: number) => {
    const fall = ease(time, 0.12, 0.66)
    beam.position.set(0.18 + 0.44 * fall, 2.98 - 0.49 * fall, 0.97)
    beam.rotation.z = -0.12 - 0.41 * fall
  }
}

export function transportBeam(scene: T.Scene) {
  const beam = markedBeam(2.8)
  const machine = part(scene, 'grue-balayeuse-monumentale')!
  const hook = part(machine, 'crochet')
  const point = new T.Vector3()
  const cord = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 1, 8), metal(0xc9a677))
  const up = new T.Vector3(0, 1, 0)
  const anchor = new T.Vector3()
  scene.add(beam, cord)
  return (_: number, time: number) => {
    if (hook) hook.getWorldPosition(anchor)
    else anchor.set(-3.17, 5.7, 0.69)
    beam.position.copy(anchor)
    beam.position.y -= 1.63 - 0.61 * ease(time, 0.2, 1.06)
    beam.position.x += 0.12 * Math.sin(time * 3.1)
    beam.rotation.z = -0.34 + 0.29 * ease(time, 0.26, 1.05)
    point.copy(anchor).sub(beam.position)
    cord.scale.y = point.length()
    cord.position.copy(anchor).lerp(beam.position, 0.5)
    cord.quaternion.setFromUnitVectors(up, point.normalize())
  }
}

export function reopenBridge(scene: T.Scene) {
  const revised = Boolean(scene.userData.v9)
  const trench = part(scene, 'pont-fissure-ferraillage')!
  const orange = part(scene, 'clean-orange-armor')!
  for (const id of [
    'clean-pink-armor',
    'clean-purple-armor',
    'clean-pink-shield',
    'clean-purple-winch',
    'corde-en-charge',
  ])
    part(scene, id)!.visible = false
  trench.position.y += 0.27
  const p = trench.localToWorld(new T.Vector3(0, 2.92, 0))
  const beam = markedBeam(2.42)
  const deck = new T.Mesh(new T.BoxGeometry(2.4, 0.075, 2.25), metal(0x526576))
  const lamp = new T.PointLight(0xffbf6a, 8, 6)
  lamp.position.copy(p).add(new T.Vector3(0.1, 1.2, 1.4))
  scene.add(beam, deck, lamp)
  orange.rotation.set(0, Math.PI * (revised ? 0.46 : -0.46), 0)
  const strideAcross = revised ? bridgeStride(orange, p) : undefined
  const seatLocks = revised ? bridgeLocks(deck) : undefined
  const shoe = new T.Vector3()
  const feet = ['left', 'right'].map((side) => part(orange, 'foot-' + side)!)
  const joints = ['left', 'right'].map((side) => ({
    hip: part(orange, 'hip-' + side)!,
    knee: part(orange, 'knee-' + side)!,
    shoulder: part(orange, 'shoulder-' + side)!,
  }))
  return (_: number, time: number) => {
    const seat = ease(time, 0.025, revised ? 0.29 : 0.36)
    const run = ease(time, 0.3, 1.02)
    beam.position.copy(p).add(new T.Vector3(0.13, 0.39 - 0.54 * seat, 1.05))
    beam.rotation.z = -0.22 * (1 - seat)
    deck.position.copy(p).add(new T.Vector3(0.12, -0.014 + 0.47 * (1 - seat), -0.06))
    deck.scale.x = revised ? 1 : 0.19 + 0.81 * seat
    deck.rotation.z = -0.18 * (1 - seat)
    seatLocks?.(time)
    if (strideAcross) {
      strideAcross(time)
      return
    }
    orange.position
      .copy(p)
      .add(new T.Vector3(1.43 - run * 2.6, 0.06 + 0.03 * Math.sin(run * Math.PI * 5) ** 2, 0.17))
    joints.forEach(({ hip, knee, shoulder }, i) => {
      const stride = Math.sin(run * Math.PI * 4 + i * Math.PI)
      hip.rotation.set(0.43 * stride, 0, 0)
      knee.rotation.set(Math.max(0, 0.48 * stride), 0, 0)
      shoulder.rotation.set(-0.49 * stride, 0.09, 0.18 * (i === 0 ? 1 : -1))
    })
    orange.updateWorldMatrix(true, true)
    const sole = Math.min(...feet.map((foot) => foot.getWorldPosition(shoe).y)) - 0.075
    orange.position.y += T.MathUtils.clamp(p.y + 0.029 - sole, -0.22, 0.22)
  }
}

function keyedAxle() {
  const module = new T.Group()
  module.name = 'module-moteur-orange'
  const casing = metal(0x438172)
  const flange = metal(0xf2aa3e)
  const key = new T.Mesh(new T.BoxGeometry(0.42, 0.24, 0.28), casing)
  const nose = new T.Mesh(new T.BoxGeometry(0.15, 0.26, 0.31), flange)
  nose.position.x = 0.24
  const insulator = new T.Mesh(new T.BoxGeometry(0.065, 0.263, 0.315), metal(0x202c3b))
  insulator.position.x = 0.165
  module.add(key, nose, insulator)
  return module
}

export function releaseAxle(scene: T.Scene) {
  const right = part(scene, 'seconde-brosse-independante')!
  const roller = part(right, 'roller-brush')!
  const module = keyedAxle()
  const at = new T.Vector3()
  scene.add(module)
  return (_: number, time: number) => {
    const send = ease(time, 1.41, 2.47)
    roller.getWorldPosition(at)
    module.position
      .copy(at)
      .add(new T.Vector3(-0.29 - send * 1.15, 0.63 + send * 0.93, 1.23 + send * 0.75))
    module.rotation.set(
      0,
      (scene.userData.v9 ? Math.PI : 0) - 0.28 + 0.28 * send,
      -0.07 + 0.07 * send,
    )
    module.scale.setScalar(1.42 - 0.42 * send)
    module.visible = time > 1.17
  }
}

export function connectAxle(scene: T.Scene) {
  const rotor = part(scene, 'rotor-mobile')!
  const center = rotor.getWorldPosition(new T.Vector3())
  const signal = new T.PointLight(0xffb56b, 0, 11)
  const axle = keyedAxle()
  const side = scene.userData.v9 ? 1 : -1
  axle.rotation.y = side > 0 ? Math.PI : 0
  scene.add(axle, signal)
  const path = new T.Mesh(
    new T.CylinderGeometry(0.029, 0.029, 4.7, 9),
    new T.MeshBasicMaterial({ color: 0xffdd8d, transparent: true, opacity: 0 }),
  )
  path.rotation.z = Math.PI / 2
  path.position.copy(center).add(new T.Vector3(2.45, -0.016, 0.91))
  scene.add(path)
  return (_: number, time: number) => {
    const lock = ease(time, 0.03, 0.71)
    const pulse = ease(time, 0.71, 0.88) * (1 - ease(time, 1.42, 2.05))
    axle.position.copy(center).add(new T.Vector3(side * (2.0 - 1.23 * lock), 0, 0.9))
    signal.position.copy(center).add(new T.Vector3(0.1, 0, 1.5))
    signal.intensity = 25 * pulse
    path.material.opacity = 0.86 * pulse
    path.scale.y = Math.max(0.001, ease(time, 0.78, 1.51))
  }
}
