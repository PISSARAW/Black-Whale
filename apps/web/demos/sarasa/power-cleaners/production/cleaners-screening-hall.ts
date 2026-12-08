import * as T from 'three'
import { drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
import { humanHandRig } from '$lib/tour/humanHandRig'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { buildAuditorium } from '../../meteor-city/auditorium'
import { buildSupporting } from '../../meteor-city/cast/castModel'
import { ensembleSupporting } from '../../meteor-city/cast/ensembleSupporting'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import type { Mouths } from './tokyoland'

const { smoothstep, lerp } = T.MathUtils
const auditoriumCut = 1.17
const clapCut = 3.64
const crowdCut = 4.91
const mimicCut = 6.72
export const courtyardCut = 11.55
const fps = 24
const coats = [0x917775, 0x7f875b, 0xbb8366, 0x6a8b8c, 0x9e7954, 0x777e9b, 0xa2a287]
const guests = ['young-auditorium-spectator', 'older-auditorium-spectator', 'first-auditorium-volunteer']
  .map((id) => ensembleSupporting.find((item) => item.id === id)!)

function child(room: T.Scene, index: number) {
  const guest = guests[index % guests.length]
  return addInvitationActor(room, buildSupporting({
    ...guest,
    id: `after-clean-sweep-child-${index}`,
    profile: {
      ...guest.profile, height: .75 + index % 5 * .052,
      jacket: coats[(index * 5 + Math.floor(index / 5)) % coats.length], signatures: [],
    },
  }))
}

function audience(room: T.Scene) {
  const seats = [-5.83, -4.58, -3.58, -2.41, -1.32, 1.19, 2.36, 3.46, 4.65, 5.76]
  return Array.from({ length: 60 }, (_, index) => {
    const row = Math.floor(index / seats.length)
    const col = index % seats.length
    const actor = child(room, index)
    return {
      actor, index, col, row, phase: index * 2.397,
      x: seats[col] + .10 * Math.sin(index * 2.14),
      z: -5.13 + row * 1.49 - .20,
      height: (row + 1) * .252,
    }
  })
}
type Seat = ReturnType<typeof audience>[number]

function projection(room: T.Scene, feed: T.Texture) {
  const material = new T.MeshBasicMaterial({ map: feed, color: 0xe7dcbf, toneMapped: true })
  const image = new T.Mesh(new T.PlaneGeometry(6.36, 3.58), material)
  image.position.set(0, 4.2, -13.526)
  const ray = new T.Mesh(
    new T.CylinderGeometry(.026, .74, 26.82, 16, 1, true),
    new T.MeshBasicMaterial({ color: 0xd3e1ff, transparent: true, opacity: .021,
      blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
  )
  const lamp = new T.Vector3(.55, 4.19, 13.25)
  ray.position.copy(lamp).lerp(image.position, .5)
  ray.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, lamp.sub(image.position).normalize())
  room.add(image, ray)
  return material
}

function reachPalm(seat: Seat, cue: { side: number; height: number; spread: number; stroke: number }) {
  const { side, height, spread, stroke } = cue
  const { cast } = seat.actor
  const { model, rig } = cast
  const signed = side ? 1 : -1
  const root = rig.arms[side]
  const hinge = model.joints.elbows[side]
  const end = model.joints.hands[side]
  const palm = model.root.localToWorld(new T.Vector3(signed * spread, height, .279 + .026 * stroke))
  const pole = model.root.localToWorld(new T.Vector3(signed * .30, height - .21, .22))
  reachHumanLimb({ root, hinge, end }, palm, { pole })
  end.rotation.y += signed * (.46 + .12 * stroke)
  end.rotation.x -= .27
  humanHandRig(end)?.pose('relaxed', .9)
}

function face(actor: Seat['actor'], time: number, cue: { joy: number; jaw: number; blinkOffset: number }) {
  const { joy, jaw, blinkOffset } = cue
  const moment = ((time + blinkOffset) % 4.1) - 2.28
  const blink = Math.exp(-((moment / .063) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST, eye: (1 - .92 * blink) * (1.03 - .25 * joy), smile: .26 + .47 * joy,
    cheekRaise: .27 * joy, jaw: Math.max(jaw, .22 * joy), teeth: .31 * joy, brow: .25 * joy,
  })
}

function clap(seat: Seat, time: number) {
  const { actor, row, col, phase } = seat
  const { model, rig } = actor.cast
  const up = smoothstep(time, 1.26 + .08 * (col % 4), 2.16 + .14 * (row % 3))
  const front = row <= 1
  const beat = .5 + .5 * Math.cos(time * (16 + .56 * col) + phase)
  const close = beat ** 4
  const spoken = time >= mimicCut
  model.root.position.set(seat.x, seat.height + .025 * up * Math.sin(time * 10 + phase), seat.z)
  model.root.rotation.y = Math.PI + .093 * Math.sin(phase)
  model.animate(time + 160, 'idle', {
    motion(pose) {
      pose.head.rotation.x += -.12 * up + .08 * Math.sin(time * 7.3 + phase)
      pose.torso.rotation.y += -.055 * Math.sin(time * 6 + phase)
      for (const [i, arm] of pose.arms.entries()) {
        const side = i ? 1 : -1
        arm.rotation.set(-.83 - .32 * beat * up, -side * (.25 + .22 * close), side * .17 * (1 - close))
        model.joints.elbows[i].rotation.x = -.99 - .31 * close
      }
    },
  })
  if (front) {
    const palmY = rig.torso.getWorldPosition(new T.Vector3()).y - model.root.position.y + .03
    for (const side of [0, 1]) reachPalm(seat, { side, height: palmY, spread: .030 + .168 * (1 - close), stroke: close })
    face(actor, time, { joy: up * (spoken ? .35 : .82), jaw: 0, blinkOffset: phase })
  }
}

function imitate(seat: Seat, time: number, voice: Mouths, slot: number) {
  const { actor, phase } = seat
  const { model } = actor.cast
  const wave = smoothstep(time - slot * .049, 6.63, 7.24)
  const beat = Math.sin(time * 5.3 + phase)
  const pump = Math.sin(time * 8 + phase) ** 2
  const modes = [
    [-.75, -1.48], [-1.22, -2.10], [-1.17, -.28],
    [-2.46, -.76], [-.40, -1.89], [-1.99, -2.20], [-1.69, -.27],
  ]
  const [left, right] = modes[slot]
  const jaw = slot === 1 ? voice.child?.[Math.floor(time * fps)] ?? 0
    : slot === 5 ? voice.second_child?.[Math.floor(time * fps)] ?? 0 : 0
  model.root.position.set(-2.79 + slot * .91 + .052 * beat, 1.069 + .07 * wave * pump, -7.86 + .18 * (slot % 2))
  model.root.rotation.y = Math.PI - .28 * Math.sin(slot * 2.21) + .21 * beat
  model.animate(time + 160, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += .05 * beat
      rig.figure.rotation.z += .10 * beat
      rig.torso.rotation.y += .14 * beat
      rig.head.rotation.y -= .18 * beat
      rig.arms[0].rotation.set(left * wave + .22 * beat, -.13, -.27 - .26 * wave)
      rig.arms[1].rotation.set(right * wave - .19 * beat, .18, .35 + .29 * wave)
      model.joints.elbows[0].rotation.x = -.44 - .51 * pump
      model.joints.elbows[1].rotation.x = -.48 - .39 * (1 - pump)
      rig.legs[0].rotation.x -= .23 * beat
      rig.knees[0].rotation.x += .18 * pump
      rig.knees[1].rotation.x += .13 * (1 - pump)
    },
  })
  humanHandRig(model.joints.hands[slot % 2])?.pose(slot === 1 || slot === 3 ? 'point' : 'fist', .86)
  face(actor, time, { joy: .85, jaw, blinkOffset: phase })
}

function hallCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < clapCut) {
    const pull = smoothstep(time, auditoriumCut, clapCut)
    camera.position.set(.13 + .28 * pull, 3.86 + .39 * pull, 2.63 + 1.73 * pull)
    camera.lookAt(0, 3.32, -13.04)
    camera.fov = 46
  } else if (time < crowdCut) {
    const move = smoothstep(time, clapCut, crowdCut)
    camera.position.set(2.94 - .21 * move, 1.42 + .08 * move, -6.94 - .02 * move)
    camera.lookAt(2.38, 1.21, -5.55)
    camera.fov = 38
  } else if (time < mimicCut) {
    const glide = smoothstep(time, crowdCut, mimicCut)
    camera.position.set(1.42 + .48 * glide, 1.45 + .14 * glide, -7.52 - .28 * glide)
    camera.lookAt(2.94, 1.31, -4.98)
    camera.fov = 42
  } else {
    const rise = smoothstep(time, mimicCut, courtyardCut)
    camera.position.set(-.66 + .75 * rise, 2.28 + .13 * rise, -12.06 - .21 * rise)
    camera.lookAt(.06, 1.84 + .08 * rise, -7.60)
    camera.fov = 48
  }
  camera.updateProjectionMatrix()
}

export function prepareScreeningHall(feed: T.Texture, camera: T.PerspectiveCamera) {
  const room = new T.Scene()
  room.background = new T.Color(0x302728)
  room.fog = new T.FogExp2(0x594139, .027)
  const structure = buildAuditorium()
  room.add(structure)
  const lights = new T.PointLight(0xffcd93, 26, 22, 1.17)
  lights.position.set(1.1, 5.73, -2.86)
  const warmth = new T.DirectionalLight(0xffe6c6, 1.24)
  warmth.position.set(-5.3, 5.02, -9.83)
  room.add(lights, warmth, new T.HemisphereLight(0xe4dfee, 0x825c50, 1.71))
  const image = projection(room, feed)
  const audienceSeats = audience(room)
  const frontKids = [0, 1, 3, 4, 5, 6, 8]

  return {
    room,
    update(time: number, mouths: Mouths) {
      const imitation = time >= mimicCut
      lights.intensity = 24 + 20 * smoothstep(time, 1.21, 4.55)
      image.color.setScalar(.78 - .10 * smoothstep(time, 3.1, 9.0) + .025 * Math.sin(time * 41))
      for (const seat of audienceSeats) {
        const index = imitation ? frontKids.indexOf(seat.index) : -1
        if (index >= 0) imitate(seat, time, mouths, index)
        else clap(seat, time)
      }
      hallCamera(camera, time)
    },
  }
}
