import { holdPhone } from './handset'
import { speak } from './articulation'
import * as T from 'three'
import { reach, pos } from './returnCast'
const { sin, cos, PI, exp, max, min } = Math
const smooth = T.MathUtils.smoothstep
const pulse = (t: number, c: number, w: number) => exp(-(((t - c) / w) ** 2))
type Node = T.Object3D
type Axis = 'x' | 'y' | 'z'
type Update = (u: number, t: number) => void
const has = (word: string, list: string) => list.split(' ').includes(word)

export function animateActor({
  o,
  e,
  key,
  code,
  board,
  speech,
  ref,
  joint,
  bind,
  head,
  duration,
  index,
  beat,
  g,
  travel,
  ride,
  locked,
  moves,
  turn,
  tight,
  bounce,
  course,
  travelDist,
  stride,
  impact,
  root,
}: {
  o: Node
  e: string
  key: string
  code: string
  board: string[]
  speech: string
  ref: string
  joint: (o: Node, n: string) => Node | undefined
  bind: (o?: Node) => Node | undefined
  head: Node
  duration: number
  index: number
  beat: number
  g: string
  travel: boolean
  ride: boolean
  locked: boolean
  moves: Update[]
  turn: (o: Node | undefined, a: Axis, x: number) => void
  tight: boolean
  bounce: (t: number) => number
  course: T.Vector3
  travelDist: number
  stride: (t: number) => number
  impact: boolean
  root: T.Group
}) {
  const lead = !!o.userData.acting
  const asleep =
    has(e, 'sleep shut wince') ||
    key === 'P27.06' ||
    (code === 'P' && has(key, 'P26.07 P27.01 P27.02 P27.03 P27.04 P27.07 P28.01 P28.02 P28.04'))
  const tense = has(e, 'angry furious scold shout rage threaten stern hostile')
  const shock = has(e, 'stunned alarm surprise shocked fear startled panic shock')
  const smile = has(e, 'delighted grin smile laugh excited sly')
  const side = Number(board[1]) < 0 ? 1 : -1
  const speaker = code ? speech.indexOf(code) : -1
  const timeOffset =
    speaker >= 0 && speech.length > 1 && ref !== 'P35.01' ? speaker / speech.length : 0
  const length = speech.length > 1 && ref !== 'P35.01' ? 1 / speech.length : 1
  const focus = lead ? 1 : 0.32
  const body = joint(o, 'torso'),
    arm = joint(o, 'shoulder-right'),
    left = joint(o, 'shoulder-left'),
    elbow = joint(o, 'elbow-right'),
    wrist = joint(o, 'hand-right'),
    fore = joint(o, 'elbow-left')
  bind(o)
  const eyes = ['left', 'right'].map((side) => {
    const eye = joint(head, 'face-eye-' + side)
    const brow =
      code === 'D' || code === 'W'
        ? bind(
            head.children.find(
              (n) =>
                n.name === (code === 'D' ? 'Arcade' : 'Sourcil') &&
                (code === 'D'
                  ? n.position.x < 0
                  : (n as T.Mesh).geometry.getAttribute('position').getX(0) < 0) ===
                  (side === 'left'),
            ),
          )
        : joint(head, 'face-brow-' + side)
    return { eye, brow, pupil: eye && joint(eye, 'eye-pupil') }
  })
  const mouth = bind(
    head.children.find((v) => v.name.startsWith('Expression ·')) ??
      head.getObjectByName('Voix') ??
      head.getObjectByName('Bouche') ??
      head.getObjectByName('face-mouth'),
  )
  const articulate =
    speaker >= 0
      ? speak(
          head,
          mouth,
          ref,
          code,
          duration * length,
          smile,
          tense,
          has(e, 'shout rage laugh yell delighted call'),
        )
      : undefined
  const worried = has(e, 'worried uneasy sad plea pensive pain weak')
  const seed =
    (Number(key.slice(1, 3)) * 17 + Number(key.slice(4)) * 7 + code.charCodeAt(0) || index) % 19
  const blinkAt = 0.32 + (duration - 0.64) * (0.18 + (0.64 * seed) / 18)
  const blinkTime = T.MathUtils.clamp(
    Math.abs(blinkAt - beat * duration) < 0.24 && (shock || tense) ? blinkAt + 0.36 : blinkAt,
    0.18,
    duration - 0.21,
  )
  const holdGaze =
    board[0].endsWith('e') || has(ref, 'P35.03-A P55.08-A P60.02 P32.05-A P27.05-A P48.01-A')
  const dropBeat = has(ref, 'P24.08 P24.09') && g === 'drops'
  const phase = index * 1.72 + beat * 3
  const active = !asleep && !(key === 'P62.03' && code !== 'P')
  const run = g === 'run' || (code === 'K' && has(key, 'P06.06 P07.02 P11.04'))
  const walk =
    run ||
    g === 'step' ||
    (travel && has(code, 'K P')) ||
    (key === 'P37.01' && has(code, 'T L J')) ||
    (key === 'P42.06' && has(code, 'K P'))
  const rider =
    ride &&
    (code === 'K' || (code === 'P' && key !== 'P61.02' && key !== 'P62.02')) &&
    !has(key, 'P25.01 P25.02 P25.03')
  const still =
    locked ||
    board[0].endsWith('h') ||
    ref === 'P37.06-A' ||
    has(g, 'drops drink glasses beard chin ears phone self map eyes') ||
    has(key, 'P09.02 P20.01 P21.01 P55.05')
  if (wrist && board[0].endsWith('h') && has(g, 'point two three')) {
    const digit = g === 'three' ? 1 : g === 'two' ? 2 : 3
    const joints = ['proximal', 'middle', 'distal'].map((name) =>
      joint(wrist, 'hand-right-finger-' + digit + '-' + name),
    )
    moves.push((u, t) => {
      const lift = 1 - smooth(t, 0.1, 0.48)
      joints.forEach((bone, i) => turn(bone, 'x', -[0.88, 1.08, 0.76][i] * lift))
      turn(wrist, 'z', -0.085 * lift + 0.034 * pulse(u, beat, 0.18))
    })
  }
  const amp = tight ? 0.45 : 1
  moves.push((u, t) => {
    const freeze = key === 'P62.03' ? 1 - smooth(t, 2.1, 3) : 1
    const breath = sin(t * (asleep ? 1.65 : tense ? 3.9 : 2.35) + phase) * freeze
    const hit = pulse(u, beat, 0.145) * freeze
    const settle = smooth(u, beat - 0.28, beat + 0.12)
    const start = 1 - settle
    const blinkAtTime = (x: number) => smooth(x, -0.093, 0) * (1 - smooth(x, 0.025, 0.165))
    const blink = dropBeat
      ? blinkAtTime(t - duration * 0.595)
      : active && !holdGaze && duration > 1.3
        ? Math.max(
            blinkAtTime(t - blinkTime),
            duration > 6
              ? blinkAtTime(t - (blinkTime > duration / 2 ? blinkTime - 2.85 : blinkTime + 2.85))
              : 0,
          )
        : 0
    const phrase = (u - timeOffset) / length
    const voice = articulate?.(phrase, t, hit) ?? 0
    if (!articulate && mouth && smile) {
      mouth.scale.x *= 0.92 + 0.08 * settle
      if (mouth.getObjectByName('Bouche ouverte')) mouth.scale.y *= 0.64 + 0.3 * hit + 0.06 * settle
    }
    const glance = active
      ? focus *
        (smooth(t, beat * duration - 0.2, beat * duration - 0.12) -
          smooth(t, beat * duration + 0.27, beat * duration + 0.48))
      : 0
    const reaction = active ? focus * pulse(t, beat * duration - 0.075, 0.24) : 0
    for (const [i, { eye, brow, pupil }] of eyes.entries()) {
      if (eye)
        eye.scale.y *=
          (1 - 0.96 * blink) * (1 + (shock ? 0.16 : tense ? -0.11 : smile ? -0.075 : 0) * hit)
      if (pupil && active) {
        if (dropBeat) pupil.position.y += 0.008 * (smooth(u, 0, 0.24) - smooth(u, 0.6, 0.81))

        pupil.position.x += side * 0.0045 * glance
        pupil.position.y += 0.003 * (shock ? 1 : -1) * reaction
      }
      if (brow) {
        brow.position.y +=
          (shock ? 0.013 : tense ? -0.007 : worried ? 0.006 : 0.003) * reaction * (i ? 0.88 : 1) -
          0.0015 * blink
        brow.rotation.z += (i ? 1 : -1) * (tense ? 0.08 : worried ? -0.09 : -0.026) * reaction
      }
    }
    if (!still) {
      turn(body, 'x', 0.012 * breath + focus * 0.024 * hit)
      turn(head, 'x', amp * (0.018 * breath + (active ? 0.048 * hit : 0) + voice * 0.026))
      if (active) turn(head, 'y', side * amp * focus * (g === 'turn' ? -0.48 : -0.112) * start)
      if (shock) turn(head, 'x', -0.12 * hit * amp)
      if (g === 'bow' || g === 'fold' || g === 'nod') {
        turn(body, 'x', -0.22 * start)
        turn(head, 'x', -0.27 * start + 0.055 * hit)
      }
      if (g === 'lean' || g === 'desk') turn(body, 'x', -0.14 * start)
      if (g === 'wave' || g === 'call' || (key === 'P61.02' && code === 'K')) {
        turn(fore, 'z', 0.31 * sin(t * 7) * freeze)
        turn(left, 'z', 0.14 * cos(t * 7) * freeze)
      }
      if (has(g, 'point warn two three promise indicate') && !has(key, 'P08.05 P09.05')) {
        turn(arm, 'x', 0.37 * start)
        turn(elbow, 'x', 0.42 * start - 0.105 * hit)
        turn(wrist, 'z', 0.14 * hit)
      }
      if (has(g, 'offer reach stop threaten protest aside')) {
        turn(arm, 'x', 0.63 * start)
        turn(elbow, 'x', -0.48 * start)
      }
      if (g === 'write') {
        turn(wrist, 'y', 0.15 * sin(t * 17))
        turn(elbow, 'x', 0.04 * sin(t * 5))
        turn(head, 'y', 0.065 * sin(t * 2))
      }
      if (g === 'fists' || g === 'thanks') {
        turn(elbow, 'x', -0.17 * hit)
        turn(fore, 'x', -0.17 * hit)
      }
      if (has(g, 'spread jump celebrate burst')) {
        turn(left, 'z', 0.72 * start)
        turn(arm, 'z', -0.72 * start)
      }
      if (g === 'jump' || g === 'celebrate')
        o.position.y += 0.14 * max(0, 1 - ((u - beat) / 0.17) ** 2)
      if (g === 'search') {
        turn(body, 'y', 0.18 * sin(u * PI * 2))
        turn(arm, 'x', 0.22 * cos(u * PI * 2))
      }
      if (e === 'laugh') {
        turn(body, 'x', 0.055 * sin(18 * t))
        turn(head, 'x', -0.1 * hit)
      }
    }
    if (rider) {
      o.position.y += bounce(t)
      o.position.addScaledVector(course, (u - 0.5) * travelDist)
      turn(body, 'x', 0.03 * cos(stride(t)))
    }
  })
  if (walk) {
    const axis = new T.Vector3(0, 0, 1).applyQuaternion(o.quaternion)
    const distance = run
      ? min(duration * 2.7, key === 'P07.02' ? 5 : 1.7)
      : travel
        ? travelDist
        : 0.52
    for (const s of ['left', 'right']) {
      const hip = joint(o, 'hip-' + s),
        knee = joint(o, 'knee-' + s),
        foot = joint(o, 'foot-' + s)
      moves.push((u, t) => {
        const phase = (run ? t * 10.8 : travel ? t * 5.4 : u * PI) + (s === 'left' ? PI : 0)
        const swing = cos(phase) * (run ? 0.62 : 0.32),
          bend = max(0, sin(phase)) * (run ? 1.05 : 0.56)
        if (hip) hip.rotation.x = -swing - bend * 0.42
        if (knee) knee.rotation.x = 0.06 + bend
        if (foot) foot.rotation.x = swing - 0.4 * bend
        const shoulder = s === 'left' ? left : arm
        if (
          shoulder &&
          g !== 'spread' &&
          !(s === 'right' && o.getObjectByName('Téléphone')?.visible)
        )
          shoulder.rotation.x = swing - 0.12
        if (s === 'left') {
          o.position.addScaledVector(axis, (u - 0.5) * distance)
          o.position.y += (run ? 0.075 : 0.027) * Math.abs(sin(phase))
        }
      })
    }
  }
  if (ref === 'P42.02' && code === 'P' && o.parent?.name === 'Appui au sol') {
    const pivot = bind(o.parent)!
    moves.push((u) => {
      const fall = smooth(u * (0.46 + 0.54 * u), 0, 0.74)
      pivot.rotation.set(1.48 * fall, -2.62, -0.13 * sin(PI * fall), 'YXZ')
      pivot.position.y = 0.8 * cos(fall * 1.48) + 0.17 * fall + 0.037 * pulse(u, 0.9, 0.047)
      pivot.position.z += 0.63 * (1 - fall)
      turn(left, 'z', -0.48 * sin(PI * fall))
      turn(arm, 'x', -1.75 * smooth(u, 0.15, 0.68))
      turn(left, 'x', -1.42 * smooth(u, 0.07, 0.63))
    })
  }
  if (key === 'P42.01' && code === 'L') {
    const leg = joint(o, 'hip-left')
    moves.push((u) => turn(leg, 'x', 0.66 * (1 - smooth(u, 0, 0.44))))
  }
  if (ref === 'P44.01' && code === 'K')
    moves.push((u) => {
      turn(o, 'y', 1.33 * (1 - smooth(u, 0.03, 0.81)))
      o.position.y += 0.105 * sin(u * PI)
      o.position.x += 0.38 * (0.5 - u)
    })
  if (impact) {
    const kick = ref === 'P47.02',
      double = ref === 'P46.01',
      follow = ref === 'P45.01'
    const hip = joint(o, 'hip-right'),
      knee = joint(o, 'knee-right')
    moves.push((u) => {
      const before = follow ? 0 : 1 - smooth(u, 0.09, 0.5)
      const after = smooth(u, follow ? 0 : 0.5, follow ? 0.86 : 0.94)
      const recoil = follow ? 0.34 + 0.66 * after : ref === 'P44.02' ? 0.34 * after : after
      if (code === 'K') {
        o.position.x -= double ? 0 : 0.27 * before + 0.09 * after
        turn(body, 'y', 0.51 * before - 0.14 * after)
        if (kick) {
          turn(hip, 'x', 0.87 * before + 0.5 * after)
          turn(knee, 'x', 1.18 * before + 0.37 * after)
        } else {
          turn(arm, 'x', 0.65 * before + 0.23 * after)
          turn(elbow, 'x', -1.42 * before - 0.35 * after)
          if (double) {
            turn(left, 'x', -0.5 * before)
            turn(fore, 'x', -1.17 * before)
          }
        }
      } else {
        const sign = code === 'T' ? -1 : 1
        o.position.x += sign * 0.31 * recoil
        turn(body, 'x', kick ? 0.47 * recoil : -0.21 * recoil)
        turn(head, 'z', sign * 0.34 * recoil)
        turn(head, 'y', sign * 0.4 * recoil)
      }
    })
  }
  if (ref === 'P26.04-A' && code === 'K') {
    const map = joint(root, 'Itinéraire')!
    moves.push((u) =>
      reach(
        o,
        'right',
        map.localToWorld(new T.Vector3(0.105, 0.024, 0.094 - 0.19 * smooth(u, 0.14, 0.82))),
        [1, -1, -1],
      ),
    )
  }
  if (ref === 'P40.05' && code === 'P') {
    const phone = joint(o, 'Téléphone')!
    moves.push((u) => {
      const lift = smooth(u, 0.08, 0.72)
      holdPhone(o, phone, lift, smooth(u, 0.48, 0.98))
    })
  }
  if (code === 'P' && ref !== 'P40.05' && o.getObjectByName('Téléphone')?.visible) {
    const phone = joint(o, 'Téléphone')!
    moves.push(() => holdPhone(o, phone))
  }
  if (code === 'L' && has(ref, 'P50.04 P50.07 P51.01')) {
    const phone = joint(o, 'Téléphone')!
    moves.push((u) => holdPhone(o, phone, 1, ref === 'P50.04' ? smooth(u, 0.35, 0.92) : 1))
  }
  if (ref === 'P09.02' && code === 'S') {
    const book = joint(root, 'Roman de Sheila · D Hunter')!
    moves.push((u) => {
      book.position.y -= 0.059 * (1 - smooth(u, 0, 0.37))
      book.rotation.y += 0.105 * (1 - smooth(u, 0.07, 0.45))
      reach(o, 'left', pos(book).add(new T.Vector3(0.093, -0.126, 0.04)), [-1, -1, 0])
    })
  }
  if (ref === 'P09.05' && code === 'S') {
    moves.push((u) => {
      const ask = smooth(u, 0.08, 0.28) - smooth(u, 0.66, 0.94)
      reach(
        o,
        'right',
        head.localToWorld(new T.Vector3(0.11, -0.29 + 0.17 * ask, 0.238)),
        [1, -1, 0.3],
      )
      turn(left, 'x', -0.29 * ask)
    })
  }
  if (key === 'P27.05' && code === 'K') {
    const hand = joint(o, 'hand-right')!,
      knee = joint(o, 'knee-left')
    const anchor = pos(hand)
    moves.push((u, t) => {
      const arc = 0.155 * sin(t * 3.1) * exp(-t * 0.39)
      turn(o, 'z', arc)
      turn(knee, 'x', -0.4 * sin(t * 5.2))
      turn(left, 'z', 0.53 * sin(t * 3.1 + 0.2))
      o.position.add(anchor.clone().sub(pos(hand)))
    })
  }
  if (key === 'P48.01' && code === 'P') {
    moves.push((u) => {
      const open = ref === key ? 1 - smooth(u, 0, 0.26) : 0.055 * pulse(u, 0.37, 0.22)
      turn(left, 'x', 0.67 * open)
      turn(fore, 'x', -0.59 * open)
    })
  }
  if (key === 'P60.02' && code === 'K') {
    moves.push((u) => {
      turn(head, 'x', 0.09 * pulse(u, 0.34, 0.22) - 0.065 * smooth(u, 0.58, 0.9))
      for (const { brow, pupil } of eyes) {
        if (brow) brow.position.y += 0.012 * smooth(u, 0.18, 0.46)
        if (pupil) pupil.position.y -= 0.009 * pulse(u, 0.34, 0.19)
      }
      if (mouth) mouth.rotation.z -= 0.06 * smooth(u, 0.71, 0.99)
    })
  }
  if (ref === 'P10.02' && code === 'S') {
    const flask = joint(root, 'Gourde de Sheila')!
    const tip = head.localToWorld(new T.Vector3(0.03, -0.103, 0.198))
    moves.push((u) => {
      const down = 1 - smooth(u, 0.05, 0.31) + smooth(u, 0.66, 0.91)
      flask.rotateX(-down * 0.61)
      flask.position
        .copy(tip)
        .sub(new T.Vector3(0, 0.39 * flask.scale.y, 0).applyQuaternion(flask.quaternion))
      flask.position.y -= 0.165 * down
      reach(o, 'right', flask.localToWorld(new T.Vector3(0.074, 0.21, 0.03)), [1, -1, 0.3])
      reach(o, 'left', flask.localToWorld(new T.Vector3(-0.106, 0.102, 0.067)), [-1, -1, 0.45])
    })
  }
  return { arm, left }
}
