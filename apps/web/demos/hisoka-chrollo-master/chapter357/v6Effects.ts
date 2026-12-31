import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '@black-whale/clash/gumProsthesisAppearance'
import { GUM_CAST_FRAMES } from '@black-whale/clash/bungeeTypes'
import { FIGHT_FPS } from '@black-whale/clash/fightClock'
import { flat, block } from '../../../src/lib/scenery/arena/set'
import { contactShadow } from '../lighting'
import { act357, type Cast357 } from './cast'
import { HISOKA_RIGHT } from './hisokaBlocking'
import { ribbon } from './ribbon'
import { makeShalnarkHandset, makeTroupeFigure } from './troupeModels'
import { armToward } from './v6Motion'
import { makeVapour } from './v6Sets'
import type { Shot357 } from './types'

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const e = T.MathUtils.smoothstep
const headAtRest = v(-1.47, 0.14, -0.03)
const phoneAtRest = v(-0.91, 0.036, 0.25)
type Frame = (actors: Cast357[], t: number) => void

function hand(actor: Cast357, side: number) {
  return actor.built.joints.hands[side].getWorldPosition(v(0, 0, 0))
}

function limbCoil(a: T.Vector3, b: T.Vector3, r: number) {
  const middle = a.clone().lerp(b, 0.5)
  const across = b.clone().sub(a).normalize()
  const normal = v(0, 0, 1).cross(across).normalize()
  const high = across.clone().cross(normal).normalize()
  const marks = Array.from({ length: 50 }, (_, i) => {
    const u = i / 49,
      theta = Math.PI * 5 * u
    return middle
      .clone()
      .addScaledVector(across, (u - 0.5) * 0.2 + Math.cos(theta) * a.distanceTo(b) * 0.7)
      .addScaledVector(normal, Math.sin(theta) * r)
      .addScaledVector(high, Math.cos(theta) * r)
  })
  return new T.CatmullRomCurve3(marks)
}

function bind(root: T.Group, shot: Shot357): Frame {
  const upper = ribbon(45, GUM_PROSTHESIS_COLOUR, 0.92),
    lower = ribbon(45, GUM_PROSTHESIS_COLOUR, 0.97)
  const cast = ribbon(25, GUM_PROSTHESIS_COLOUR, 0.94)
  root.add(upper.model, lower.model, cast.model)
  return (actors, t) => {
    const machi = actors.find((actor) => actor.cue.role === 'machi')!
    const hisoka = actors.find((actor) => actor.cue.role === 'hisoka')
    const revised = shot.revision === 7
    const castTime = (24 * GUM_CAST_FRAMES) / (FIGHT_FPS * (shot.frames - 1))
    const take = shot.beat === 'capture' ? e(t, 0.63, revised ? 0.63 + castTime : 0.84) : 1
    const { rig, joints } = machi.built
    const a = hand(machi, 0),
      b = hand(machi, 1)
    if (revised && hisoka) {
      const start = hand(hisoka, HISOKA_RIGHT)
      const arrival = a.clone().lerp(b, 0.5)
      const tip = start.clone().lerp(arrival, take)
      const middle = start
        .clone()
        .lerp(tip, 0.5)
        .add(v(0, 0.045, 0.02))
      cast.place(new T.QuadraticBezierCurve3(start, middle, tip), take > 0 && take < 1 ? 0.91 : 0)
    }
    upper.place(limbCoil(a, b, 0.142), 0.96 * take)
    const soles = joints.feet.map((joint) => joint.getWorldPosition(v(0, 0, 0)))
    lower.place(
      limbCoil(soles[0].add(v(0, 0.2, 0)), soles[1].add(v(0, 0.2, 0)), 0.076),
      0.92 * take,
    )
    if (hisoka && (shot.beat === 'capture' || shot.beat === 'bindLimbs'))
      applyContact(hisoka, { rig, take, revised })
  }
}

function applyContact(
  hisoka: Cast357,
  mark: { rig: Cast357['built']['rig']; take: number; revised: boolean },
) {
  if (mark.take < 0.05) return
  const body = hisoka.built.rig
  mark.rig.torso.updateWorldMatrix(true, false)
  const depth = mark.revised ? -0.225 : -0.12
  const shoulders = [v(-0.21, 0.23, depth), v(0.22, 0.26, depth)].map((p) =>
    mark.rig.torso.localToWorld(p),
  )
  shoulders.forEach((goal, i) => armToward(body, i, hand(hisoka, i).lerp(goal, mark.take)))
  body.figure.updateWorldMatrix(true, true)
}

function afterglow(root: T.Group): Frame {
  const haze = makeVapour(8, 0xb377b6)
  root.add(haze.root)
  return (_actors, t) =>
    haze.cloud.forEach((cloud, i) => {
      const u = (t * 0.81 + i * 0.13) % 1
      const amount = e(t, 0.09, 0.31) * (1 - 0.4 * e(t, 0.72, 1))
      cloud.position.set(
        0.35 * Math.sin(i * 2.91) + u * 0.1,
        1.31 + 0.39 * u,
        -0.66 + 0.31 * Math.cos(i * 2.91),
      )
      cloud.scale.setScalar(0.3 + 0.77 * u)
      cloud.material.opacity = 0.62 * (1 - u) * amount
    })
}

function handHead(root: T.Group, shot: Shot357): Frame {
  const profile = makeTroupeFigure('kortopi')
  const head = profile.rig.head.clone(true)
  head.position.set(0, 0, 0)
  head.rotation.set(0, 0, 0)
  head.scale.multiplyScalar(0.84)
  const shadow = contactShadow()
  const mark = new T.Group()
  mark.name = 'kortopi-flight'
  mark.add(head)
  root.add(mark, shadow)
  const revised = shot.revision === 7
  let release: T.Vector3 | undefined
  let dropped: T.Vector3 | undefined
  return (actors, t) => {
    const hisoka = actors.find((actor) => actor.cue.role === 'hisoka')
    const shalnark = actors.find((actor) => actor.cue.role === 'shalnark')
    const offset = revised ? v(-0.164, -0.145, 0.062) : v(-0.076, -0.11, 0.01)
    let hold = hisoka ? hand(hisoka, HISOKA_RIGHT).add(offset) : headAtRest
    if (revised && shot.beat === 'launch' && hisoka && t >= 0.29) {
      release ??= sampleHand(hisoka, shot, { side: HISOKA_RIGHT, release: 0.29, t }).add(offset)
      hold = release
    }
    let catchAt = shalnark ? cradle(shalnark, revised) : headAtRest
    if (revised && shot.beat === 'strike' && shalnark && t >= 0.43) {
      if (!dropped) {
        act357(shalnark, { t: 0.43, seconds: (0.43 * (shot.frames - 1)) / 24 }, shot)
        dropped = cradle(shalnark, true)
        act357(shalnark, { t, seconds: (t * (shot.frames - 1)) / 24 }, shot)
      }
      catchAt = dropped
    }
    const position = headPath(shot.beat!, t, { hold, catchAt, revised })
    const cutaway = shot.coverage?.kind === 'headFlight'
    const flight = e(t, 0.29, 0.98)
    if (cutaway) keepFlightClear(position, actors, flight)
    mark.position.copy(position)
    const shown = shot.beat === 'headReveal'
    const receiving = ['catchHead', 'strike'].includes(shot.beat!)
    const falling = shot.beat === 'strike' ? e(t, 0.43, 0.99) : 0
    const pitch = shown
      ? 0.23 + 0.18 * t
      : receiving
        ? 0.15 + falling * 0.98
        : Math.PI * 0.45 + Math.sin(t * 3) * 0.38
    const yaw = shot.beat === 'launch' ? t * 5.8 : shown ? -0.45 : receiving ? 2.13 : 1.12
    if (revised && !shown && !receiving && !['aftermathWide', 'swingReveal'].includes(shot.beat!)) {
      const tumble = shot.beat === 'launch' ? flight : 0
      const receive = cutaway ? e(flight, 0.66, 0.998) : 0
      mark.rotation.set(
        T.MathUtils.lerp(0.15 + 0.4 * tumble, 0.15, receive),
        T.MathUtils.lerp(-0.58 + 2.6 * tumble, 2.13, receive),
        T.MathUtils.lerp(-0.13 - 0.23 * tumble, -0.18, receive),
      )
    } else
      mark.rotation.set(
        pitch,
        yaw,
        receiving ? -0.18 - 0.56 * falling : shown ? -0.26 : Math.PI * 0.28,
      )
    shadow.position.set(position.x, 0.016, position.z)
    shadow.scale.set(0.42, 0.3, 1)
    shadow.material.opacity = 0.61 / (1 + 4.7 * position.y)
  }
}

function keepFlightClear(position: T.Vector3, actors: Cast357[], progress: number) {
  const arc = Math.sin(Math.PI * progress)
  position.y += 0.28 * arc
  position.z += 0.27 * arc
  const protection = e(progress, 0, 0.19) * (1 - e(progress, 0.81, 1))
  for (const { built } of actors) {
    const centres = [
      built.rig.head.getWorldPosition(v(0, 0, 0)),
      built.rig.torso.localToWorld(v(0, 0.22, 0.11)),
    ]
    for (const centre of centres) {
      const room = 0.33 ** 2 - (position.x - centre.x) ** 2 - (position.y - centre.y) ** 2
      if (room > 0)
        position.z += Math.max(0, centre.z + Math.sqrt(room) + 0.036 - position.z) * protection
    }
  }
}

function cradle(actor: Cast357, revised: boolean) {
  return hand(actor, 0)
    .lerp(hand(actor, 1), 0.5)
    .add(revised ? v(0.027, 0.121, 0.06) : v(0.068, 0.13, -0.01))
}

function sampleHand(
  actor: Cast357,
  shot: Shot357,
  marks: { side: number; release: number; t: number },
) {
  const { side, release, t } = marks
  act357(actor, { t: release, seconds: (release * (shot.frames - 1)) / 24 }, shot)
  const at = hand(actor, side)
  act357(actor, { t, seconds: (t * (shot.frames - 1)) / 24 }, shot)
  return at
}

function connectStrike(actors: Cast357[], t: number, revised: boolean) {
  const hisoka = actors.find((actor) => actor.cue.role === 'hisoka')!
  const shalnark = actors.find((actor) => actor.cue.role === 'shalnark')!
  const certainty = revised
    ? e(t, 0.27, 0.4) * (1 - e(t, 0.46, 0.54))
    : e(t, 0.22, 0.4) * (1 - e(t, 0.47, 0.73))
  const target = shalnark.built.rig.torso.localToWorld(v(0.02, 0.18, 0.1))
  if (revised) {
    const attacker = hisoka.built.rig.torso.getWorldPosition(v(0, 0, 0))
    const normal = attacker.sub(target)
    normal.y = 0
    target.addScaledVector(normal.normalize(), 0.2)
  }
  armToward(hisoka.built.rig, HISOKA_RIGHT, hand(hisoka, HISOKA_RIGHT).lerp(target, certainty))
}

function chargeFoot(root: T.Group): Frame {
  const rubber = ribbon(36, GUM_PROSTHESIS_COLOUR, 0.85)
  root.add(rubber.model)
  return (actors, t) => {
    const hisoka = actors.find((actor) => actor.cue.role === 'hisoka')!
    const foot = hisoka.built.joints.feet[HISOKA_RIGHT].getWorldPosition(v(0, 0, 0))
    const load = e(t, 0.12, 0.85)
    const marks = Array.from({ length: 33 }, (_, i) => {
      const theta = (i / 32) * Math.PI * 2
      return v(
        foot.x + Math.cos(theta) * (0.08 + 0.1 * load),
        0.018 + 0.022 * Math.sin(theta) ** 2,
        foot.z + Math.sin(theta) * (0.12 + 0.13 * load),
      )
    })
    rubber.place(new T.CatmullRomCurve3(marks), 0.54 * load)
  }
}

function headPath(
  beat: string,
  t: number,
  marks: { hold: T.Vector3; catchAt: T.Vector3; revised: boolean },
) {
  if (beat === 'launch') {
    const u = e(t, 0.29, 0.98)
    if (marks.revised && u > 0) {
      const first = marks.hold.clone().add(v(-0.14, 0.13, 0.68))
      const last = marks.catchAt.clone().add(v(0.21, 0.17, 0.56))
      return new T.CubicBezierCurve3(marks.hold, first, last, marks.catchAt).getPoint(u)
    }
    const arc = Math.sin(Math.PI * u)
    return marks.hold
      .clone()
      .lerp(marks.catchAt, u)
      .add(v(0, 0.26 * arc, 0))
  }
  if (beat === 'catchHead') return marks.catchAt
  if (beat === 'strike') {
    const u = e(t, 0.43, 0.99)
    if (!marks.revised) return marks.catchAt.clone().lerp(headAtRest, u)
    const first = marks.catchAt.clone().add(v(-0.33, -0.37, 0.79))
    const last = headAtRest.clone().add(v(0.22, 0.015, 0.48))
    return new T.CubicBezierCurve3(marks.catchAt, first, last, headAtRest).getPoint(u)
  }
  if (beat === 'aftermathWide' || beat === 'swingReveal') return headAtRest
  return marks.hold
}

function droppedPhone(root: T.Group, shot: Shot357): Frame {
  const device = makeShalnarkHandset()
  const shadow = contactShadow()
  root.add(device, shadow)
  let release: T.Vector3 | undefined
  return (actors, t) => {
    const shalnark = actors.find((actor) => actor.cue.role === 'shalnark')
    const throwing = shalnark?.cue.pose === 'runDrop'
    const u = throwing ? T.MathUtils.clamp((t - 0.39) / 0.43, 0, 1) : 1
    let seed = throwing ? hand(shalnark, 1) : phoneAtRest
    if (shot.revision === 7 && throwing && t >= 0.39) {
      release ??= sampleHand(shalnark, shot, { side: 1, release: 0.39, t })
      seed = release.clone().add(v(-0.045, 0, -0.045))
    }
    device.visible = !throwing || t >= 0.39
    device.position.copy(seed.clone().lerp(phoneAtRest, u * u))
    if (shot.revision === 7 && throwing)
      device.position.add(v(-0.32, 0, 0.22).multiplyScalar(Math.sin(Math.PI * u)))
    device.rotation.set((-Math.PI / 2) * u, 0.21 + 3.15 * u, 0.41)
    shadow.visible = device.visible
    shadow.scale.set(0.21, 0.18, 1)
    shadow.position.set(device.position.x, 0.02, device.position.z)
  }
}

export function crow() {
  const shape = new T.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(0.11, 0.08)
  shape.lineTo(0.42, 0.065)
  shape.lineTo(0.56, -0.052)
  shape.lineTo(0.42, -0.046)
  shape.lineTo(0.47, -0.079)
  shape.lineTo(0.31, -0.072)
  shape.lineTo(0.35, -0.11)
  shape.lineTo(0.22, -0.09)
  shape.lineTo(0.04, -0.055)
  shape.closePath()
  const ink = flat(0x1b1922)
  ink.side = T.DoubleSide
  const body = new T.Group()
  const hull = new T.Mesh(new T.SphereGeometry(1, 12, 8), ink)
  hull.scale.set(0.089, 0.09, 0.192)
  const skull = new T.Mesh(new T.SphereGeometry(0.058, 12, 8), ink)
  skull.position.set(0, 0.055, 0.166)
  body.add(hull, skull, block([0.048, 0.042, 0.138], [0, 0.043, 0.25], 0x32303a))
  const wings = [1, -1].map((side) => {
    const wing = new T.Mesh(new T.ShapeGeometry(shape), ink)
    wing.scale.x = side
    wing.rotation.x = -0.73
    body.add(wing)
    return wing
  })
  return { body, wings }
}

function aftermath(root: T.Group, shot: Shot357): Frame {
  const murder = Array.from({ length: 4 }, () => crow())
  root.add(...murder.map((bird) => bird.body))
  return (actors, t) => {
    const shalnark = actors.find((actor) => actor.cue.pose === 'hanging')
    if (shalnark) {
      const scale = shalnark.built.rig.head
      if (!scale.getObjectByName('park-face-detail')) {
        const spot = new T.Mesh(new T.SphereGeometry(0.024, 9, 7), flat(0x693745))
        spot.name = 'park-face-detail'
        spot.position.set(0.081, -0.073, 0.112)
        spot.scale.set(0.73, 1.28, 0.25)
        scale.add(spot)
      }
    }
    murder.forEach(({ body, wings }, i) => {
      const flight = i > 1 ? e(t, 0.06 + i * 0.038, 0.78) : 0
      body.position.set(
        -1.83 + i * 0.41 + 2.2 * flight,
        0.12 + (i === 1 ? 0.09 : 0) + flight * (1.8 + i * 0.18),
        -0.12 + (i % 3) * 0.6 - 1.12 * flight,
      )
      body.rotation.set(0.13 * flight, 0.65 + i * 0.49 + flight * 0.7, 0)
      wings.forEach((wing, s) => {
        wing.rotation.z = (s ? -1 : 1) * (flight > 0 ? Math.sin(t * 43 + i) * 0.62 : 0.7)
      })
      body.visible = shot.beat === 'swingReveal' || i !== 3
    })
  }
}

export function makeV6Effects(root: T.Group, shot: Shot357) {
  const beat = shot.beat
  const frames: Frame[] = []
  if (!beat) return (_actors: Cast357[], _t: number) => {}
  if (['firstAura', 'machiRecoil'].includes(beat)) frames.push(afterglow(root))
  if (['capture', 'bindLimbs', 'machiThreat', 'depart'].includes(beat))
    frames.push(bind(root, shot))
  if (
    [
      'headReveal',
      'runDrop',
      'gumFoot',
      'launch',
      'catchHead',
      'strike',
      'aftermathWide',
      'swingReveal',
    ].includes(beat)
  )
    frames.push(handHead(root, shot))
  if (beat === 'gumFoot') frames.push(chargeFoot(root))
  if (beat === 'strike') frames.push((actors, t) => connectStrike(actors, t, shot.revision === 7))
  if (
    [
      'runDrop',
      'gumFoot',
      'launch',
      'catchHead',
      'strike',
      'aftermathWide',
      'swingReveal',
    ].includes(beat)
  )
    frames.push(droppedPhone(root, shot))
  if (['aftermathWide', 'swingReveal'].includes(beat) && shot.coverage?.kind !== 'ravenWipe')
    frames.push(aftermath(root, shot))
  return (actors: Cast357[], t: number) => frames.forEach((frame) => frame(actors, t))
}
