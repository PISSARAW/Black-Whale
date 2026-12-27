import { animateActor } from './motion-animateActor.ts'
import { bindSpine } from './spine'
import * as T from 'three'
import { reach, pos } from './returnCast'
import cues from './direction.txt?raw'
import { panels, roles, type Frame } from './panels'
import { rows, frames, additionsByRef } from './montageTour'

// Each entry gives lens movement, speaking roles in order and the acting beat in tenths.
// i/o dolly, a/b arc, l/r track, u/d crane, s settle, h hold, c impact.
const plan = new Map<string, string>()
for (const line of cues.trim().split(/\r?\n/)) {
  const [page, ...parts] = line.split(/\s+/)
  parts.forEach((value, i) => plan.set('P' + page + '.' + String(i + 1).padStart(2, '0'), value))
}
const extra: Record<string, string> = {
  'P03.01-A': 'b5',
  'P04.03-A': 's4',
  'P08.05-A': 'i5',
  'P09.02-A': 'h5',
  'P09.02-B': 'h5',
  'P10.04-A': 'aS5',
  'P10.04-B': 'h5',
  'P10.04-C': 'bS4',
  'P10.04-D': 'd6',
  'P16.07-A': 'l5',
  'P22.03-A': 'r3',
  'P24.05-A': 's4',
  'P26.04-A': 'd4',
  'P26.07-A': 'a6',
  'P27.05-A': 'i4',
  'P30.01-A': 'r5',
  'P30.04-A': 'bP4',
  'P37.06-A': 'i5',
  'P37.07-A': 's6',
  'P38.03-A': 'l4',
  'P48.01-A': 'h4',
  'P51.04-A': 'o5',
  'P53.04-A': 'i5',
  'P55.07-A': 'bP5',
  'P57.04-A': 's6',
  'P58.02-A': 'aM5',
  'P59.03-A': 'lP4',
  'P61.03-A': 'o6',
  'P63.03-A': 'h5',
  'P25.02-A': 's5',
  'P32.05-A': 'i4',
  'P35.03-A': 'd6',
  'P55.08-A': 'a5',
  'P56.03-A': 'o5',
}
for (const ref of additionsByRef.keys()) plan.set(ref, extra[ref])
if (
  plan.size !== rows.length ||
  rows.some(([key]) => !plan.get(key)?.match(/^[ioablrudshc][A-Z]*[1-9]$/))
)
  throw Error('Direction de plan manquante')
const durations = new Map(rows.map(([key], i) => [key, frames[i] / 24 || 3]))
const { sin, cos, PI, exp, max, min } = Math
const smooth = T.MathUtils.smoothstep
const pulse = (t: number, c: number, w: number) => exp(-(((t - c) / w) ** 2))
type Node = T.Object3D
type Axis = 'x' | 'y' | 'z'
type Update = (u: number, t: number) => void
const has = (word: string, list: string) => list.split(' ').includes(word)
const combat = ['P44.02', 'P45.01', 'P46.01', 'P47.02']
export function direct(
  ...[root, ref, shot, existing]: [
    root: T.Group,
    ref: string,
    shot: Frame,
    existing?: (u: number) => void,
  ]
) {
  const key = ref.slice(0, 6),
    cue = plan.get(ref)!,
    lens = cue[0],
    speech = cue.slice(1, -1),
    beat = +cue.slice(-1) / 10
  const duration = durations.get(ref)!,
    board = panels.get(ref) ?? panels.get(key)!
  const tight = 'elfh'.includes(board[0].slice(-1))
  const moves: Update[] = [],
    restore: (() => void)[] = []
  const eye = shot.eye.clone(),
    at = shot.at.clone(),
    back = eye.clone().sub(at)
  const right = new T.Vector3(0, 1, 0).cross(back).normalize()
  const height = 2 * back.length() * Math.tan((shot.fov * PI) / 360)
  const near = shot.near
  const cast: Node[] = []
  const props: Node[] = []
  const touched = new Set<Node>()
  function bind(node?: Node) {
    if (!node || touched.has(node)) return node
    touched.add(node)
    const p = node.position.clone(),
      q = node.rotation.clone(),
      s = node.scale.clone(),
      vis = node.visible
    restore.push(() => {
      node.position.copy(p)
      node.rotation.copy(q)
      node.scale.copy(s)
      node.visible = vis
    })
    return node
  }
  const joint = (o: Node, n: string) => bind(o.getObjectByName(n))
  function turn(o: Node | undefined, a: Axis, x: number) {
    if (o) o.rotation[a] += x
  }
  root.traverseVisible((o) => {
    if (o.userData.role) cast.push(o)
    if (
      [
        'Caillou',
        'Pièce',
        'Encre',
        'Nuage',
        'Collyre',
        'Itinéraire',
        'Gourde de Sheila',
        'Enveloppe · dossier médical',
        'Téléphone',
        'Bocal de pièces',
        'Roman de Sheila · D Hunter',
      ].includes(o.name)
    )
      props.push(o)
  })
  const ride =
    (has(key.slice(1, 3), '25 26 27 28 54 55') && !has(key, 'P27.05 P27.06 P55.08 P55.09')) ||
    has(key, 'P29.05 P61.02 P62.02')
  const race = has(key, 'P25.04 P26.01 P26.02 P28.04 P29.05 P61.02')
  const travel = has(key, 'P53.05 P53.06 P38.01')
  const stride = (t: number) => t * 2 * PI * (race ? 1.62 : 1.04)
  const bounce = (t: number) => (race ? 0.046 : 0.014) * sin(stride(t) * 2)
  const travelDist =
    key === 'P26.01' ? 5.2 : key === 'P61.02' ? 2.9 : race ? 1.45 : travel ? 1.1 : 0
  const carrier = cast.find((o) => o.userData.role === 'selle')
  const course = new T.Vector3(0, 0, 1).applyQuaternion(carrier?.quaternion ?? new T.Quaternion())
  const impact = combat.includes(ref)
  const locked =
    has(key, 'P23.05 P27.05 P35.05 P42.03 P48.01 P53.04 P56.02 P57.02 P57.07') || impact
  for (const [index, o] of cast.entries()) {
    const role = o.userData.role
    if (role === 'bat' || role === 'selle') {
      const body = joint(o, 'Bassin'),
        neck = joint(o, 'Cou'),
        cargo = joint(o, 'Paquetage')
      const moving = travel || (role === 'selle' && ride && !has(key, 'P25.01 P25.02 P25.03'))
      const axis = new T.Vector3(0, 0, 1).applyQuaternion(o.quaternion)
      bind(o)
      moves.push((u, t) => {
        turn(neck, 'x', moving ? 0.09 * sin(stride(t)) : 0.045 * sin(2 * t + index))
        turn(cargo, 'z', 0.035 * sin(stride(t) + 0.5))
        if (moving && body) {
          body.position.y += bounce(t)
          o.position.addScaledVector(axis, (u - 0.5) * travelDist)
        }
      })
      if (moving)
        for (const side of ['G', 'D']) {
          const leg = joint(o, 'Cuisse ' + side),
            hock = joint(o, 'Jarret ' + side),
            foot = joint(o, 'Pied ' + side),
            wing = joint(o, 'Aile ' + side)
          moves.push((u, t) => {
            const f = stride(t) + (side === 'G' ? 0 : PI),
              lift = max(0, sin(f))
            turn(leg, 'x', -0.43 * cos(f) + 0.26 * lift)
            turn(hock, 'x', -0.68 * lift)
            turn(foot, 'x', 0.43 * cos(f) + 0.42 * lift)
            turn(wing, 'z', 0.09 * sin(f))
          })
        }
      continue
    }
    const code: string =
      o.userData.acting?.code ?? Object.keys(roles).find((k) => roles[k] === role) ?? ''
    const { gesture: g = '', emotion: e = '' } = o.userData.acting ?? {}
    const head = bind(o.getObjectByName('manga-face')?.parent ?? undefined)
    if (!head) continue
    const { arm, left } = animateActor({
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
    })

    if (has(ref, 'P24.08 P24.09') && g === 'drops') {
      const flask = joint(root, 'Collyre')!
      const drop = new T.Mesh(
        new T.SphereGeometry(0.012, 12, 8),
        new T.MeshBasicMaterial({ color: 0xb6eeff }),
      )
      drop.userData.panel = true
      drop.name = 'Goutte'
      root.add(drop)
      const handSide = code === 'K' ? 'left' : 'right'
      const sign = code === 'K' ? -1 : 1
      joint(o, 'shoulder-' + handSide)
      joint(o, 'elbow-' + handSide)
      joint(o, 'hand-' + handSide)
      const eyelid = head.localToWorld(new T.Vector3(sign * 0.065, 0.01, 0.17))
      moves.push((u) => {
        const raise = smooth(u, 0, 0.32) - smooth(u, 0.7, 1)
        flask.position
          .copy(eyelid)
          .add(new T.Vector3(sign * 0.166 * (1 - raise), 0.139 + 0.084 * raise, 0.09 * (1 - raise)))
        flask.rotation.z = 0.51 * (1 - raise)
        reach(o, handSide, flask.localToWorld(new T.Vector3(sign * 0.068, 0.1, 0)), [
          sign,
          -1,
          0.25,
        ])
        drop.visible = u > 0.36 && u < 0.6
        drop.position
          .copy(flask.localToWorld(new T.Vector3(0, 0.247, 0)))
          .lerp(eyelid, smooth(u, 0.36, 0.6) ** 2)
        drop.scale.y = 1 + 0.8 * pulse(u, 0.47, 0.07)
      })
    }
    if (ref === 'P51.06' && code === 'K')
      moves.push((u) => turn(head, 'z', -0.15 * pulse(u, 0.54, 0.11)))
    if (ref === 'P23.05') {
      const jointArm = code === 'K' ? arm : left
      moves.push((u) => turn(jointArm, 'x', 0.6 * (1 - smooth(u, 0.05, 0.48))))
    }
    if (ref === 'P56.02' && (code === 'P' || code === 'K')) {
      const s = code === 'P' ? 'left' : 'right'
      const side = s === 'right' ? 1 : -1
      const origin = pos(joint(o, 'shoulder-' + s)!)
      moves.push((u) => {
        const lift = smooth(u, 0.05, 0.46)
        reach(
          o,
          s,
          origin.clone().add(new T.Vector3(side * 0.075, 0.025 + 0.47 * lift, 0.27 - 0.2 * lift)),
          [side, -0.2, 1],
        )
      })
    }
    if (key === 'P43.02') {
      head.traverse((n) => {
        if (n instanceof T.Mesh && ['Iris', 'eye-pupil', 'clash-iris-fibres'].includes(n.name)) {
          const mat = n.material as T.MeshBasicMaterial
          moves.push((u) =>
            mat.color.setHex(0x54352e).lerp(new T.Color(0xe51a30), smooth(u, 0.1, 0.56)),
          )
        }
      })
    }
  }
  let count = 0
  for (const prop of props) {
    bind(prop)
    const n = count++
    if (ref === 'P51.02' && prop.name === 'Téléphone') {
      const giver = cast.find((o) => o.userData.role === roles.L)!
      const taker = cast.find((o) => o.userData.role === roles.P)!
      moves.push((u) => {
        const pass = smooth(u, 0.1, 0.9)
        prop.position.x = 0.08 * (pass - 0.5)
        prop.rotation.z += 0.24 * pass
        const a = prop.localToWorld(new T.Vector3(-0.052, 0.052, 0.04))
        const b = prop.localToWorld(new T.Vector3(0.048, -0.062, 0.041))
        a.x -= 0.33 * smooth(u, 0.55, 0.95)
        b.x += 0.26 * (1 - smooth(u, 0.06, 0.43))
        reach(giver, 'right', a, [-1, -1, 0.2])
        reach(taker, 'right', b, [1, -1, 0.2])
      })
    } else if (prop.name === 'Pièce' && key === 'P35.03') {
      const origin = root
        .getObjectByName('Bocal de pièces')!
        .localToWorld(new T.Vector3(0, 0.29, 0))
      const delta = prop.position.clone().sub(origin)
      moves.push((u, t) => {
        const elapsed = t - ((duration - 0.74) * ((n * 17) % 43)) / 43
        prop.visible = elapsed >= 0
        const floor = 0.038
        const fall = Math.sqrt((2 * (origin.y - floor)) / 9.81)
        const b = max(0, elapsed - fall)
        prop.position.copy(origin).addScaledVector(delta, min(elapsed / fall, 1.4))
        prop.position.y =
          elapsed < fall
            ? origin.y - 4.905 * elapsed ** 2
            : floor + 0.098 * Math.abs(sin(19 * b)) * exp(-7 * b)
        prop.rotation.x = elapsed < fall ? n + elapsed * 15 : 0.1 * cos(28 * b) * exp(-6 * b)
        prop.rotation.z *= 1 - smooth(elapsed, fall, fall + 0.17)
      })
    } else if (prop.name === 'Collyre' && key === 'P23.08') {
      moves.push((u) => {
        prop.position.y += 0.32 * (1 - min(1, u / 0.7) ** 2) + 0.066 * pulse(u, 0.8, 0.059)
        prop.rotation.z += 1.38 * (1 - smooth(u, 0.02, 0.78))
      })
    } else if (prop.name === 'Caillou')
      moves.push((u) => {
        prop.position.x += 1.45 * max(0, 0.42 - u) + 0.62 * max(0, u - 0.42)
        prop.position.y += 0.25 * max(0, 0.42 - u) - 2.4 * max(0, u - 0.42) ** 2
        prop.rotation.z += u * 6
      })
    else if (prop.name === 'Encre')
      moves.push((u) =>
        prop.scale.multiplyScalar(smooth(u, (n % 17) * 0.038, (n % 17) * 0.038 + 0.14)),
      )
    else if (prop.name === 'Nuage') moves.push((u) => (prop.position.x += u * 0.09))
    else if (key === 'P35.03' && prop.name === 'Bocal de pièces') {
      const pile = joint(prop, 'Monnaie dans le bocal')!
      moves.push((u) => {
        const progress = smooth(u, 0, 0.53)
        pile.position.y = 0.12 * progress
        pile.scale.y = 1 - progress
        pile.visible = progress < 1
      })
    } else if (has(key, 'P34.07 P35.02') && prop.name === 'Bocal de pièces') {
      const owner = cast.find((o) => o.userData.role === roles.L)!
      const pivot = prop.localToWorld(new T.Vector3(0, 0.14, 0))
      moves.push((u) => {
        const take = key === 'P34.07'
        const t = smooth(u, 0.06, 0.86)
        prop.rotation.z = take ? 0 : -2.24 * t
        prop.position.copy(pivot).sub(new T.Vector3(0, 0.14, 0).applyQuaternion(prop.quaternion))
        const hand = prop.localToWorld(new T.Vector3(-0.08, 0.14, 0.098))
        if (take) hand.x -= 0.19 * (1 - t)
        reach(owner, 'right', hand, [0, -1, 0])
      })
    } else if (board[0] === 'X' && key !== 'P10.04')
      moves.push((u) => turn(prop, 'y', 0.25 * (u - 0.5)))
    if (prop.name === 'Itinéraire' && race)
      moves.push((u, t) => {
        prop.position.addScaledVector(course, (u - 0.5) * travelDist)
        prop.position.y += bounce(t)
      })
  }
  const stabilize = bindSpine(root)
  return (value: number, deferSpine = false) => {
    const u = T.MathUtils.clamp(value, 0, key === 'P62.03' ? 0.3 : 1)
    for (const reset of restore) reset()
    shot.eye.copy(eye)
    shot.at.copy(at)
    existing?.(u)
    for (const update of moves) update(u, u * duration)

    const slide = smooth(u, 0, 1) - 0.5
    const scale = tight ? 0.48 : 1
    const distance = height * scale * slide
    if (lens === 'i' || lens === 'o' || lens === 's') {
      const zoom =
        lens === 's'
          ? 0.065 * (smooth(u, beat - 0.26, beat + 0.12) - 0.5)
          : slide * (lens === 'i' ? 0.12 : -0.14)
      shot.eye.addScaledVector(back, -scale * zoom)
    }
    if (lens === 'r' || lens === 'l' || lens === 'a' || lens === 'b') {
      const arc = lens === 'a' || lens === 'b'
      const dx =
        (lens === 'r' || lens === 'a' ? 1 : -1) *
        distance *
        (arc ? 0.22 : 0.14) *
        min(1, shot.ratio)
      shot.eye.addScaledVector(right, dx)
      if (!arc) shot.at.addScaledVector(right, dx * 0.8)
    }
    if (lens === 'u' || lens === 'd') {
      const dy = distance * (lens === 'u' ? 0.14 : -0.14)
      shot.eye.y += dy
      shot.at.y += 0.74 * dy
    }
    if (lens === 'c') {
      const dt = (u - beat) * duration
      const kick = dt < 0 ? 0 : sin(49 * dt) * exp(-14 * dt)
      shot.eye.addScaledVector(back, -0.055 * scale * (smooth(u, beat - 0.24, beat) - 0.5))
      shot.at.y += height * kick * 0.037
    }
    if (has(key, 'P07.01 P11.03 P41.07')) {
      const lead = cast.find((o) => o.userData.role === (key === 'P41.07' ? 'pairo' : 'kurapika'))
      if (lead) {
        const offset = new T.Vector3(
          0,
          0,
          (u - 0.5) * (key === 'P41.07' ? 0.43 : 1.55),
        ).applyQuaternion(lead.quaternion)
        shot.eye.add(offset)
        shot.at.add(offset)
      }
    }
    if (race && carrier && key !== 'P26.01' && key !== 'P61.02') {
      const d = (u - 0.5) * travelDist * 0.88
      shot.eye.addScaledVector(course, d)
      shot.at.addScaledVector(course, d)
    }
    shot.near = max(0.012, near + shot.eye.distanceTo(shot.at) - back.length())
    if (deferSpine) return stabilize
    stabilize()
  }
}
