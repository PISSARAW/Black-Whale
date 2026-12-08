import * as T from 'three'
import { cleaners, makeCleaner } from '../models/heroes'
import { part, placeWorld, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep
const sides = ['left', 'right'] as const
const runningOrder = ['orange', 'red', 'pink', 'purple', 'yellow', 'blue', 'green']
const formation = ['pink', 'green', 'yellow', 'red', 'orange', 'purple', 'blue']

export function runningSquad(scene: T.Scene) {
  const feet = new T.Vector3()
  const pole = new T.Vector3()
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.036, 0),
    new T.MeshBasicMaterial({ color: 0xffc28c }),
    runningOrder.length * 5,
  )
  const mote = new T.Object3D()
  dust.frustumCulled = false
  scene.add(dust)
  const squad = runningOrder.map((color, i) => {
    const hero = part(scene, 'clean-' + color + '-armor')!
    const start = hero.position.clone()
    const forward = new T.Vector3(Math.sin(hero.rotation.y), 0, Math.cos(hero.rotation.y))
    return {
      hero,
      start,
      forward,
      reset: preserveRig(hero),
      delay: 0.036 * (i % 3),
      legs: sides.map((side) => reachJoint(hero, 'leg', side)),
      shoulders: sides.map((side) => part(hero, 'shoulder-' + side)!),
    }
  })
  return (_: number, time: number) => {
    for (const [i, { hero, start, forward, reset, delay, legs, shoulders }] of squad.entries()) {
      const t = Math.max(0, time - delay)
      const run = t * 1.56 + 0.28 * ease(t, 0, 0.6)
      const cycle = Math.max(0, (t - 0.15) * 2.8 + (i % 2) * 0.5)
      reset()
      hero.position.copy(start).addScaledVector(forward, run)
      hero.position.z += 0.19 * ((i % 3) - 1)
      hero.position.y = -0.035 + 0.034 * Math.sin(cycle * Math.PI * 2) ** 2
      hero.rotateX(0.07)
      for (const [j, leg] of legs.entries()) {
        const step = (cycle + j * 0.5) % 1
        const stance = 0.55
        const flight = Math.max(0, (step - stance) / (1 - stance))
        const stride = 0.23 - Math.min(1, step / stance) * 0.33 + 0.33 * ease(flight, 0, 1)
        const lift = 0.17 * Math.sin(Math.PI * flight)
        hero.localToWorld(feet.set(j === 0 ? -0.132 : 0.132, 0, stride))
        feet.y = 0.086 + lift
        hero.localToWorld(pole.set(j === 0 ? -0.23 : 0.23, 0.45, stride + 0.38))
        leg.aim(feet, pole)
        shoulders[j].rotation.x += 0.42 * Math.cos(step * Math.PI * 2)
        if (j === 0) continue
        for (let k = 0; k < 5; k++) {
          const age = Math.min(1, step * 3)
          mote.position.set(
            feet.x - age * (0.12 + k * 0.03),
            0.038 + age * 0.14,
            feet.z - age * k * 0.038,
          )
          mote.scale.setScalar(Math.max(0.001, 1 - age))
          mote.updateMatrix()
          dust.setMatrixAt(i * 5 + k, mote.matrix)
        }
      }
    }
    dust.instanceMatrix.needsUpdate = true
  }
}

export function sameFrameMorph(scene: T.Scene) {
  const team = formation.map((id, i) => {
    const profile = cleaners.find((item) => item.id === id)!
    const suit = part(scene, 'clean-' + id + '-armor')!
    if (id === 'yellow') yellowShape(suit)
    const civil = makeCleaner(profile, false).root
    scene.add(civil)
    const x = (i - 3) * 0.73
    const z = -0.13 - Math.abs(i - 3) * 0.22
    const figures = [civil, suit].map((actor) => {
      actor.position.set(x, 0.018, z)
      actor.rotation.set(0, (3 - i) * 0.08, 0)
      return {
        actor,
        reset: preserveRig(actor),
        head: part(actor, 'head')!,
        lifting: part(actor, i % 2 ? 'shoulder-right' : 'shoulder-left')!,
        elbow: part(actor, i % 2 ? 'elbow-right' : 'elbow-left')!,
      }
    })
    const ring = new T.Mesh(
      new T.TorusGeometry(0.28, 0.017, 8, 48),
      new T.MeshBasicMaterial({
        color: profile.color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    ring.rotation.x = Math.PI / 2
    scene.add(ring)
    return { figures, ring, x, z }
  })
  return (_: number, time: number) => {
    for (const [i, { figures, ring, x, z }] of team.entries()) {
      const delay = Math.abs(i - 3) * 0.067
      const lift = ease(time, 0.03 + delay, 0.45 + delay)
      const pulse = ease(time, 0.2 + delay, 0.67 + delay)
      const command = ease(time, 1.43, 1.99)
      const armored = time >= 0.47 + delay
      figures.forEach(({ actor, reset, head, lifting, elbow }, outfit) => {
        reset()
        actor.visible = armored === Boolean(outfit)
        lifting.rotation.x = -0.11 - lift * (0.52 + (i % 3) * 0.31)
        elbow.rotation.x = -0.15 - lift * (0.49 + (i % 2) * 0.37)
        lifting.rotation.z += (i % 2 ? -1 : 1) * (0.15 + 0.41 * lift)
        head.rotation.x -= 0.1 * lift
        head.rotation.y += command * (i === 3 ? 0.56 : i === 1 ? -0.37 : 0.14)
        actor.rotation.y += command * (i === 1 ? -0.56 : 0)
      })
      ring.position.set(x, 0.18 + pulse * 1.8, z)
      ring.scale.setScalar(1 + 0.25 * Math.sin(pulse * Math.PI))
      ring.material.opacity = Math.sin(pulse * Math.PI) * 0.8
      ring.visible = ring.material.opacity > 0.01
    }
  }
}

function paintedScrap() {
  const shard = new T.Group()
  const chunk = new T.Mesh(
    new T.BoxGeometry(0.35, 0.25, 0.14),
    new T.MeshStandardMaterial({ color: 0x51384b, metalness: 0.55, roughness: 0.44 }),
  )
  const paint = new T.MeshBasicMaterial({ color: 0xff549e })
  shard.add(chunk)
  for (const x of [-0.078, 0.079]) {
    const stripe = new T.Mesh(new T.BoxGeometry(0.04, 0.24, 0.146), paint)
    stripe.position.x = x
    stripe.rotation.z = -0.25
    shard.add(stripe)
  }
  return shard
}

export function basinScrap(scene: T.Scene) {
  const scrap = paintedScrap()
  scene.add(scrap)
  return (_: number, time: number) => {
    const turn = 2.1 * time - 0.6
    const gust = ease(time, 1.99, 2.6)
    const radius = 1.31 + 1.54 * gust
    scrap.position.set(Math.sin(turn) * radius, 3.38 + 2.45 * gust, Math.cos(turn) * radius)
    scrap.rotation.set(time * 4.7, time * 5.3, time * 6.8)
  }
}

export function throwScrap(scene: T.Scene) {
  const scrap = paintedScrap()
  scene.add(scrap)
  return (_: number, time: number) => {
    const p = ease(time, 0.52, 1.16)
    scrap.visible = time >= 0.52
    scrap.position.set(
      -0.78 - 1.16 * p,
      1.62 + 0.56 * Math.sin(p * Math.PI) + 0.31 * p,
      0.76 + 2.85 * p,
    )
    scrap.rotation.set(time * 9, time * 8, time * 10)
  }
}

export function redCableLoad(scene: T.Scene) {
  const hero = part(scene, 'clean-red-armor')!
  const wire = part(scene, 'tour-cable-de-red') as T.Mesh<T.CylinderGeometry>
  const grip = reachJoint(hero, 'arm', 'right')
  const point = new T.Vector3()
  const elbow = new T.Vector3()
  const base = new T.Vector3()
  const hand = new T.Vector3()
  const cableAxis = new T.Vector3(0, 1, 0).applyQuaternion(wire.quaternion)
  const half = wire.geometry.parameters.height / 2
  return (phase: number) => {
    const lock = ease(phase, 0.25, 0.44)
    if (lock <= 0) return
    grip.end.getWorldPosition(hand)
    point
      .copy(wire.position)
      .addScaledVector(
        cableAxis,
        Math.max(-half, Math.min(half, hand.clone().sub(wire.position).dot(cableAxis))),
      )
    const pull = Math.sin(ease(phase, 0.27, 0.55) * Math.PI)
    hero.getWorldPosition(base)
    base.y -= 0.115 * pull
    placeWorld(hero, base)
    elbow.copy(point).add(new T.Vector3(-0.15, -0.29, -0.12))
    grip.aim(hand.lerp(point, lock), elbow)
    grip.end.rotateX(-0.38 * lock)
  }
}

export function blockScrap(scene: T.Scene) {
  const scrap = paintedScrap()
  const arc = new T.Mesh(
    new T.TorusGeometry(0.38, 0.021, 7, 42),
    new T.MeshBasicMaterial({ color: 0xffd0ed, transparent: true, depthWrite: false }),
  )
  const contact = new T.Vector3(-1.33, 1.4, 1.63)
  arc.position.copy(contact)
  arc.lookAt(-4, 2, 4)
  scene.add(scrap, arc)
  const hero = part(scene, 'clean-pink-armor')!
  const shoulder = part(hero, 'shoulder-left')!
  const mother = part(scene, 'civile-abritee')!
  const child = part(scene, 'enfant-du-quartier-1')!
  const childHead = part(child, 'head')!
  return (_: number, time: number) => {
    const flight = 0.64 - time
    const rebound = Math.max(0, time - 0.64)
    const hit = Math.exp(-((time - 0.64) ** 2) / 0.008)
    scrap.position.copy(contact)
    if (flight >= 0) scrap.position.addScaledVector(new T.Vector3(-2.2, 1.45, 2.5), flight)
    else scrap.position.addScaledVector(new T.Vector3(-3.7, 1.2 - 3.8 * rebound, 1.45), rebound)
    scrap.rotation.set(time * 9 + 1, time * 8, time * 10 + 0.4)
    arc.scale.setScalar(0.44 + 3.3 * rebound)
    arc.material.opacity = time >= 0.64 ? 0.88 * (1 - ease(rebound, 0, 0.36)) : 0
    shoulder.rotateY(0.19 * hit - 0.27 * ease(time, 0.83, 1.42))
    const recoil = Math.sin(Math.PI * ease(time, 0.6, 0.96))
    mother.rotateZ(-0.096 * recoil)
    childHead.rotateX(0.26 * recoil)
    childHead.rotateY(0.14 * ease(time, 0.8, 1.24))
  }
}

export function pinkLaps(scene: T.Scene) {
  const dog = part(scene, 'stray-dog')!
  const head = part(dog, 'head')!
  const bowl = part(scene, 'dog-water-bowl')!
  const water = part(bowl, 'water-surface') ?? bowl
  const tongue = new T.Mesh(
    new T.SphereGeometry(1, 13, 8),
    new T.MeshStandardMaterial({ color: 0xcb6279, roughness: 0.42 }),
  )
  const ring = new T.Mesh(
    new T.TorusGeometry(0.092, 0.004, 5, 28),
    new T.MeshBasicMaterial({ color: 0xd7f9ff, transparent: true, depthWrite: false }),
  )
  ring.rotation.x = Math.PI / 2
  scene.add(tongue, ring)
  const lip = new T.Vector3()
  const target = new T.Vector3()
  return (_: number, time: number) => {
    const dip = ease(time, 1.45, 1.77)
    dog.position.x -= 0.065 * dip
    dog.position.z += 0.07 * dip
    head.rotation.x += 0.22 * dip
    head.localToWorld(lip.set(0, -0.09, 0.205))
    water.getWorldPosition(target)
    target.y = 0.058
    const clock = (Math.max(0, time - 1.65) * 4.7) % 1
    const reach = Math.sin(clock * Math.PI)
    ring.position.copy(target)
    ring.scale.setScalar(0.31 + clock * 0.85)
    ring.material.opacity = dip * reach * 0.44
    tongue.visible = dip > 0.72 && reach > 0.22 && lip.distanceTo(target) < 0.24
    tongue.position.copy(lip).lerp(target, reach * 0.43)
    tongue.lookAt(target)
    tongue.scale.set(0.027, 0.008, lip.distanceTo(target) * reach * 0.42)
  }
}

export function yellowShape(rider: T.Object3D) {
  const chest = part(rider, 'armor-chest')!
  chest.scale.x *= 1.1
  chest.scale.z *= 1.22
  const torso = part(rider, 'torso')
  for (const piece of torso?.children ?? []) {
    if (piece.name.includes('abdomen') || piece.name.includes('jacket')) {
      piece.scale.x *= 1.14
      piece.scale.z *= 1.25
    }
  }
}
