import * as T from 'three'
import { part, preserveRig, reachJoint } from './tour-pose'
import { markedBeam } from './tour-v3-links'

const ease = T.MathUtils.smoothstep
const sides = ['left', 'right'] as const
const up = new T.Vector3(0, 1, 0)
const alloy = (color: number) =>
  new T.MeshStandardMaterial({ color, metalness: 0.53, roughness: 0.38 })

function rod(radius: number, material: T.Material) {
  return new T.Mesh(new T.CylinderGeometry(radius, radius, 1, 10), material)
}

function span(mesh: T.Mesh, a: T.Vector3, b: T.Vector3) {
  const offset = b.clone().sub(a)
  mesh.position.copy(a).lerp(b, 0.5)
  mesh.scale.y = Math.max(0.001, offset.length())
  mesh.quaternion.setFromUnitVectors(up, offset.normalize())
}

export function tetherRed(scene: T.Scene) {
  const wire = part(scene, 'tour-cable-de-red') as T.Mesh<T.CylinderGeometry>
  const hero = part(scene, 'clean-red-armor')!
  const hand = part(hero, 'hand-right')!
  const direction = up.clone().applyQuaternion(wire.quaternion)
  const half = wire.geometry.parameters.height / 2
  const ends = [
    wire.position.clone().addScaledVector(direction, -half),
    wire.position.clone().addScaledVector(direction, half),
  ]
  const lines = [rod(0.017, alloy(0x65483c)), rod(0.017, alloy(0x65483c))]
  const trolley = new T.Mesh(new T.TorusGeometry(0.063, 0.019, 8, 24), alloy(0xffb358))
  trolley.rotation.y = Math.PI / 2
  scene.add(...lines, trolley)
  wire.visible = false
  const palm = new T.Vector3()
  const near = new T.Vector3()
  return (phase: number) => {
    const lock = ease(phase, 0.17, 0.34)
    hand.localToWorld(palm.set(0, 0.029, 0.038))
    near
      .copy(wire.position)
      .addScaledVector(direction, palm.clone().sub(wire.position).dot(direction))
    near.lerp(palm, lock)
    span(lines[0], ends[0], near)
    span(lines[1], near, ends[1])
    trolley.position.copy(near)
    trolley.visible = lock > 0.66
  }
}

export function drivenLever(scene: T.Scene) {
  const pilot = part(scene, 'clean-green-armor')!
  const lever = part(scene, 'levier-articule')!
  const original = part(lever, 'poignee-levier')!
  const arm = reachJoint(pilot, 'arm', 'right')
  lever.visible = false
  const bar = rod(0.033, alloy(0xb68f61))
  const grip = rod(0.047, alloy(0x293f47))
  const lamp = new T.PointLight(0xffcf78, 0, 3.6)
  const end = new T.Vector3()
  const pivot = new T.Vector3()
  const desired = new T.Vector3()
  const elbow = new T.Vector3(0.03, 0.89, 0.45)
  scene.add(bar, grip, lamp)
  return (_: number, time: number) => {
    original.getWorldPosition(desired)
    desired.x -= 0.055
    desired.z -= 0.09
    desired.y += 0.04
    arm.aim(desired, elbow)
    arm.end.localToWorld(end.set(0.003, -0.035, 0.029))
    lever.getWorldPosition(pivot)
    span(bar, pivot, end)
    span(
      grip,
      end.clone().add(new T.Vector3(-0.09, 0, 0)),
      end.clone().add(new T.Vector3(0.087, 0, 0)),
    )
    lamp.position.copy(end).add(new T.Vector3(0.05, 0.16, 0.32))
    lamp.intensity = 0.41 + 4.7 * ease(time, 0.48, 0.77)
  }
}

export function carriedCrate(scene: T.Scene) {
  const green = part(scene, 'clean-green-civil')!
  const crate = part(scene, 'caisse-portee')!
  const arms = sides.map((side) => reachJoint(green, 'arm', side))
  const rails = arms.map(() => rod(0.035, alloy(0xf0ad59)))
  scene.add(...rails)
  const cup = new T.Vector3()
  const pole = new T.Vector3()
  const root = new T.Vector3()
  return () => {
    crate.position.z -= 0.21
    crate.position.x += 0.04
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      crate.localToWorld(cup.set(side * 0.26, -0.052, 0.035))
      crate.localToWorld(pole.set(side * 0.52, -0.11, -0.12))
      arm.aim(cup, pole)
      arm.end.localToWorld(cup.set(0, -0.03, 0.035))
      crate.localToWorld(root.set(side * 0.3, -0.014, 0.05))
      span(rails[i], root, cup)
    }
  }
}

export function bikeHands(scene: T.Scene) {
  const bike = part(scene, 'moto-jaune-projecteur-protege')!
  const hero = part(scene, 'clean-yellow-civil')!
  const arms = sides.map((side) => reachJoint(hero, 'arm', side))
  const handles = arms.map(() => rod(0.034, alloy(0x252d36)))
  scene.add(...handles)
  const target = new T.Vector3()
  const elbow = new T.Vector3()
  const fixed = new T.Vector3()
  return () => {
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      bike.localToWorld(target.set(side * 0.306, 1.35, 0.49))
      bike.localToWorld(elbow.set(side * 0.51, 1.03, 0.14))
      arm.aim(target, elbow)
      arm.end.localToWorld(target.set(0, -0.027, 0.046))
      bike.localToWorld(fixed.set(side * 0.25, 1.328, 0.516))
      span(handles[i], fixed, target)
    }
  }
}

export function blueValve(scene: T.Scene) {
  const actor = part(scene, 'clean-blue-civil')!
  const tap = part(scene, 'market-water-tap')!
  const arm = reachJoint(actor, 'arm', 'left')
  const target = new T.Vector3()
  const pole = new T.Vector3()
  return (_: number, time: number) => {
    const letGo = ease(time, 0.76, 1.33)
    tap.localToWorld(target.set(0.015, 0.23, 0.21))
    target.lerp(new T.Vector3(0.25, 0.95, 0.52), letGo)
    actor.localToWorld(pole.set(-0.57, 0.81, 0.16))
    arm.aim(target, pole)
  }
}

export function blueFlight(scene: T.Scene) {
  const actor = part(scene, 'clean-blue-armor')!
  const bbox = new T.Box3().setFromObject(actor)
  const stature = bbox.getSize(new T.Vector3()).y
  actor.scale.multiplyScalar(T.MathUtils.clamp(1.78 / stature, 0.5, 1.02))
  const rest = preserveRig(actor)
  const shoulders = sides.map((side) => part(actor, 'shoulder-' + side)!)
  const arms = sides.map((side) => reachJoint(actor, 'arm', side))
  const legs = sides.map((side) => reachJoint(actor, 'leg', side))
  const water = Array.from({ length: 42 }, (_, i) => {
    const drop = new T.Mesh(
      new T.IcosahedronGeometry(0.025 + (i % 4) * 0.006, 0),
      new T.MeshBasicMaterial({ color: 0xa2e9ff }),
    )
    scene.add(drop)
    return drop
  })
  const rubble = new T.Mesh(new T.DodecahedronGeometry(0.17, 0), alloy(0x856445))
  scene.add(rubble)
  const origin = new T.Vector3()
  const elbow = new T.Vector3()
  const palm = new T.Vector3()
  const wall = new T.Vector3(0.85, 1.21, 0.21)
  return (_: number, time: number) => {
    const flight = ease(time, 0.09, 1.15)
    const land = ease(time, 1.09, 1.65)
    const jet = ease(time, 0.29, 0.63)
    const reaction = ease(time, 0.63, 1.15)
    rest()
    actor.position.set(
      -0.81 + flight * 1.18,
      0.02 + Math.sin(flight * Math.PI) * 0.47,
      0.28 + 0.32 * land,
    )
    actor.rotation.set(0.12 + 0.19 * land, 0.64 - 0.39 * flight, -0.17 + 0.14 * land)
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      actor.localToWorld(
        palm.set(side * (0.32 + jet * 0.21), 0.98 + (i === 0 ? 0.19 * jet : 0), 0.27),
      )
      actor.localToWorld(elbow.set(side * 0.54, 0.87, 0.18))
      arm.aim(palm, elbow)
      actor.localToWorld(
        palm.set(side * 0.16, 0.1 + 0.22 * Math.sin(Math.PI * flight), i === 0 ? 0.19 : -0.12),
      )
      actor.localToWorld(elbow.set(side * 0.29, 0.43, 0.39))
      legs[i].aim(palm, elbow)
      shoulders[i].rotateZ(side * land * 0.08)
    }
    arms[0].end.getWorldPosition(origin)
    rubble.position
      .copy(wall)
      .add(new T.Vector3(reaction * 0.86, -(reaction ** 2) * 0.97, reaction * 0.25))
    rubble.rotation.z = reaction * 3.3
    water.forEach((drop, i) => {
      const f = (time * 2.8 + i * 0.618) % 1
      drop.visible = f < jet && reaction < 0.96
      drop.position.copy(origin).lerp(wall, f)
      drop.position.y += Math.sin(i * 2.33) * f * 0.13
      drop.position.z += Math.cos(i * 2.43) * f * 0.11
    })
  }
}

export function liftMarkedBeam(scene: T.Scene) {
  const beam = markedBeam(2.56)
  const hidden = part(scene, 'kit-ferraille-et-epaves')
  if (hidden) hidden.visible = false
  const deck = new T.Mesh(new T.BoxGeometry(10, 0.13, 6), alloy(0x465269))
  deck.position.y = -0.084
  scene.add(beam, deck)
  const handlers = ['green', 'red'].map((color, i) => {
    const hero = part(scene, 'clean-' + color + '-armor')!
    const sign = i === 0 ? -1 : 1
    hero.position.set(sign * 1.64, 0.018, 0.22)
    hero.rotation.set(0, -sign * 1.02, 0)
    const arm = reachJoint(hero, 'arm', i === 0 ? 'right' : 'left')
    const off = reachJoint(hero, 'arm', i === 0 ? 'left' : 'right')
    const handle = rod(0.035, alloy(0xffbf5b))
    const lower = rod(0.032, alloy(0xffbf5b))
    scene.add(handle, lower)
    return { hero, sign, arm, off, handle, lower, restore: preserveRig(hero) }
  })
  const palm = new T.Vector3()
  const at = new T.Vector3()
  const pole = new T.Vector3()
  return (_: number, time: number) => {
    const lift = ease(time, 0.13, 0.79)
    beam.position.set(0, 0.58 + 0.47 * lift, 0.51)
    beam.rotation.z = -0.12 * (1 - lift)
    for (const { hero, sign, arm, off, handle, lower, restore } of handlers) {
      restore()
      hero.position.y -= 0.095 * (1 - lift)
      hero.rotation.x += 0.17 * (1 - lift)
      for (const side of sides) {
        part(hero, 'hip-' + side)!.rotateX(-0.15 * (1 - lift))
        part(hero, 'knee-' + side)!.rotateX(0.3 * (1 - lift))
      }
      for (const [i, { gripper, bar }] of [
        { gripper: arm, bar: handle },
        { gripper: off, bar: lower },
      ].entries()) {
        beam.localToWorld(at.set(sign * (1.21 - i * 0.07), -0.078 + 0.16 * i, 0.08 - i * 0.12))
        palm.copy(at).add(new T.Vector3(sign * 0.15, 0.05, 0.09))
        pole.copy(palm).add(new T.Vector3(sign * 0.27, -0.18, 0.13))
        gripper.aim(palm, pole)
        gripper.end.localToWorld(palm.set(0, -0.029, 0.033))
        span(bar, at, palm)
      }
    }
  }
}
