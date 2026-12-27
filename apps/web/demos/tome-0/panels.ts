import { holdPhone } from './handset'
import * as T from 'three'
import layout from './boards.txt?raw'
import { part, pos, reach, dressTraveller } from './returnCast'
import { form, type XYZ } from './forms'

type O = T.Object3D
export const roles: Record<string, string> = {
  N: 'candidate',
  K: 'kurapika',
  P: 'pairo',
  D: 'lukso-elder',
  S: 'sheila',
  F: 'pere',
  M: 'mere',
  A: 'examinateur',
  T: 'bretelles',
  J: 'fourrure',
  L: 'meneur',
  W: 'temoin',
  H: 'accompagnatrice',
  U: 'voisine-panier',
  V: 'voisine-chignon',
  Y: 'villageois-boucles',
  Z: 'villageois-gilet',
  B: 'candidat-clair',
  C: 'candidat-brun',
  Q: 'aide-lunettes',
  R: 'aide-chale',
  G: 'aide-tablier',
  I: 'aide-moustache',
}
const pi = Math.PI,
  rad = pi / 180
export const panels = new Map<string, string[]>()
for (const line of layout.trim().split(/\r?\n/)) {
  const page = line.slice(0, 2)
  line
    .slice(3)
    .split('|')
    .forEach((data, i) =>
      panels.set('P' + page + '.' + String(i + 1).padStart(2, '0'), data.trim().split(/\s+/)),
    )
}
export type Frame = {
  eye: T.Vector3
  at: T.Vector3
  fov: number
  ratio: number
  near: number
  roll: number
}
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const head = (o: O) => part(o, 'manga-face').parent!
const matches = (list: string, value: string) => list.split(' ').includes(value)
function pigment(
  p: O,
  g: T.BufferGeometry,
  c: number,
  name: string,
  x: number,
  y: number,
  z: number,
) {
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }))
  m.name = name
  m.position.set(x, y, z)
  m.userData.panel = true
  p.add(m)
  return m
}
function stroke(p: O, a: XYZ, b: XYZ, c: XYZ, r = 0.003, color = 0x39212a) {
  const curve = new T.QuadraticBezierCurve3(v(...a), v(...b), v(...c))
  return pigment(p, new T.TubeGeometry(curve, 18, r, 6), color, 'Trait', 0, 0, 0)
}
function face(o: O, emotion: string, gesture: string, red: boolean, gaze: number) {
  const h = head(o)
  if (!h) return
  const joy = matches('delighted grin laugh smile sly smug smirk excited sneer hopeful', emotion)
  const anger = matches(
    'furious angry rage stern scold hostile shout yell threaten anger determined irritated grimace scowl tense insist',
    emotion,
  )
  const afraid = matches(
    'surprise surprised fear panic alarm stunned startled shock curious alert',
    emotion,
  )
  const sad = matches(
    'worried pensive thoughtful thinking concerned nervous soft downcast uneasy pain touched plea weak resigned skeptical',
    emotion,
  )
  const eyesShut = matches('sleep shut wince laugh pain', emotion) || gesture === 'shut'
  const open = matches(
    'excited delighted laugh scold call alarm plea shout cry rage yell panic talk whisper fear grin angry insist threaten pain furious',
    emotion,
  )
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'left' : 'right',
      eye = part(h, 'face-eye-' + side),
      brow = part(h, 'face-brow-' + side)
    if (!eye) continue
    if (eyesShut) {
      eye.visible = false
      const [x, y, z] = eye.position.toArray()
      stroke(
        h,
        [x - 0.043, y, z + 0.004],
        [x, y + (joy ? 0.026 : -0.023), z + 0.026],
        [x + 0.043, y, z + 0.004],
        0.0042,
      )
    } else {
      eye.scale.y *= afraid ? 1.24 : anger ? 0.85 : sad ? 0.89 : joy ? 1.03 : 1
      const pupil = part(eye, 'eye-pupil')
      if (pupil) {
        pupil.scale.multiplyScalar(afraid ? 0.67 : anger ? 0.85 : 1)
        pupil.position.x += gaze * 0.011
        pupil.position.y += sad ? -0.006 : afraid ? 0.002 : 0
      }
    }
    if (brow) {
      brow.rotation.z = s * (anger ? 0.43 : afraid ? -0.17 : sad ? -0.28 : joy ? 0.035 : 0.14)
      brow.position.y += afraid ? 0.023 : anger ? -0.012 : sad ? 0.009 : 0
    }
  }
  if (red)
    h.traverse((m) => {
      if (m instanceof T.Mesh && ['Iris', 'eye-pupil', 'clash-iris-fibres'].includes(m.name))
        m.material = new T.MeshBasicMaterial({ color: 0xe51a30 })
    })
  const old = part(h, 'face-mouth')
  if (o.userData.role === 'lukso-elder') {
    for (const n of h.children)
      if (n.name === 'Arcade') {
        n.rotation.z = Math.sign(n.position.x) * (anger ? 0.31 : sad ? -0.15 : 0.12)
        n.position.y += afraid ? 0.027 : anger ? -0.006 : 0.004
      }
    if (open)
      pigment(
        h,
        new T.SphereGeometry(1, 18, 12).scale(0.062, 0.022, 0.014),
        0x4a2421,
        'Voix',
        0,
        -0.139,
        0.277,
      )
    return
  }
  if (o.userData.role === 'temoin') {
    const mouth = part(h, 'Bouche')
    if (mouth && open) mouth.scale.y *= emotion === 'rage' ? 1.36 : 1.55
    return
  }
  if (!old) return
  old.visible = false
  const m = new T.Group()
  m.name = 'Expression · ' + emotion
  m.userData.panel = true
  m.position.copy(old.position)
  m.position.z += 0.008
  h.add(m)
  const width = emotion === 'rage' ? 0.078 : joy ? 0.063 : open ? 0.056 : afraid ? 0.019 : 0.043
  const height =
    emotion === 'rage'
      ? 0.077
      : matches('yell laugh shout delighted', emotion)
        ? 0.052
        : open
          ? 0.026
          : afraid
            ? 0.014
            : 0
  if (height) {
    const shape = new T.Shape()
    const r = width,
      t = height
    shape.moveTo(-r, 0.01)
    shape.quadraticCurveTo(0, joy ? 0.002 : t * 1.48, r, 0.01)
    shape.bezierCurveTo(r * 0.78, -t * 1.52, -r * 0.78, -t * 1.52, -r, 0.01)
    pigment(m, new T.ShapeGeometry(shape, 16), 0x4c1c25, 'Bouche ouverte', 0, 0, 0)
    const lip = new T.Shape()
    lip.moveTo(-r * 0.76, 0.008)
    lip.quadraticCurveTo(0, joy ? 0.004 : t * 1.04, r * 0.76, 0.008)
    lip.lineTo(r * 0.67, 0)
    lip.quadraticCurveTo(0, joy ? -0.007 : t * 0.49, -r * 0.67, 0)
    if (open) pigment(m, new T.ShapeGeometry(lip), 0xffedcf, 'Dents', 0, 0, 0.001)
    if (t > 0.03)
      pigment(
        m,
        new T.CircleGeometry(1, 24).scale(r * 0.49, t * 0.21, 1),
        0xbc5854,
        'Langue',
        0,
        -t * 0.77,
        0.002,
      )
  } else {
    const curve = joy ? (emotion === 'smile' ? -0.022 : -0.036) : sad || anger ? 0.023 : -0.003
    if (matches('sneer smug smirk sly', emotion)) m.rotation.z = 0.21
    if (matches('grimace tense', emotion))
      pigment(
        m,
        new T.CircleGeometry(1, 20).scale(0.044, 0.009, 1),
        0xfff0d7,
        'Dents serrées',
        0,
        0.003,
        0,
      )
    stroke(m, [-width, 0, -0.004], [0, curve, 0.006], [width, 0, -0.004], 0.0033)
  }
  if (gesture === 'sweat' || emotion === 'panic' || emotion === 'uneasy')
    pigment(
      h,
      new T.SphereGeometry(0.009, 12, 10).scale(0.82, 1.9, 1),
      0xafd6de,
      'Sueur',
      0.122,
      -0.04,
      0.149,
    )
}
function pose(o: O, g: string) {
  const h = head(o),
    t = part(o, 'torso')
  const arm = (side: string, x: number, z: number, e: number) => {
    const a = part(o, 'shoulder-' + side),
      b = part(o, 'elbow-' + side)
    if (a && b) {
      a.rotation.set(x, 0, z)
      b.rotation.set(e, 0, 0)
    }
  }
  const both = (x: number, z: number, e: number) => {
    arm('left', x, -z, e)
    arm('right', x, z, e)
  }
  const right = (x: number, z: number, e: number) => arm('right', x, z, e)
  const tilt = (a: number) => {
    if (t) t.rotation.x += a * 0.6
    h.rotation.x += a
    h.position.z += Math.sin(a) * 0.13
    h.position.y -= 0.23 * (1 - Math.cos(a))
  }
  if (g === 'bow' || g === 'fold' || g === 'rest') {
    tilt(g === 'fold' ? 0.91 : g === 'bow' ? 0.58 : 0.31)
    both(-0.04, 0.14, -0.12)
  }
  if (g === 'lean' || g === 'write' || g === 'desk' || g === 'map') {
    tilt(0.26)
    both(-0.86, 0.24, -0.58)
  }
  if (g === 'ears') {
    for (const s of [-1, 1])
      reach(o, s < 0 ? 'left' : 'right', h.localToWorld(v(0.18 * s, 0.018, 0)), [s, -1, 0])
    tilt(0.09)
  }
  if (matches('chin brow glasses beard self eyes drink', g) && part(o, 'hand-right')) {
    const target = h.localToWorld(
      v(
        g === 'self' ? 0 : 0.091,
        g === 'self'
          ? -0.39
          : g === 'brow'
            ? 0.124
            : g === 'eyes' || g === 'glasses'
              ? 0.006
              : -0.13,
        0.212,
      ),
    )
    reach(o, 'right', target, [1, -1, 0.3])
  }
  if (g === 'point' || g === 'two' || g === 'three' || g === 'warn' || g === 'promise') {
    right(-0.42, 0.27, -2.16)
  }
  if (g === 'wave' || g === 'call') arm('left', -0.24, -2.55, -0.34)
  if (g === 'spread' || g === 'burst') both(-0.19, 1.32, -0.23)
  if (g === 'celebrate' || g === 'jump') {
    both(-0.23, 2.4, -0.48)
    part(o, 'hip-left').rotation.x = -0.44
    part(o, 'knee-left').rotation.x = 0.64
  }
  if (g === 'recoil' || g === 'hit') {
    h.rotation.z += 0.39
    tilt(-0.41)
    both(-0.22, 1.04, -0.31)
  }
  if (g === 'fists' || g === 'breathe' || g === 'thanks') both(-0.31, 0.2, -1.77)
  if (g === 'indicate' || g === 'aside') right(-0.25, 1.53, -0.05)
  if (g === 'reins' || g === 'present' || g === 'pour') both(-1.06, 0.22, -0.58)
  if (g === 'offer' || g === 'protest' || g === 'threaten' || g === 'reach' || g === 'stop')
    right(-1.48, 0.26, -0.13)
  if (g === 'turn') h.rotation.y += 0.59
  if (g === 'nod' || g === 'search') tilt(0.36)
  if (g === 'sweat') h.rotation.z = 0.074
  if (g === 'run' || g === 'step' || g === 'trip') {
    part(o, 'hip-right').rotation.x = -1.05
    part(o, 'knee-right').rotation.x = 0.96
    part(o, 'hip-left').rotation.x = 0.54
    arm('left', -1.08, -0.28, -0.85)
    right(0.84, 0.33, -0.77)
    tilt(0.27)
  }
  if (g === 'kick') {
    part(o, 'hip-right').rotation.x = -1.38
    part(o, 'knee-right').rotation.x = 0.08
    tilt(-0.22)
  }
  if (g === 'pivot' || g === 'strike' || g === 'spin') {
    right(-1.59, 0.05, 0)
    arm('left', 0.8, -1.18, -0.43)
    t.rotation.y = -0.53
    part(o, 'hip-left').rotation.x = -0.48
    tilt(0.15)
  }
  if (g === 'ear') arm('left', -0.28, -1.01, -2.38)
  if (g === 'sit') {
    for (const side of ['left', 'right']) {
      part(o, 'hip-' + side).rotation.x = -1.42
      part(o, 'knee-' + side).rotation.x = 0.24
    }
    o.position.y += 0.21 - pos(part(o, 'hip-right')).y
  }
  if (g === 'restrain' || g === 'clasp') {
    both(-1.22, 0.19, -0.45)
    tilt(0.19)
  }
  if (g === 'vial') {
    arm('left', -0.63, -0.52, -1.89)
  }
  if (g === 'breathe') {
    both(-0.64, 0.15, -2.14)
    tilt(0.17)
  }
  if (g === 'taunt') {
    right(-0.18, 0.78, -1.55)
    tilt(-0.12)
    h.rotation.z += 0.13
  }
  if (g === 'plea') {
    both(-0.53, 0.1, -1.69)
    tilt(0.18)
  }
  if (g === 'step') {
    part(o, 'hip-right').rotation.x = -0.42
    part(o, 'hip-left').rotation.x = 0.29
  }
  if (g === 'rise') tilt(0.29)
}
function actors(root: O) {
  const byRole = new Map<string, O>()
  root.traverse((n) => {
    if (n.userData.role && !byRole.has(n.userData.role)) byRole.set(n.userData.role, n)
  })
  return (code: string) => byRole.get(roles[code])
}
function direction(theta: number, phi: number) {
  return v(Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi))
}
function frame(
  at: T.Vector3,
  dir: T.Vector3,
  span: number,
  ratio: number,
  fov = 30,
  near = 0.018,
  roll = 0,
): Frame {
  const d = span / (2 * Math.tan((fov * rad) / 2))
  return { eye: at.clone().addScaledVector(dir, d), at, fov, ratio, near, roll }
}
function isolate(root: O, selected: O[], black: boolean) {
  const keep = new Set<O>()
  for (const item of selected) for (let q: O | null = item; q; q = q.parent) keep.add(q)
  root.traverse((m) => {
    if (!keep.has(m) && m.userData.role) m.visible = false
  })
  if (black) for (const obj of root.children) if (!keep.has(obj)) obj.visible = false
}
function facePoint(o: O) {
  return head(o).localToWorld(v(0, -0.006, 0.08))
}
function focus(o: O, what: string) {
  if (what === 'e') return head(o).localToWorld(v(0, 0.01, 0.147))
  if (what === 'l') return pos(part(o, 'face-mouth') || head(o))
  if (what === 'j') return pos(part(o, 'foot-right') || o)
  if (what === 'h') return pos(part(o, 'hand-right') || part(o, 'elbow-right') || o)
  return facePoint(o)
}
// Per-panel lens magnification, screen anchor (%), head roll and eye direction.
import corrections from './ajustements.txt?raw'
const marks = new Map<string, number[]>()
for (const line of corrections.trim().split('\n')) {
  const [page, ...entries] = line.trim().split(/\s+/)
  entries.forEach((s, i) =>
    marks.set('P' + page + '.' + String(i + 1).padStart(2, '0'), s.split(',').map(Number)),
  )
}
if (marks.size !== panels.size || [...panels.keys()].some((k) => !marks.has(k)))
  throw Error('Repères de cadrage incomplets')

export function stage(
  root: T.Group,
  ref: string,
  base: XYZ,
  look: XYZ,
  fov: number,
  scene: T.Scene,
): Frame {
  const shot = compose(root, ref, base, look, fov, scene)
  if (panels.get(ref)![0].endsWith('h')) return shot
  const [zoom, x = 50, y = 50] = marks.get(ref)!
  const back = shot.eye.clone().sub(shot.at)
  const height = (2 * back.length() * Math.tan((shot.fov * rad) / 2) * 100) / zoom
  const right = v(0, 1, 0).cross(back).normalize()
  const up = back.clone().cross(right).normalize()
  const shift = right
    .multiplyScalar((0.5 - x / 100) * height * shot.ratio)
    .addScaledVector(up, (y / 100 - 0.5) * height)
  shot.at.add(shift)
  shot.eye.add(shift)
  shot.fov = (2 * Math.atan(height / (2 * back.length()))) / rad
  // Speed lines sit behind the actors, at a constant projected radius for each lens.
  if (
    [
      'P01.01',
      'P02.04',
      'P07.01',
      'P12.03',
      'P14.01',
      'P15.01',
      'P17.04',
      'P20.04',
      'P22.07',
      'P23.04',
      'P24.05',
      'P33.01',
      'P43.02',
      'P46.03',
      'P56.03',
      'P57.01',
      'P62.01',
      'P62.02',
    ].includes(ref)
  ) {
    const focus = actors(root)(panels.get(ref)![0][0])!
    isolate(root, [focus], true)
    scene.fog = null
    if (ref === 'P15.01') {
      const desk = new T.Group()
      desk.name = 'Révisions · cahier et manuels'
      root.add(desk)
      desk.position.copy(facePoint(focus))
      desk.position.y -= 0.53
      desk.rotation.y = Math.atan2(back.x, back.z)
      form(desk, 'box', 0x835434, 0, -0.045, 0.35, 1.96, 0.07, 0.63)
      form(desk, 'box', 0xffeed3, 0, 0.005, 0.35, 0.61, 0.018, 0.38)
      for (const side of [-1, 1])
        for (let i = 0; i < (side < 0 ? 5 : 3); i++) {
          const x = side * (0.565 + 0.018 * Math.sin(i * 12)),
            y = 0.036 + i * 0.072
          form(desk, 'box', i % 2 ? 0x804332 : 0x28524e, x, y, 0.24, 0.306, 0.068, 0.258)
          form(desk, 'box', 0xe8cda3, x, y, 0.247, 0.292, 0.05, 0.255)
        }
      const pen = form(desk, 'rod', 0x8e4d24, -0.125, 0.133, 0.34, 0.011, 0.274, 0.011)
      pen.rotation.z = 0.38
      reach(focus, 'left', desk.localToWorld(v(-0.117, 0.102, 0.34)), [-1, -1, 0])
      reach(focus, 'right', desk.localToWorld(v(0.191, 0.048, 0.29)), [1, -1, 0])
      shot.near = 0.04
    }
    const light = ref !== 'P15.01' && ref !== 'P43.02'
    scene.background = new T.Color(light ? 0xfff8e9 : 0x161b22)
    const tri: number[] = []
    const length = back.length()
    const planeScale = (height * (length + 1)) / length
    for (let i = 0; i < 320; i++) {
      const angle = (i * 2 * pi) / 320 + 0.006 * Math.cos(i * 107.39)
      const radius = 0.56 - 0.19 * Math.sin(16.32 * i) ** 2
      const w = 0.001 + 0.006 * Math.cos(i * 131.24) ** 6
      for (const [t, r] of [
        [angle, radius],
        [angle - w, 0.79],
        [angle + w, 0.79],
      ])
        tri.push(Math.cos(t) * r * shot.ratio, Math.sin(t) * r, 0)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(tri, 3))
    const rays = pigment(root, geo, light ? 0x51453e : 0xf2e5c4, 'Traits de vitesse', 0, 0, 0)
    rays.position.copy(shot.at).addScaledVector(back, -1 / length)
    rays.scale.setScalar(planeScale)
    rays.lookAt(shot.eye)
  }
  root.userData.composition = marks.get(ref)
  return shot
}

function compose(
  root: T.Group,
  ref: string,
  base: XYZ,
  look: XYZ,
  fov: number,
  scene: T.Scene,
): Frame {
  const [who, angle, pitch, aspect, ...actions] = panels.get(ref)!
  const ratio = Number(aspect),
    a = Number(angle) * rad,
    b = Number(pitch) * rad
  const get = actors(root),
    kind = who.slice(-1),
    codes = who.slice(0, -1).split('')
  if (matches('P30.01-A P30.02 P30.03 P30.04-A P30.04 P31.01 P31.05 P31.07 P38.07 P53.06', ref)) {
    for (const [i, c] of ['K', 'P'].entries()) {
      const o = get(c)
      if (!o || part(o, i ? 'Pochette de Pairo' : 'Besace de voyage')) continue
      const t = part(o, 'torso'),
        first = t.children.length
      dressTraveller(o, i)
      for (const m of t.children.slice(first)) m.userData.panel = true
    }
  }
  const selected = codes.map((c) => get(c)!).filter(Boolean)
  for (const o of selected) {
    if (
      o.parent?.name === 'Appui au sol' &&
      !['P06.03', 'P06.04', 'P08.05', 'P32.05'].includes(ref)
    ) {
      const p = pos(o)
      root.add(o)
      o.position.set(p.x, 0.02, p.z)
      o.rotation.set(0, 0, 0)
    }
  }
  const plain = actions.filter((t) => !t.includes(':') && t !== 'black')
  const black = actions.includes('black') || actions.includes('ink')
  const acting: Record<string, string[]> = {}
  for (const c of codes) acting[c] = ['neutral', '']
  if (codes[0]) acting[codes[0]] = plain
  for (const x of actions.filter((k) => k.includes(':'))) {
    const [key, ...state] = x.split(':')
    acting[key] = state
  }
  root.traverse((m) => {
    if (m.name === 'hand-right' || m.name === 'hand-left') m.visible = true
  })
  if (['P42.01', 'P44.01', 'P45.01', 'P46.01', 'P47.02'].includes(ref)) {
    for (const code of ['K', 'P', 'L', 'T', 'J']) {
      const actor = get(code)
      if (!actor) continue
      for (const side of ['left', 'right']) {
        const foot = part(actor, 'foot-' + side)
        if (!foot) continue
        for (const child of foot.children) child.visible = false
        form(foot, 'oval', 0x2d232a, 0, 0, 0.03, 0.081, 0.072, 0.15)
      }
    }
  }
  if (ref === 'P31.05' || ref === 'P37.08') {
    scene.fog = null
    if (ref === 'P37.08') {
      form(root, 'rod', 0x75502e, -1.47, 14.23, 0.53, 0.066, 2.77, 0.066)
      const badge = new T.Group()
      root.add(badge)
      badge.position.set(-1.47, 15.46, 0.56)
      const hoop = pigment(
        badge,
        new T.TorusGeometry(0.56, 0.064, 8, 48),
        0x6a4830,
        'Enseigne',
        0,
        0,
        0,
      )
      hoop.rotation.y = 0.12
      stroke(badge, [-0.3, 0.12, 0.02], [0.2, -0.55, 0.02], [0.28, 0.32, 0.02], 0.063, 0x6a4830)
      form(badge, 'oval', 0x6a4830, -0.17, 0.19, 0.02, 0.1, 0.1, 0.064)
      return frame(v(-1.47, 13.72, 0.54), direction(0.29, -0.44), 6.23, ratio, 33)
    }
    const k = get('K')!,
      p = get('P')!
    k.position.set(-9.33, 0.18, 1.43)
    p.position.set(-8.27, 0.18, 1.84)
    k.rotation.y = 2.86
    p.rotation.y = -2.83
    pose(k, 'step')
    pose(p, 'step')
    return frame(v(-8.93, 2.19, 0.08), direction(0.27, 0.066), 6.46, ratio, 35)
  }
  const scarlet = ref >= 'P43.02' && ref < 'P55.05'
  if (scarlet && get('K') && !acting.K) acting.K = ['angry', '']
  for (const [code, [emotion = 'neutral', gesture = '']] of Object.entries(acting)) {
    const o = get(code)
    if (!o) continue
    for (const side of ['left', 'right']) {
      const hand = part(o, 'hand-' + side)
      if (!hand) continue
      // SkeletonUtils clones the bones, so pose the cloned joints directly.
      const count =
        side === 'right'
          ? ({ point: 1, warn: 1, promise: 1, two: 2, three: 3 } as Record<string, number>)[
              gesture
            ] || 0
          : 0
      const grip = /^(drink|write|map|reading|phone|glasses|basket|drops)$/.test(gesture)
      for (let j = 0; j < 5; j++) {
        const thumb = j === 4
        // On the right hand, digit 3 is adjacent to the thumb (+X).
        const extended = !thumb && j >= 4 - count
        const curled =
          (ref === 'P56.02' &&
            ((code === 'K' && side === 'right') || (code === 'P' && side === 'left'))) ||
          gesture === 'fists' ||
          (count > 0 && !extended)
        const angles = curled
          ? thumb
            ? [-0.48, -0.58, -0.42]
            : [-1.36, -1.26, -0.92]
          : grip
            ? thumb
              ? [-0.46, -0.32, -0.22]
              : [-0.34, -0.48, -0.32]
            : thumb
              ? [-0.12, -0.1, -0.06]
              : count || gesture === 'wave'
                ? [0, 0, 0]
                : [-0.08, -0.12, -0.08]
        const base = 'hand-' + side + '-' + (thumb ? 'thumb' : 'finger-' + j) + '-'
        for (const [i, name] of ['proximal', 'middle', 'distal'].entries()) {
          const bone = hand.getObjectByName(base + name)
          if (!bone) continue
          bone.rotation.x = angles[i]
          if (!thumb && !i && (extended || gesture === 'wave')) {
            bone.rotation.z += count === 1 ? -0.09 : (j - (count ? 3.5 - count / 2 : 1.5)) * 0.19
          }
        }
      }
      if (gesture === 'offer' && side === 'right') hand.rotation.x = -1.05
    }
    o.userData.acting = { emotion, gesture, code }
    pose(o, gesture)
    const [, , , roll = 0, gaze] = marks.get(ref)!
    const index = codes.indexOf(code)
    const inward =
      selected.length > 1 && Math.abs(a) < 2.57 ? Math.sign((selected.length - 1) / 2 - index) : 0
    head(o).rotation.z += rad * roll * (index > 0 ? -0.44 : 1)
    if (inward) head(o).rotation.y += inward * 0.09
    face(
      o,
      emotion,
      gesture,
      scarlet && code === 'K',
      gaze !== undefined ? gaze / 8 : inward ? inward * 0.71 : -Math.sin(a) * 0.78,
    )
  }
  if (black) {
    scene.background = new T.Color(0x09090d)
    scene.fog = null
  }
  if (ref === 'P28.01' || ref === 'P32.02' || ref === 'P58.05' || ref === 'P22.07') {
    const o = get('K')!
    root.attach(o)
    o.rotation.set(0, 0, 0)
    head(o).rotation.set(0, 0, 0)
  }
  if (part(root, 'Cabinet du doyen')) {
    // The original half set was open behind the children. Complete its reverse angle.
    const wall = new T.Group()
    wall.name = 'Contrechamp · panneaux et porte'
    root.add(wall)
    for (let i = -5; i <= 5; i++) {
      const theta = (i * pi) / 12,
        x = Math.sin(theta) * 5,
        z = Math.cos(theta) * 5
      const panel = new T.Group()
      wall.add(panel)
      panel.position.set(x, 0, z)
      panel.rotation.y = theta
      form(panel, 'box', i === 0 ? 0xffe6a3 : 0xbc9768, 0, 2.7, 0, 1.35, 5.4, 0.15)
      for (const s of [-1, 1]) form(panel, 'box', 0x604027, s * 0.64, 2.69, -0.12, 0.098, 5.4, 0.12)
      for (const y of [0.27, 1.03, 3.54, 4.2])
        form(panel, 'box', 0x765033, 0, y, -0.13, 1.32, 0.081, 0.12)
      if (i)
        for (const y of [1.73, 2.85]) {
          const pts = Array.from({ length: 45 }, (_, j) =>
            v(
              0.48 * (1 - j / 50) * Math.sin(j * 0.24),
              y + 0.48 * (1 - j / 50) * Math.cos(j * 0.24),
              -0.11,
            ),
          )
          pigment(
            panel,
            new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.032, 5),
            0x775134,
            'Volute',
            0,
            0,
            0,
          )
        }
    }
  }
  if (ref === 'P08.08' || ref === 'P09.05' || ref === 'P09.01')
    part(root, 'Roman de Sheila · D Hunter').visible = false
  if (ref === 'P09.05') {
    const s = get('S')!
    reach(s, 'right', head(s).localToWorld(v(0.082, -0.171, 0.235)), [1, -1, 0.3])
    part(s, 'shoulder-left').rotation.set(-0.55, 0, -0.43)
    part(s, 'elbow-left').rotation.set(-0.41, 0, 0)
  }
  if (
    ref === 'P19.06' ||
    ref === 'P19.04' ||
    ref === 'P19.03' ||
    ref === 'P17.03' ||
    ref === 'P17.04' ||
    ref === 'P18.05'
  ) {
    const bottle = part(root, 'Collyre')
    if (bottle) bottle.visible = false
  }
  if (ref === 'P55.09' || ref === 'P24.02') {
    const p = get('P')!
    part(p, 'torso').rotation.x = 0.06
    head(p).rotation.x = -0.06
  }
  if (ref === 'P10.02') {
    const s = get('S')!,
      flask = part(root, 'Gourde de Sheila')
    const mouth = head(s).localToWorld(v(0.03, -0.103, 0.198))
    flask.scale.setScalar(0.73)
    const axis = v(-0.62, -0.48, 0.76)
      .normalize()
      .applyQuaternion(head(s).getWorldQuaternion(new T.Quaternion()))
    flask.quaternion.setFromUnitVectors(v(0, -1, 0), axis)
    flask.position.copy(mouth).sub(v(0, 0.39 * 0.73, 0).applyQuaternion(flask.quaternion))
    reach(s, 'right', flask.localToWorld(v(0.074, 0.21, 0.03)), [1, -1, 0.3])
  }
  if (['P26.06', 'P28.03', 'P54.03', 'P55.11'].includes(ref)) {
    const index = Number(ref.slice(1, 3))
    scene.background = new T.Color(0x0d152a)
    scene.fog = null
    const points: number[] = []
    for (let i = 1; i <= 360; i++) {
      const x = Math.sin(73.77 * i + index) * 1.12,
        y = Math.cos(i * 37.02) * 0.66,
        r = 0.0012 + 0.0029 * Math.sin(i) ** 8
      points.push(
        x - r,
        y,
        0,
        x + r,
        y,
        0,
        x,
        y + r * 2,
        0,
        x - r,
        y,
        0,
        x,
        y - r * 2,
        0,
        x + r,
        y,
        0,
      )
    }
    const sky = new T.BufferGeometry()
    sky.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    pigment(root, sky, 0xf5ebca, 'Voûte étoilée', 0, 82, 0)
    return frame(v(0, 82, 0), v(0, 0, 1), 1, ratio, 32)
  }
  if (ref === 'P39.02') {
    const lineup = [get('T')!, get('L')!, get('J')!]
    for (const [j, o] of lineup.entries()) {
      o.rotation.set(0, (1 - j) * 0.26, 0)
      o.position.add(v((j - 1) * 0.84, j === 1 ? 1.84 : 1.55, 0).sub(facePoint(o)))
    }
    return frame(v(0, 1.55, 0), v(0, 0, 1), 1.25, ratio)
  }
  if (ref === 'P42.03') {
    const k = get('K')!,
      p = get('P')!
    const ground = pos(p)
    root.add(p)
    p.rotation.set(0.47, 0.1, -0.15)
    p.position.set(-0.42, -0.57, ground.z)
    k.position.set(0.5, k.position.y, ground.z - 0.14)
    k.rotation.set(0, -0.55, 0)
    head(k).rotation.x = 0.32
    reach(k, 'left', pos(part(p, 'shoulder-right')), [0, -1, 0.2])
    for (const side of ['left', 'right'])
      reach(p, side, v(side === 'left' ? -0.7 : -0.17, 0.064, ground.z + 0.58), [0, 0, -1])
    return frame(v(0, 0.59, ground.z + 0.32), direction(0, 0.17), 1.64, ratio, 37, 1.52)
  }
  const handset = part(root, 'Téléphone')
  if (handset && ref < 'P40.05') handset.visible = false
  if (handset && ref >= 'P40.05' && ref <= 'P41.08') {
    const p = get('P')!
    holdPhone(p, handset)
  }
  if (handset && ref === 'P50.04') holdPhone(get('L')!, handset, 1, 0)
  if (handset && ref === 'P51.03') handset.visible = false
  if (handset && ref === 'P51.02') {
    const leader = get('L')!,
      child = get('P')!
    root.attach(handset)
    isolate(root, [leader, child, handset], true)
    scene.background = new T.Color(0x243333)
    handset.position.set(0, 1, 0)
    handset.rotation.set(0.08, 0.14, -0.12)
    handset.scale.setScalar(1)
    for (const [actor, side] of [
      [leader, -1],
      [child, 1],
    ] as const) {
      actor.rotation.set(0, -side * 1.35, 0)
      actor.position.add(
        v(side * (side < 0 ? 0.55 : 0.41), 1 + side * 0.08, -0.075).sub(
          pos(part(actor, 'shoulder-right')),
        ),
      )
    }
    return frame(v(0, 1, 0), direction(0.04, 0.08), 0.86, ratio, 32)
  }
  if (ref === 'P52.02' || ref === 'P53.01') {
    const w = get('W')!,
      h = get('H')!
    h.position.set(0.42, h.position.y, -0.32)
    reach(h, 'left', pos(part(w, 'shoulder-right')), [1, -1, 0])
    return frame(
      v(0.15, 1.12, 0.01),
      direction(ref === 'P52.02' ? 0.06 : -0.69, 0.06),
      2.26,
      ratio,
      32,
    )
  }
  if (ref === 'P61.02' || ref === 'P58.01') {
    const rider = get('K')!
    head(rider).rotation.y = -0.54
    rider.position.x -= 0.19
    if (ref === 'P61.02') part(rider, 'shoulder-left').rotation.z = -2.72
    return frame(
      v(0.02, 1.77, 0.27),
      direction(-0.46, 0.125),
      ref === 'P61.02' ? 4.23 : 5.7,
      ratio,
      34,
    )
  }
  if (ref === 'P57.07') return frame(v(0, 1.12, 0.1), direction(-1.21, 0.04), 3.12, ratio)
  if (ref === 'P20.01' || ref === 'P21.01') {
    const d = get('D')!,
      flask = part(root, 'Collyre')
    const point = head(d).localToWorld(v(-0.29, -0.23, 0.21))
    flask.position.copy(point).y -= 0.087
    reach(d, 'left', point.clone().add(v(-0.038, 0, 0)), [-1, -1, 0])
    flask.position.copy(pos(part(d, 'hand-left'))).add(v(0.037, -0.085, 0.019))
    selected.push(flask)
    isolate(root, selected, true)
    return frame(facePoint(d).add(v(-0.18, -0.12, 0.03)), direction(a, b), 0.94, ratio)
  }
  if (ref === 'P24.08' || ref === 'P24.09') {
    const o = selected[0]
    if (ref === 'P24.09') {
      part(o, 'shoulder-right').rotation.set(-0.08, 0, 0.15)
      part(o, 'elbow-right').rotation.set(-0.25, 0, 0)
    }
    const drops = root.children.filter((c) => c.name === 'Collyre')
    const pt = head(o).localToWorld(v(ref === 'P24.09' ? -0.065 : 0.065, 0.1, 0.26))
    drops.forEach((f, i) => {
      f.visible = i === 0
      if (i === 0) {
        f.scale.setScalar(0.66)
        f.position.copy(pt).y += 0.24
        f.rotation.set(pi, 0, 0)
        reach(o, ref === 'P24.09' ? 'left' : 'right', pos(f).add(v(0, -0.09, 0)), [
          ref === 'P24.09' ? -1 : 1,
          -1,
          0,
        ])
      }
    })
  }
  if (ref === 'P24.08' || ref === 'P24.09') {
    const h = head(selected[0])
    return frame(
      h.localToWorld(v(0, 0.082, 0.14)),
      v(ref === 'P24.08' ? -0.44 : 0.44, 0.16, 1)
        .normalize()
        .applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),
      0.83,
      ratio,
      32,
    )
  }
  if (ref === 'P30.02') pose(get('K')!, 'spread')
  if (ref === 'P37.05') {
    const k = get('K')!,
      p = get('P')!
    for (const [i, o] of [k, p].entries()) {
      root.attach(o)
      o.rotation.set(0, 0, 0)
      o.position.add(v(i ? 0.37 : -0.37, 1.2, 0).sub(facePoint(o)))
    }
    isolate(root, [k, p], true)
    return frame(v(0, 1.14, 0), direction(0, 0.14), 0.89, ratio)
  }
  if (ref === 'P26.07' || ref === 'P26.07-A') {
    const p = get('P')!
    part(p, 'torso').rotation.x = 0.12
    head(p).rotation.x = 0.38
    head(p).position.z += 0.048
  }
  if (ref === 'P51.06') {
    const h = head(get('K')!)
    pigment(h, new T.DodecahedronGeometry(0.038), 0x6a5546, 'Caillou', 0.25, 0.04, 0.025)
  }
  // Preserve the geography of the desk, the edge of the cliff and the saddle.
  if (ref === 'P01.03' || ref === 'P12.01' || ref === 'P11.05') {
    const k = get('K')!,
      d = get('D')!
    k.rotation.set(0, pi, 0)
    if (ref === 'P11.05') {
      k.position.set(0.13, 0.08, 1.77)
      isolate(root, [k], false)
      return frame(v(0.13, 1.1, 1.68), direction(3.14, -0.04), 1.69, ratio, 42, 1.19)
    }
    d.rotation.set(0, 0, 0)
    d.position.y -= 0.22
    k.position.x = 0
    return frame(v(0, 1.22, -0.57), direction(-1.42, 0.03), 3.48, ratio, 37, 2.1)
  }
  if (ref === 'P09.02') {
    const s = get('S')!,
      book = part(root, 'Roman de Sheila · D Hunter')
    isolate(root, [s, book], true)
    s.rotation.set(0, 0, 0)
    part(s, 'shoulder-right').rotation.set(-0.12, 0, 0.15)
    part(s, 'elbow-right').rotation.set(-0.22, 0, 0)
    const at = facePoint(s)
    book.position.copy(at).add(v(-0.4, -0.115, 0.101))
    book.rotation.set(1.52, -0.22, 0.16)
    reach(s, 'left', pos(book).add(v(0.067, -0.116, -0.06)), [-1, -1, 0])
    book.position.z += 0.035
    return frame(at.add(v(-0.21, -0.062, 0)), v(0, 0, 1), 0.69, ratio)
  }
  if (ref === 'P06.03' || ref === 'P08.05') {
    const o = selected[0],
      h = head(o)
    const at = h.localToWorld(v(0.026, -0.143, 0.05))
    isolate(root, [o], false)
    const dir = v(0.29, -0.48, 1)
      .normalize()
      .applyQuaternion(h.getWorldQuaternion(new T.Quaternion()))
    const f = frame(at, dir, ref === 'P08.05' ? 1.42 : 0.98, ratio, 36)
    if (ref === 'P08.05') {
      const flask = part(root, 'Gourde de Sheila')
      const target = h.localToWorld(v(0.31, -0.39, 0.14))
      target.y = 0.155
      flask.position.copy(target).add(v(0, -0.14, 0))
      reach(o, 'right', target, [1, -1, 0.15])
    }
    return f
  }
  if (ref === 'P21.03')
    return frame(v(3.46, 1.92, 1.39), direction(1.57, 0.02), 1.74, ratio, 41, 1.54)
  if (ref === 'P27.05') {
    const k = get('K')!,
      p = get('P')!
    const contact = pos(part(k, 'hand-right'))
    reach(p, 'right', contact, [1, 0, 0])
    return frame(contact.add(v(0, -0.31, 0)), direction(-0.89, -0.21), 3.51, ratio, 39)
  }
  if (ref === 'P32.05') {
    const p = get('P')!,
      k = get('K')!
    const target = facePoint(p).lerp(facePoint(k), 0.09)
    return frame(target, direction(0.51, 0.65), 2.41, ratio, 34)
  }
  if (matches('P34.05 P34.07 P35.03 P35.02', ref)) {
    const p = get('P')!,
      l = get('L')!,
      jar = part(root, 'Bocal de pièces')
    const spill = ref === 'P35.03',
      detail = ref === 'P35.02'
    const take = ref === 'P34.07'
    isolate(root, spill ? [l, p, jar] : detail || take ? [l, jar] : [p, jar], !spill)
    part(jar, 'Couvercle du bocal').visible = !(spill || detail)
    if (!spill) scene.background = new T.Color(0x101014)
    p.position.set(0.53, 0.04, -1.2)
    p.rotation.set(0, spill ? -1.31 : -0.63, 0)
    const at = facePoint(p).add(v(-0.35, -0.18, 0.21))
    jar.position.copy(at).add(v(0, -0.148, 0))
    jar.rotation.set(0, 0, 0)
    if (detail || take) {
      l.position.set(-0.54, 0.02, -1.2)
      l.rotation.set(0, 1.1, 0)
      const center = v(-0.02, take ? 1.31 : 1.78, -1.05)
      jar.position.copy(center).y -= 0.14
      reach(l, 'right', center.clone().add(v(-0.08, 0, 0.098)), [0, -1, 0])
      return frame(center, direction(0.07, 0.12), take ? 1.06 : 0.45, ratio, 32)
    }
    if (spill) {
      l.position.set(-0.54, 0.02, -1.2)
      l.rotation.set(0, 1.1, 0)
      jar.position.set(-0.12, 1.87, -1.07)
      jar.rotation.z = -2.24
      reach(l, 'right', pos(jar).add(v(0.06, -0.07, 0)), [0, 1, 0])
      const outlet = jar.localToWorld(v(0, 0.29, 0))
      for (let i = 0; i < 42; i++) {
        const y = (i + 0.1) / 42
        const m = pigment(
          root,
          new T.CylinderGeometry(0.032, 0.032, 0.011, 14),
          i % 2 ? 0xc79950 : 0xf1cd79,
          'Pièce',
          outlet.x + 0.19 * Math.sin(i * 17) * y,
          outlet.y * (1 - y) + 0.045,
          outlet.z + y * 0.19 * Math.sin(i * 3),
        )
        m.rotation.set(i * 0.8, 0.3, i * 0.46)
      }
      return frame(v(0, 1.12, -1.08), direction(0.17, -0.04), 1.99, ratio, 35, 1.74)
    }
    for (const side of ['left', 'right'])
      reach(p, side, at.clone().add(v(side === 'left' ? -0.1 : 0.1, -0.05, 0)), [0, -1, 0])
    return frame(at, direction(-0.05, 0.08), 0.63, ratio, 32)
  }
  if (ref === 'P44.01') {
    const k = get('K')!,
      p = get('P')!,
      l = get('L')!
    isolate(root, [k, p, l], false)
    p.position.set(-1.11, 0.02, 0.28)
    p.rotation.set(0, 2.96, 0)
    k.position.set(0.75, 0.21, -0.64)
    k.rotation.set(0, -1.63, 0.19)
    l.position.set(0.03, 0.02, -1.39)
    l.rotation.set(0, 0.65, 0)
    return frame(v(0, 1.04, -0.51), direction(0, -0.015), 2.88, ratio, 37)
  }
  if (ref === 'P56.02') {
    const p = get('P')!,
      k = get('K')!
    p.position.set(-0.44, 0, 1)
    k.position.set(0.44, 0, 1)
    p.rotation.set(0, 1.03, 0)
    k.rotation.set(0, -0.96, 0)
    part(p, 'shoulder-right').rotation.set(-0.31, 0, 0.24)
    part(k, 'shoulder-left').rotation.set(-0.31, 0, -0.24)
    return frame(v(0, 1.04, 1), direction(0.04, 0.16), 2.39, ratio, 36)
  }
  if (ref === 'P02.03') {
    selected[0].traverse((n) => {
      if (n instanceof T.Mesh) n.material = new T.MeshBasicMaterial({ color: 0xf9f6e8 })
    })
  }
  if (ref === 'P19.05' || plain[0] === 'sky') {
    isolate(root, [], true)
    scene.background = new T.Color(plain[0] === 'sky' ? 0xbadbe5 : 0xf9f6ee)
    if (ref === 'P19.05') {
      for (let i = 0; i < 53; i++) {
        const x = Math.sin(i * 31.12) * 1.78,
          y = Math.cos(i * 26.73) * 0.44,
          r = 0.009 + 0.12 * Math.pow(Math.sin(i * 11), 8)
        pigment(root, new T.CircleGeometry(r, 13), 0x111115, 'Encre', x, y, 0)
      }
    }
    if (plain[0] === 'sky')
      for (let i = 0; i < 12; i++)
        pigment(
          root,
          new T.SphereGeometry(0.062, 16, 12).scale(1.7, 0.3, 1),
          0xf3f2e9,
          'Nuage',
          Math.sin(i * 2.7) * 0.21,
          0.24 * Math.cos(i * 3.1) + Math.sin(i) * 0.02,
          0,
        )
    return frame(v(), v(0, 0, 1), 1, ratio)
  }
  // Position contact shots in the street independently of the wide establishing view.
  if (['P44.02', 'P45.01', 'P46.01', 'P47.02'].includes(ref)) {
    const k = get('K')!,
      l = get('L')!
    const double = ref === 'P46.01',
      kick = ref === 'P47.02',
      close = ref === 'P44.02'
    const opponents = double ? [get('T')!, get('J')!] : [l]
    isolate(root, [k, ...opponents], false)
    k.rotation.set(0, double ? 0 : 1.28, 0)
    k.position.set(double ? 0 : -0.43, 0.03, -1)
    if (kick) {
      l.position.set(0.4, l.position.y, -1)
      l.rotation.set(0, -1.3, 0)
      const foot = part(k, 'foot-right')
      const impact = pos(part(l, 'torso')).add(v(-0.18, 0, 0.09))
      k.position.add(impact.sub(pos(foot)))
    } else {
      for (const [i, o] of opponents.entries()) {
        const s = double && !i ? -1 : 1,
          side = s < 0 ? 'left' : 'right'
        o.position.set(s * (double ? 0.84 : 0.43), 0.01, -1)
        o.rotation.set(0, -s * 1.14, 0)
        const target = head(o).localToWorld(v(-0.07 * s, -0.062, 0.193))
        if (!double) k.position.y += target.y - pos(part(k, 'shoulder-right')).y - 0.24
        else o.position.y += pos(part(k, 'shoulder-' + side)).y + 0.18 - target.y
        const touch = head(o).localToWorld(v(-0.07 * s, -0.062, 0.193))
        const shoulder = pos(part(k, 'shoulder-' + side))
        const adjustment = touch.clone().sub(shoulder)
        if (adjustment.length() > 0.47) {
          adjustment.setLength(adjustment.length() - 0.47)
          if (double) o.position.sub(adjustment)
          else k.position.add(adjustment)
        }
        reach(k, side, head(o).localToWorld(v(-0.07 * s, -0.062, 0.193)), [s, -1, 0.6])
      }
    }
    const center = double
      ? facePoint(k)
      : kick
        ? pos(part(k, 'foot-right'))
        : facePoint(l).lerp(facePoint(k), close ? 0.24 : 0.5)
    if (!close && !kick) center.y -= 0.23
    return frame(
      center,
      direction(close ? -0.37 : double ? 0.09 : 0.21, close ? 0.12 : double ? -0.17 : 0.26),
      close ? 0.77 : double ? 1.93 : kick ? 1.97 : 1.66,
      ratio,
      34,
    )
  }
  if (who === 'V') {
    if (black) isolate(root, [], true)
    const target = v(...look),
      offset = v(...base).sub(target),
      dist = offset.length()
    const polar = Math.min(1.47, Math.max(-1.27, Math.asin(offset.y / dist) + b))
    const theta = Math.atan2(offset.x, offset.z) + a
    const span = 2 * dist * Math.tan((fov * rad) / 2)
    return frame(
      target,
      direction(theta, polar),
      span * Math.max(0.78, Math.min(1.92, 1.49 / ratio)),
      ratio,
      fov,
      Math.max(0.02, dist * (Math.max(0.78, Math.min(1.92, 1.49 / ratio)) - 0.94)),
    )
  }
  if (who === 'X') {
    const match: Record<string, string> = {
      letter: 'Enveloppe · dossier médical',
      vial: 'Collyre',
      bottle: 'Gourde de Sheila',
      pages: 'Abri · tapis et dictionnaire',
      fallen: 'Collyre',
      jar: 'Bocal de pièces',
      phone: 'Téléphone',
    }
    const obj = part(root, match[plain[0]])
    if (obj) {
      const at =
        plain[0] === 'pages' ? v(0, 0.147, -1.4) : new T.Box3().setFromObject(obj).getCenter(v())
      isolate(root, [], false)
      if (plain[0] === 'phone') {
        root.attach(obj)
        obj.rotation.set(0, 0.15, -0.17)
        at.copy(new T.Box3().setFromObject(obj).getCenter(v()))
      }
      if (plain[0] !== 'pages' && plain[0] !== 'fallen') {
        root.attach(obj)
        isolate(root, [obj], true)
        obj.visible = true
        scene.background = new T.Color(0x283838)
      }
      return frame(
        at,
        direction(a, b),
        plain[0] === 'pages'
          ? 0.49
          : plain[0] === 'fallen'
            ? 0.62
            : plain[0] === 'phone'
              ? 0.74
              : plain[0] === 'letter'
                ? 0.33
                : plain[0] === 'jar'
                  ? Math.max(0.37, 0.34 / ratio)
                  : 0.55,
        ratio,
        31,
      )
    }
    return { eye: v(...base), at: v(...look), ratio, fov, near: 0.01, roll: 0 }
  }
  if (!selected.length) throw Error(ref + ' · aucun sujet')
  isolate(root, selected, black)
  const main = selected[0]
  if (kind === 'j') {
    const foot = part(main, 'foot-right')
    const left = part(main, 'foot-left')
    const floor = ref === 'P11.03' ? pos(main).y + 0.04 : 0.02
    main.position.y += floor + 0.074 - Math.min(pos(foot).y, pos(left).y)
    for (const node of [foot, left]) {
      // The original skinned soles keep the bind pose in a static clone.
      for (const child of node.children) child.visible = false
      const shoe = pigment(
        node,
        new T.SphereGeometry(1, 20, 12).scale(0.083, 0.074, 0.15),
        0x241d24,
        'Bottine',
        0,
        0,
        0.027,
      )
      const upper: T.Mesh = shoe
      shoe.material.dispose()
      upper.material = new T.MeshLambertMaterial({ color: 0x35252a })
    }
    const mid = pos(foot).lerp(pos(left), 0.5)
    mid.y += 0.074
    if (ref === 'P42.01') {
      const l = get('L')!
      l.visible = true
      l.rotation.set(0, -1.47, 0)
      part(l, 'hip-left').rotation.x = -0.96
      l.position.add(mid.clone().sub(pos(part(l, 'foot-left'))))
    }
    return frame(mid, direction(a, Math.max(b, 0.22)), Math.max(0.51, 0.68 / ratio), ratio, 34)
  }
  if (selected.length > 1) {
    const tight = kind === 'u',
      full = kind === 'g' || kind === 'w'
    const spacing = tight ? 0.48 : full ? 1.06 : 0.71
    const center = selected
      .map(facePoint)
      .reduce((p, q) => p.add(q), v())
      .multiplyScalar(1 / selected.length)
    const origin = v(...base).sub(v(...look))
    origin.y = 0
    origin.normalize()
    const right = v(origin.z, 0, -origin.x)
    selected.forEach((o, j) => {
      const s = j - (selected.length - 1) / 2
      const dest = center.clone().addScaledVector(right, s * spacing)
      const from = facePoint(o)
      if (full) dest.y = from.y
      else dest.y += T.MathUtils.clamp((from.y - center.y) * 0.52, -0.126, 0.126)
      const parent = o.parent!
      o.position.add(parent.worldToLocal(dest).sub(parent.worldToLocal(from)))
      const yaw =
        Math.atan2(origin.x, origin.z) - (s === 0 ? 0 : Math.sign(s)) * Math.min(1.45, Math.abs(a))
      o.rotation.set(0, yaw, 0)
      if (Math.abs(a) > 2.58) o.rotation.y = Math.atan2(origin.x, origin.z) + pi - s * 0.26
    })
    if (['P23.05', 'P35.05', 'P48.01', 'P34.06', 'P53.04'].includes(ref)) {
      const p = get('P')!,
        k = get('K')!
      const contact =
        ref === 'P23.05'
          ? facePoint(k)
              .lerp(facePoint(p), 0.5)
              .addScaledVector(origin, 0.21)
              .add(v(0, -0.24, 0))
          : pos(part(k, codes[0] === 'K' ? 'shoulder-right' : 'shoulder-left'))
      reach(p, codes[0] === 'K' ? 'left' : 'right', contact, [0, -1, 0])
      if (ref === 'P23.05') reach(k, 'right', contact, [0, -1, 0])
    }
    if (ref === 'P12.06') {
      const k = get('K')!,
        d = get('D')!
      k.position.addScaledVector(right, 0.073)
      d.position.addScaledVector(right, -0.073)
    }
    if (ref === 'P30.02') {
      for (const actor of selected) actor.position.y = 0.025
      center.y = 1.48
      form(root, 'box', 0xc7ae85, center.x, -0.039, center.z, 6, 0.086, 6)
    }
    if (ref === 'P49.04' || ref === 'P41.01' || ref === 'P51.03') {
      const l = get('L')!
      l.rotation.set(0, Math.atan2(origin.x, origin.z) + pi, 0)
      l.position.addScaledVector(origin, 0.32)
    }
    if (ref === 'P41.01') {
      const p = get('P')!
      p.rotation.y += 0.36
      holdPhone(p, part(p, 'Téléphone'))
    }
    if (ref === 'P43.01') {
      get('L')!.rotation.set(0, Math.atan2(origin.x, origin.z) + 1.93, 0)
      get('P')!.rotation.set(0, Math.atan2(origin.x, origin.z) + pi, 0)
    }
    if (ref === 'P54.05' || ref === 'P54.06')
      for (const o of selected)
        o.rotation.set(
          0,
          Math.atan2(origin.x, origin.z) +
            (o === get('K') ? -1 : 1) * (ref === 'P54.05' ? 1.11 : 0.82),
          0,
        )
    if (['P31.03', 'P31.04'].includes(ref)) {
      const jar = part(root, 'Bocal de pièces')
      jar.position.copy(center).addScaledVector(origin, 0.25)
      jar.position.y -= tight ? 0.31 : 0.4

      for (const [j, o] of selected.entries())
        reach(
          o,
          j ? 'left' : 'right',
          pos(jar)
            .addScaledVector(right, j ? 0.1 : -0.1)
            .add(v(0, 0.1, 0)),
          [0, -1, 0],
        )
    }
    const span = Math.max(
      full ? 2.36 : tight ? 0.62 : 1.04,
      ((selected.length - 1) * spacing + (tight ? 0.44 : 0.68)) / ratio,
    )
    center.y -= full ? 0.58 : tight ? 0.033 : 0.195
    if (ref === 'P42.06') {
      for (const actor of selected) actor.position.y = 0.018
      center.y = 1.1
      form(root, 'box', 0xc5ac86, center.x, -0.062, center.z, 10, 0.12, 10)
      return frame(center, direction(Math.atan2(origin.x, origin.z), 0.075), 3.94, ratio, 32)
    }
    if (ref === 'P48.01') {
      const k = get('K')!,
        p = get('P')!,
        shoulder = part(k, 'shoulder-right')
      const target = shoulder.localToWorld(v(0.024, -0.16, 0)).addScaledVector(origin, 0.113)
      const from = pos(part(p, 'shoulder-left'))
      const gap = target.clone().sub(from)
      if (gap.length() > 0.41) p.position.add(gap.setLength(gap.length() - 0.41))
      reach(p, 'left', target, [0, -1, 0.2])
      const hand = part(p, 'hand-left')
      hand.quaternion
        .copy(hand.parent!.getWorldQuaternion(new T.Quaternion()).invert())
        .multiply(new T.Quaternion().setFromUnitVectors(v(0, 0, 1), origin.clone().normalize()))
      hand.rotateZ(-0.68)
    }
    const groupFrame = frame(center, direction(Math.atan2(origin.x, origin.z), b), span, ratio, 30)
    if (ref === 'P30.02')
      return frame(center, direction(Math.atan2(origin.x, origin.z), 0.075), 2.12, ratio, 35, 1.02)
    groupFrame.near = Math.max(0.018, groupFrame.eye.distanceTo(center) - (full ? 1.68 : 0.7))
    return groupFrame
  }
  const scale = head(main).getWorldScale(v()).y
  const size =
    (
      {
        e: 0.195,
        l: 0.162,
        f: 0.556,
        c: 0.91,
        m: 1.37,
        b: 2.08,
        w: 3.1,
        d: 1.12,
        h: 0.354,
        j: 0.54,
      } as Record<string, number>
    )[kind] || 0.95
  const at = focus(main, kind)
  if (kind === 'e' && Math.abs(a) > 0.8)
    at.copy(head(main).localToWorld(v(Math.sign(a) * 0.068, 0.011, 0.158)))

  if (kind === 'h') {
    const palm = part(main, 'hand-right')
    // The inserts read the count from the palm side, with the forearm below.
    const facing = direction(a, b).applyQuaternion(main.getWorldQuaternion(new T.Quaternion()))
    palm.quaternion
      .copy(palm.parent!.getWorldQuaternion(new T.Quaternion()).invert())
      .multiply(new T.Quaternion().setFromUnitVectors(v(0, 0, 1), facing))
      .multiply(new T.Quaternion().setFromAxisAngle(v(0, 0, 1), pi))
    palm.rotateY(-0.32)
    at.copy(palm.localToWorld(v(0, -0.015, 0)))
    return frame(at, facing, ref === 'P59.08' ? 0.17 : 0.21, ratio, 27)
  }
  if (kind === 'f') at.copy(head(main).localToWorld(v(0, -0.013, 0.11)))
  const offset =
    ({ c: 0.163, m: 0.37, b: 0.696, w: 0.62, d: 0.15 } as Record<string, number>)[kind] || 0
  at.y -= offset * scale
  const span = Math.max(
    size * scale,
    Math.min(
      size * 1.64,
      ((kind === 'e' ? 0.31 : kind === 'l' ? 0.15 : kind === 'b' ? 0.75 : 0.412) * scale) / ratio,
    ),
  )
  const angleLimit = kind === 'e' ? 0.98 : kind === 'l' ? 0.49 : 1.135
  const yaw = gestureAngle(ref, a, angleLimit)
  function gestureAngle(ref: string, a: number, angleLimit: number) {
    if (ref === 'P24.08' || ref === 'P24.09') return Math.sign(a) * 0.35
    return Math.abs(a) > 2.1 ? a : T.MathUtils.clamp(a, -angleLimit, angleLimit)
  }
  const dir = direction(yaw, b).applyQuaternion(head(main).getWorldQuaternion(new T.Quaternion()))
  if (kind === 'h') {
    dir.y = Math.max(0.16, dir.y)
    dir.normalize()
  }
  const f = frame(at, dir, span, ratio, kind === 'l' || kind === 'e' ? 19 : 31)
  f.near = Math.max(
    0.018,
    f.eye.distanceTo(at) -
      (kind === 'b' || kind === 'w'
        ? 1.06
        : kind === 'm' || kind === 'c'
          ? 0.63
          : kind === 'h'
            ? 0.49
            : 0.35),
  )
  return f
}

// Additional Tour shots have their own lens and acting. Never overwrite the manga board.
export function insertShot(
  root: T.Group,
  ref: string,
  spec: string,
  motion: string,
  base: XYZ,
  look: XYZ,
  fov: number,
  scene: T.Scene,
) {
  const get = actors(root)
  if (spec === 'epilogue') {
    const elder = get('D')!
    for (const node of root.children) node.visible = node === elder
    face(elder, 'shut', '', false, 0)
    elder.rotation.set(-Math.PI / 2, 0, 0)
    elder.position.set(0, 0.31, 0)
    const h = head(elder)
    h.rotation.set(0.04, -0.23, -0.08)
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'left' : 'right'
      part(elder, 'shoulder-' + side).rotation.set(-0.08, 0, s * (s < 0 ? 0.59 : 0.38))
      part(elder, 'elbow-' + side).rotation.set(-0.12, 0, -s * 0.2)
    }
    const chest = part(elder, 'torso')
    const note = pigment(
      chest,
      new T.PlaneGeometry(0.42, 0.265, 16, 10),
      0xd6ac87,
      'Message retrouvé',
      0.04,
      -0.065,
      0.384,
    )
    note.rotation.z = -0.22
    const verts = note.geometry.getAttribute('position')
    for (let i = 0; i < verts.count; i++)
      verts.setZ(i, -0.89 * verts.getX(i) ** 2 + 0.006 * Math.sin(verts.getX(i) * 38))
    const mark = (x: number, _y: number) => 0.005 - 0.89 * x * x + 0.006 * Math.sin(x * 38)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < (j === 2 ? 9 : 15); i++) {
        const x = -0.17 + i * 0.023,
          y = 0.055 - j * 0.049
        stroke(
          note,
          [x, y, mark(x, y)],
          [x + 0.009, y + 0.023 * Math.sin(i * 7 + j), mark(x + 0.009, y)],
          [x + 0.018, y + 0.013, mark(x + 0.018, y)],
          0.0024,
          0x462733,
        )
      }
    for (let i = 0; i < 42; i++) {
      const x = -0.112 + 0.049 * Math.sin(i * 4.34) * Math.cos(i),
        y = 0.126 - i * 0.004
      pigment(
        note,
        new T.CircleGeometry(0.004 + 0.015 * Math.sin(i * 6.9) ** 4, 10),
        i % 3 ? 0x772127 : 0x591922,
        'Trace sur le papier',
        x,
        y,
        mark(x, y) + 0.003,
      )
    }
    pigment(root, new T.BoxGeometry(6, 0.04, 6), 0x150f14, 'Fond du plancher', 0, -0.055, -1)
    for (let i = -9; i <= 9; i++) {
      const board = pigment(
        root,
        new T.BoxGeometry(0.256, 0.06, 5),
        [0x332127, 0x402429, 0x372124][(i + 6) % 3],
        'Plancher',
        i * 0.26,
        -0.03,
        -1,
      )
      board.receiveShadow = true
    }
    const start = pos(note),
      end = pos(h)
    const shot = { eye: v(0, 0, 0), at: v(0, 0, 0), near: 0.02, ratio: 16 / 9, fov: 33, roll: 0 }
    return {
      shot,
      animate: (u: number) => {
        const t = T.MathUtils.smootherstep(u, 0.025, 0.97)
        shot.at.copy(start).lerp(end, 0.04 + 0.54 * t)
        shot.eye.copy(shot.at).add(v(0.12 + 0.26 * t, 0.78 + 0.77 * t, -0.28 - 0.46 * t))
      },
    }
  }
  const anchor = ref.split('-')[0]
  if (spec !== 'grip') {
    panels.set(ref, spec.split(' '))
    marks.set(ref, [100, 50, 50])
  }
  const shot = compose(root, spec === 'grip' ? anchor : ref, base, look, fov, scene)
  shot.ratio = 16 / 9
  const moves: ((u: number) => void)[] = []
  function rotate(node: O, axis: 'x' | 'y' | 'z', amount: number) {
    const initial = node.rotation[axis]
    moves.push((u) => (node.rotation[axis] = initial + amount * u))
  }
  if (spec === 'grip') {
    const hand = part(get('P')!, anchor === 'P48.01' ? 'hand-left' : 'hand-right')
    Object.assign(
      shot,
      frame(
        pos(hand),
        shot.eye.clone().sub(shot.at).normalize(),
        anchor === 'P48.01' ? 0.32 : 0.48,
        16 / 9,
        35,
      ),
    )
  } else if (motion === 'page') {
    const book = part(root, 'Roman de Sheila · D Hunter')
    book.position.set(-0.69, 0.13, -1.33)
    book.rotation.set(0.16, -0.45, 0)
    const reader = get('P')!
    reader.position.x = 0.49
    reader.position.z = -1.71
    const target = v(0.24, 0.21, -1.48)
    reach(get('P')!, 'right', target, [1, -1, 0])
    rotate(head(get('K')!), 'y', -0.38)
    rotate(head(get('S')!), 'x', 0.23)
    Object.assign(shot, frame(v(0.0, 0.68, -1.26), direction(3.13, 0.37), 1.95, 16 / 9, 42))
  } else if (motion === 'map') {
    const map = part(root, 'Itinéraire')
    const point = pos(map)
    const bird = root.children.find((c) => c.userData.role === 'selle')
    if (bird) bird.visible = false
    const k = get('K')!
    reach(k, 'right', map.localToWorld(v(0.106, 0.028, 0.072)), [1, -1, -1])
    Object.assign(shot, frame(point, direction(0.28, 1.45), 0.69, 16 / 9, 36))
    rotate(part(get('K')!, 'hand-right'), 'z', 0.41)
  } else if (motion === 'ride') {
    const k = get('K')!,
      p = get('P')!
    const center = pos(head(k)).lerp(pos(head(p)), 0.5)
    Object.assign(shot, frame(center.add(v(0, -0.17, 0)), direction(-0.95, 0.14), 1.22, 16 / 9, 40))
    rotate(part(p, 'torso'), 'x', 0.08)
    rotate(head(k), 'y', -0.34)
    rotate(part(k, 'shoulder-right'), 'x', -0.18)
  } else if (motion === 'coin') {
    const w = get('W')!
    const palm = part(w, 'hand-right')
    reach(w, 'right', pos(part(w, 'shoulder-right')).add(v(-0.08, -0.32, 0.42)), [1, -1, 0])
    const coin = pigment(
      palm,
      new T.CylinderGeometry(0.035, 0.035, 0.009, 32),
      0xeac066,
      'Dernière pièce',
      0,
      -0.047,
      0.019,
    )
    coin.rotation.x = 1.38
    const rim = pigment(
      coin,
      new T.TorusGeometry(0.028, 0.002, 6, 30),
      0xad713a,
      'Listel',
      0,
      0.005,
      0,
    )
    rim.rotation.x = Math.PI / 2
    Object.assign(shot, frame(pos(coin), direction(0.46, 0.22), 0.48, 16 / 9, 32))
    rotate(palm, 'y', 0.26)
  } else if (motion === 'lookDown') {
    rotate(head(get(ref.startsWith('P55') ? 'P' : 'K')!), 'x', 0.23)
  } else if (motion === 'assembly') {
    const villagers = root.children.filter(
      (o) => o.userData.role && !['pairo', 'kurapika', 'lukso-elder'].includes(o.userData.role),
    )
    villagers.forEach((o, j) => {
      const a = (j % 2 ? 1 : -1) * (0.31 + Math.floor(j / 2) * 0.36)
      o.position.x = 3.04 * Math.sin(a)
      o.position.z = 0.83 - 2.6 * Math.cos(a)
      o.rotation.y = -a
    })
    for (const code of ['K', 'P']) {
      const o = get(code)!
      o.position.set(code === 'K' ? 0.5 : -0.5, 0.015, 1.1)
      o.rotation.y = code === 'K' ? -2.95 : 2.95
      part(o, 'shoulder-' + (code === 'K' ? 'left' : 'right')).rotation.z =
        code === 'K' ? -0.12 : 0.12
    }
    shot.eye.set(0, 4.7, 5.9)
    shot.at.set(0, 0.96, 0.25)
    shot.fov = 40
  } else if (motion === 'market') {
    shot.eye.set(-0.6, 1.37, 6.6)
    shot.at.set(3.2, 1.8, -1)
    shot.near = 0.04
    shot.fov = 52
  } else if (motion === 'turn') {
    for (const role of 'NBCD') rotate(head(get(role)!), 'y', -0.54)
  } else if (motion === 'withdraw') {
    rotate(part(get('K')!, 'shoulder-right'), 'x', 0.55)
  } else if (motion === 'wave') {
    rotate(part(get('P')!, 'shoulder-left'), 'z', 0.3)
  } else if (get(motion)) {
    rotate(head(get(motion)!), 'y', ref.endsWith('-C') ? -0.31 : 0.22)
    rotate(head(get(motion)!), 'x', motion === 'S' ? -0.17 : 0.07)
  }
  const eye = shot.eye.clone()
  return {
    shot,
    animate: (progress: number) => {
      const u = T.MathUtils.smoothstep(progress, 0, 1)
      moves.forEach((fn) => fn(u))
      shot.eye
        .copy(eye)
        .lerp(shot.at, motion === 'market' ? u * 0.23 : motion === 'wave' ? -u * 0.42 : u * 0.055)
    },
  }
}
