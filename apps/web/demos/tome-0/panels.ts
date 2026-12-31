import { actScene } from './panels-actScene'
import { drawExpression } from './panels-drawExpression'
import { insertScene } from './panels-insertScene'
import { poseActor } from './panels-poseActor'
import { composeCloseups } from './panels-composeCloseups'
import * as T from 'three'
import { part, pos, reach, dressTraveller } from './returnCast'
import { form, type XYZ } from '../../src/lib/scenery/kurta/forms'
import {
  type O,
  pi,
  panels,
  type Frame,
  v,
  matches,
  pigment,
  stroke,
  actors,
  direction,
  frame,
  isolate,
  facePoint,
  marks,
} from './panelTools'
import { rad } from './panelTools'
export { roles, panels, type Frame } from './panelTools'
export function face(
  ...[o, emotion, gesture, red, gaze]: [
    o: O,
    emotion: string,
    gesture: string,
    red: boolean,
    gaze: number,
  ]
) {
  const drawExpressionResult = drawExpression({ o, emotion, gesture, gaze, red })
  if (drawExpressionResult) return drawExpressionResult.value
}
export function pose(o: O, g: string) {
  poseActor({ o, g })
}
export function stage(
  ...[root, ref, base, look, fov, scene]: [
    root: T.Group,
    ref: string,
    base: XYZ,
    look: XYZ,
    fov: number,
    scene: T.Scene,
  ]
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
      form(desk, 'box', { colour: 0x835434, at: [0, -0.045, 0.35], size: [1.96, 0.07, 0.63] })
      form(desk, 'box', { colour: 0xffeed3, at: [0, 0.005, 0.35], size: [0.61, 0.018, 0.38] })
      for (const side of [-1, 1])
        for (let i = 0; i < (side < 0 ? 5 : 3); i++) {
          const x = side * (0.565 + 0.018 * Math.sin(i * 12)),
            y = 0.036 + i * 0.072
          form(desk, 'box', {
            colour: i % 2 ? 0x804332 : 0x28524e,
            at: [x, y, 0.24],
            size: [0.306, 0.068, 0.258],
          })
          form(desk, 'box', { colour: 0xe8cda3, at: [x, y, 0.247], size: [0.292, 0.05, 0.255] })
        }
      const pen = form(desk, 'rod', {
        colour: 0x8e4d24,
        at: [-0.125, 0.133, 0.34],
        size: [0.011, 0.274, 0.011],
      })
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

export function compose(
  ...[root, ref, base, look, fov, scene]: [
    root: T.Group,
    ref: string,
    base: XYZ,
    look: XYZ,
    fov: number,
    scene: T.Scene,
  ]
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
        form(foot, 'oval', { colour: 0x2d232a, at: [0, 0, 0.03], size: [0.081, 0.072, 0.15] })
      }
    }
  }
  if (ref === 'P31.05' || ref === 'P37.08') {
    scene.fog = null
    if (ref === 'P37.08') {
      form(root, 'rod', { colour: 0x75502e, at: [-1.47, 14.23, 0.53], size: [0.066, 2.77, 0.066] })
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
      form(badge, 'oval', { colour: 0x6a4830, at: [-0.17, 0.19, 0.02], size: [0.1, 0.1, 0.064] })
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
  actScene({ ref, get, acting, pose, codes, selected, a, face })

  if (black) {
    scene.background = new T.Color(0x09090d)
    scene.fog = null
  }
  const composeCloseupsResult = composeCloseups({
    ref,
    get,
    root,
    scene,
    ratio,
    selected,
    a,
    b,
    pose,
    plain,
    who,
    black,
    look,
    base,
    fov,
    kind,
    codes,
  })
  return composeCloseupsResult.value
}

// Additional Tour shots have their own lens and acting. Never overwrite the manga board.
export function insertShot(
  ...[root, ref, spec, motion, base, look, fov, scene]: [
    root: T.Group,
    ref: string,
    spec: string,
    motion: string,
    base: XYZ,
    look: XYZ,
    fov: number,
    scene: T.Scene,
  ]
) {
  const insertSceneResult = insertScene({
    root,
    spec,
    face,
    ref,
    compose,
    base,
    look,
    fov,
    scene,
    motion,
  })
  return insertSceneResult.value
}
