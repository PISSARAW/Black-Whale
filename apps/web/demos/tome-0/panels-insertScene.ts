import * as T from 'three'
import { part, pos, reach } from './returnCast'
import { type XYZ } from '../../src/lib/scenery/kurta/forms'
import {
  type O,
  panels,
  v,
  head,
  pigment,
  stroke,
  actors,
  direction,
  frame,
  marks,
} from './panelTools'

export function insertScene({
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
}: {
  root: T.Group
  spec: string
  face: typeof import('./panels').face
  ref: string
  compose: typeof import('./panels').compose
  base: XYZ
  look: XYZ
  fov: number
  scene: T.Scene
  motion: string
}) {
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
      value: {
        shot,
        animate: (u: number) => {
          const t = T.MathUtils.smootherstep(u, 0.025, 0.97)
          shot.at.copy(start).lerp(end, 0.04 + 0.54 * t)
          shot.eye.copy(shot.at).add(v(0.12 + 0.26 * t, 0.78 + 0.77 * t, -0.28 - 0.46 * t))
        },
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
    value: {
      shot,
      animate: (progress: number) => {
        const u = T.MathUtils.smoothstep(progress, 0, 1)
        moves.forEach((fn) => fn(u))
        shot.eye
          .copy(eye)
          .lerp(shot.at, motion === 'market' ? u * 0.23 : motion === 'wave' ? -u * 0.42 : u * 0.055)
      },
    },
  }
}
