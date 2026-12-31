import * as T from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  casinoHisokaOnFloor,
  casinoHisokaPerched,
  casinoPrince,
  casinoPrinceClear,
} from '$lib/tour/casinoEncounterBlocking'
import { mark } from '../../fighting-tserriednich-hisoka/casino'
import { point } from '../../fighting-tserriednich-hisoka/stage'
import { ease, hand, mix, type Actor } from './sets'

const stand = mark(casinoPrince)
const clear = mark(casinoPrinceClear)
const perch = mark(casinoHisokaPerched)
const landing = mark(casinoHisokaOnFloor)
const landingYaw = casinoHisokaOnFloor.heading!
const princeYaw = casinoPrince.heading!
const clearYaw = -1.35
const soleClearance = 0.004
const up = point(0, 1, 0)
const legs = [0, 1] as const

function shoePlane(foot: T.Object3D) {
  const meshes: T.Mesh[] = []
  foot.traverseVisible((part) => {
    if (part instanceof T.Mesh && !part.name.includes('outline')) meshes.push(part)
  })
  const vertex = new T.Vector3()
  return () => {
    let bottom = Infinity
    for (const mesh of meshes) {
      mesh.updateWorldMatrix(true, false)
      const position = mesh.geometry.getAttribute('position')
      for (let i = 0; i < position.count; i++) {
        vertex.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
        bottom = Math.min(vertex.y, bottom)
      }
    }
    return bottom
  }
}

function shoeRig(actor: Actor) {
  actor.play(0, 'idle')
  return legs.map((i) => {
    const { feet } = actor.joints
    const { knees, legs: hips } = actor.rig
    const chain = { root: hips[i], hinge: knees[i], end: feet[i] }
    const offset = actor.root.worldToLocal(chain.end.getWorldPosition(point()))
    const rotation = actor.root.getWorldQuaternion(new T.Quaternion()).invert()
    rotation.multiply(chain.end.getWorldQuaternion(new T.Quaternion()))
    const bottom = shoePlane(chain.end)
    const sole = chain.end.getWorldPosition(point()).y - bottom()
    return { chain, offset, rotation, bottom, sole }
  })
}

type Shoe = ReturnType<typeof shoeRig>[number]

function footprint(
  shoe: Shoe,
  at: T.Vector3,
  { angle, height = 0 }: { angle: number; height?: number },
) {
  const anchor = shoe.offset.clone().applyAxisAngle(up, angle).add(at)
  anchor.y = at.y + shoe.sole + height + soleClearance
  return anchor
}

function holdShoe(shoe: Shoe, anchor: T.Vector3, yaw: number) {
  const { chain } = shoe
  const forward = point(Math.sin(yaw), 0, Math.cos(yaw))
  const kneeAim = chain.root.getWorldPosition(point()).addScaledVector(forward, 0.5)
  reachHumanLimb(chain, anchor, { pole: kneeAim })
  const flat = new T.Quaternion().setFromAxisAngle(up, yaw).multiply(shoe.rotation)
  const parent = chain.end.parent!.getWorldQuaternion(new T.Quaternion())
  chain.end.quaternion.copy(parent.invert().multiply(flat))
}

function protectFloor(actor: Actor, shoes: readonly Shoe[], level: number) {
  const bottom = Math.min(...shoes.map((shoe) => shoe.bottom()))
  actor.root.position.y += Math.max(0, level + soleClearance - bottom)
}

function accent(time: number, start: number, { peak, end }: { peak: number; end: number }) {
  return ease(time, start, peak) * (1 - ease(time, peak, end))
}

export function casinoBlocking(hisoka: Actor, prince: Actor) {
  const hisokaShoes = shoeRig(hisoka)
  const princeShoes = shoeRig(prince)

  function hisokaAction(age: number) {
    const travel = ease(age, 0.23, 0.8)
    const drop = ease(age, 0.57, 1.035)
    const leap = 0.21 * accent(age, 0.22, { peak: 0.45, end: 0.8 })
    hisoka.root.position.copy(perch).lerp(landing, travel)
    hisoka.root.position.y = mix(perch.y, landing.y, drop) + leap
    const load = accent(age, 0.95, { peak: 1.08, end: 1.58 })
    hisoka.rig.figure.position.y -= 0.05 * load
    hisoka.rig.torso.rotation.x += 0.17 * load
    if (age <= 0.25 || age >= 1.015) {
      const perchContact = age <= 0.25
      const contact = perchContact ? perch : landing
      for (const shoe of hisokaShoes)
        holdShoe(shoe, footprint(shoe, contact, { angle: landingYaw }), landingYaw)
      protectFloor(hisoka, hisokaShoes, contact.y)
    } else {
      protectFloor(hisoka, hisokaShoes, travel < 0.63 ? perch.y : landing.y)
    }
    const cut = accent(age, 0.73, { peak: 1.02, end: 1.33 })
    hand(hisoka, 1, {
      to: [mix(-3.33, -3.09, cut), mix(2.84, 3.15, cut), mix(0.9, 1.22, cut)],
      pose: 'book',
      weight: ease(age, 0.64, 0.83) * (1 - ease(age, 1.32, 1.46)),
    })
  }

  function princeAction(age: number, escaped: boolean) {
    if (!escaped) {
      for (const shoe of princeShoes)
        holdShoe(shoe, footprint(shoe, stand, { angle: princeYaw }), princeYaw)
      protectFloor(prince, princeShoes, stand.y)
      return
    }

    const slide = ease(age, 0.81, 1.51)
    const turn = ease(age, 0.95, 1.54)
    const angle = mix(princeYaw, clearYaw, turn)
    prince.root.position.copy(stand).lerp(clear, slide)
    prince.root.rotation.y = angle
    const crouch = ease(age, 1.03, 1.42)
    prince.rig.figure.position.y = -0.228 * crouch
    prince.rig.figure.rotation.x += 0.1 * crouch
    for (const i of legs) {
      const shoe = princeShoes[i]
      const start = i === 0 ? 0.82 : 1.02
      const finish = i === 0 ? 1.28 : 1.57
      const swing = ease(age, start, finish)
      const footprintStart = footprint(shoe, stand, { angle: princeYaw })
      const footprintEnd = footprint(shoe, clear, { angle: clearYaw })
      const ankle = footprintStart.lerp(footprintEnd, swing)
      ankle.y += 0.11 * Math.sin(swing * Math.PI)
      holdShoe(shoe, ankle, mix(princeYaw, clearYaw, swing))
    }
    protectFloor(prince, princeShoes, stand.y)
  }

  return {
    perch() {
      protectFloor(hisoka, hisokaShoes, perch.y)
      protectFloor(prince, princeShoes, stand.y)
    },
    play(age: number, escaped: boolean) {
      hisokaAction(age)
      princeAction(age, escaped)
    },
  }
}
