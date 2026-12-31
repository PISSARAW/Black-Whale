import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { buildAuditorium } from '../../../../src/lib/scenery/meteor-city/auditorium'
import { buildSupporting } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import type { Mouths } from './tokyoland'

const { smoothstep } = T.MathUtils
const auditoriumCut = 1.17
const clapCut = 3.64
const crowdCut = 4.91
const mimicCut = 6.72
export const courtyardCut = 11.55
const fps = 24
const coats = [0x917775, 0x7f875b, 0xbb8366, 0x6a8b8c, 0x9e7954, 0x777e9b, 0xa2a287]
const guests = [
  'young-auditorium-spectator',
  'older-auditorium-spectator',
  'first-auditorium-volunteer',
].map((id) => ensembleSupporting.find((item) => item.id === id)!)

function child(room: T.Scene, index: number) {
  const guest = guests[index % guests.length]
  return addInvitationActor(
    room,
    buildSupporting({
      ...guest,
      id: `after-clean-sweep-child-${index}`,
      profile: {
        ...guest.profile,
        height: 0.75 + (index % 5) * 0.052,
        jacket: coats[(index * 5 + Math.floor(index / 5)) % coats.length],
        signatures: [],
      },
    }),
  )
}

function audience(room: T.Scene) {
  const seats = [-5.83, -4.58, -3.58, -2.41, -1.32, 1.19, 2.36, 3.46, 4.65, 5.76]
  return Array.from({ length: 60 }, (_, index) => {
    const row = Math.floor(index / seats.length)
    const col = index % seats.length
    const actor = child(room, index)
    return {
      actor,
      index,
      col,
      row,
      phase: index * 2.397,
      x: seats[col] + 0.1 * Math.sin(index * 2.14),
      z: -5.13 + row * 1.49 - 0.2,
      height: (row + 1) * 0.252,
    }
  })
}
type Seat = ReturnType<typeof audience>[number]

function projection(room: T.Scene, feed: T.Texture) {
  const material = new T.MeshBasicMaterial({ map: feed, color: 0xe7dcbf, toneMapped: true })
  const image = new T.Mesh(new T.PlaneGeometry(6.36, 3.58), material)
  image.position.set(0, 4.2, -13.526)
  const ray = new T.Mesh(
    new T.CylinderGeometry(0.026, 0.74, 26.82, 16, 1, true),
    new T.MeshBasicMaterial({
      color: 0xd3e1ff,
      transparent: true,
      opacity: 0.021,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  const lamp = new T.Vector3(0.55, 4.19, 13.25)
  ray.position.copy(lamp).lerp(image.position, 0.5)
  ray.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, lamp.sub(image.position).normalize())
  room.add(image, ray)
  return material
}

function reachPalm(
  seat: Seat,
  cue: { side: number; height: number; spread: number; stroke: number },
) {
  const { side, height, spread, stroke } = cue
  const { cast } = seat.actor
  const { model, rig } = cast
  const signed = side ? 1 : -1
  const root = rig.arms[side]
  const hinge = model.joints.elbows[side]
  const end = model.joints.hands[side]
  const palm = model.root.localToWorld(
    new T.Vector3(signed * spread, height, 0.279 + 0.026 * stroke),
  )
  const pole = model.root.localToWorld(new T.Vector3(signed * 0.3, height - 0.21, 0.22))
  reachHumanLimb({ root, hinge, end }, palm, { pole })
  end.rotation.y += signed * (0.46 + 0.12 * stroke)
  end.rotation.x -= 0.27
  humanHandRig(end)?.pose('relaxed', 0.9)
}

function face(
  actor: Seat['actor'],
  time: number,
  cue: { joy: number; jaw: number; blinkOffset: number },
) {
  const { joy, jaw, blinkOffset } = cue
  const moment = ((time + blinkOffset) % 4.1) - 2.28
  const blink = Math.exp(-((moment / 0.063) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST,
    eye: (1 - 0.92 * blink) * (1.03 - 0.25 * joy),
    smile: 0.26 + 0.47 * joy,
    cheekRaise: 0.27 * joy,
    jaw: Math.max(jaw, 0.22 * joy),
    teeth: 0.31 * joy,
    brow: 0.25 * joy,
  })
}

function clap(seat: Seat, time: number) {
  const { actor, row, col, phase } = seat
  const { model, rig } = actor.cast
  const up = smoothstep(time, 1.26 + 0.08 * (col % 4), 2.16 + 0.14 * (row % 3))
  const front = row <= 1
  const beat = 0.5 + 0.5 * Math.cos(time * (16 + 0.56 * col) + phase)
  const close = beat ** 4
  const spoken = time >= mimicCut
  model.root.position.set(seat.x, seat.height + 0.025 * up * Math.sin(time * 10 + phase), seat.z)
  model.root.rotation.y = Math.PI + 0.093 * Math.sin(phase)
  model.animate(time + 160, 'idle', {
    motion(pose) {
      pose.head.rotation.x += -0.12 * up + 0.08 * Math.sin(time * 7.3 + phase)
      pose.torso.rotation.y += -0.055 * Math.sin(time * 6 + phase)
      for (const [i, arm] of pose.arms.entries()) {
        const side = i ? 1 : -1
        arm.rotation.set(
          -0.83 - 0.32 * beat * up,
          -side * (0.25 + 0.22 * close),
          side * 0.17 * (1 - close),
        )
        model.joints.elbows[i].rotation.x = -0.99 - 0.31 * close
      }
    },
  })
  if (front) {
    const palmY = rig.torso.getWorldPosition(new T.Vector3()).y - model.root.position.y + 0.03
    for (const side of [0, 1])
      reachPalm(seat, { side, height: palmY, spread: 0.03 + 0.168 * (1 - close), stroke: close })
    face(actor, time, { joy: up * (spoken ? 0.35 : 0.82), jaw: 0, blinkOffset: phase })
  }
}

function imitate(seat: Seat, time: number, { voice, slot }: { voice: Mouths; slot: number }) {
  const { actor, phase } = seat
  const { model } = actor.cast
  const wave = smoothstep(time - slot * 0.049, 6.63, 7.24)
  const beat = Math.sin(time * 5.3 + phase)
  const pump = Math.sin(time * 8 + phase) ** 2
  const modes = [
    [-0.75, -1.48],
    [-1.22, -2.1],
    [-1.17, -0.28],
    [-2.46, -0.76],
    [-0.4, -1.89],
    [-1.99, -2.2],
    [-1.69, -0.27],
  ]
  const [left, right] = modes[slot]
  const jaw =
    slot === 1
      ? (voice.child?.[Math.floor(time * fps)] ?? 0)
      : slot === 5
        ? (voice.second_child?.[Math.floor(time * fps)] ?? 0)
        : 0
  model.root.position.set(
    -2.79 + slot * 0.91 + 0.052 * beat,
    1.069 + 0.07 * wave * pump,
    -7.86 + 0.18 * (slot % 2),
  )
  model.root.rotation.y = Math.PI - 0.28 * Math.sin(slot * 2.21) + 0.21 * beat
  model.animate(time + 160, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.05 * beat
      rig.figure.rotation.z += 0.1 * beat
      rig.torso.rotation.y += 0.14 * beat
      rig.head.rotation.y -= 0.18 * beat
      rig.arms[0].rotation.set(left * wave + 0.22 * beat, -0.13, -0.27 - 0.26 * wave)
      rig.arms[1].rotation.set(right * wave - 0.19 * beat, 0.18, 0.35 + 0.29 * wave)
      model.joints.elbows[0].rotation.x = -0.44 - 0.51 * pump
      model.joints.elbows[1].rotation.x = -0.48 - 0.39 * (1 - pump)
      rig.legs[0].rotation.x -= 0.23 * beat
      rig.knees[0].rotation.x += 0.18 * pump
      rig.knees[1].rotation.x += 0.13 * (1 - pump)
    },
  })
  humanHandRig(model.joints.hands[slot % 2])?.pose(
    slot === 1 || slot === 3 ? 'point' : 'fist',
    0.86,
  )
  face(actor, time, { joy: 0.85, jaw, blinkOffset: phase })
}

function hallCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < clapCut) {
    const pull = smoothstep(time, auditoriumCut, clapCut)
    camera.position.set(0.13 + 0.28 * pull, 3.86 + 0.39 * pull, 2.63 + 1.73 * pull)
    camera.lookAt(0, 3.32, -13.04)
    camera.fov = 46
  } else if (time < crowdCut) {
    const move = smoothstep(time, clapCut, crowdCut)
    camera.position.set(2.94 - 0.21 * move, 1.42 + 0.08 * move, -6.94 - 0.02 * move)
    camera.lookAt(2.38, 1.21, -5.55)
    camera.fov = 38
  } else if (time < mimicCut) {
    const glide = smoothstep(time, crowdCut, mimicCut)
    camera.position.set(1.42 + 0.48 * glide, 1.45 + 0.14 * glide, -7.52 - 0.28 * glide)
    camera.lookAt(2.94, 1.31, -4.98)
    camera.fov = 42
  } else {
    const rise = smoothstep(time, mimicCut, courtyardCut)
    camera.position.set(-0.66 + 0.75 * rise, 2.28 + 0.13 * rise, -12.06 - 0.21 * rise)
    camera.lookAt(0.06, 1.84 + 0.08 * rise, -7.6)
    camera.fov = 48
  }
  camera.updateProjectionMatrix()
}

export function prepareScreeningHall(feed: T.Texture, camera: T.PerspectiveCamera) {
  const room = new T.Scene()
  room.background = new T.Color(0x302728)
  room.fog = new T.FogExp2(0x594139, 0.027)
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
      image.color.setScalar(0.78 - 0.1 * smoothstep(time, 3.1, 9.0) + 0.025 * Math.sin(time * 41))
      for (const seat of audienceSeats) {
        const index = imitation ? frontKids.indexOf(seat.index) : -1
        if (index >= 0) imitate(seat, time, { voice: mouths, slot: index })
        else clap(seat, time)
      }
      hallCamera(camera, time)
    },
  }
}
