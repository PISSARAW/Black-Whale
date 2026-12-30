import * as T from 'three'
import { paint, radial } from '../../community/scene/art'
import { dial, sweep } from './graphics'
import { Yard } from './fittings'
import type { Deck, Stats } from '../watch'
const mint = 0x77ffeb,
  amber = 0xffb94a
const circle = Math.PI * 2
function pedestal(scene: T.Scene) {
  const d = new Yard()
  for (const [r, y, h, color] of [
    [2.28, 0.135, 0.24, 0x101c27],
    [2.12, 0.29, 0.12, 0x4e6370],
    [1.89, 0.57, 0.53, 0x263345],
    [2.16, 0.88, 0.18, 0x172b3b],
    [2.23, 0.99, 0.09, 0x4c6475],
    [2.18, 1.055, 0.046, 0x142932],
  ])
    d.cylinder([0, y, 0], [r, h], color)
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * circle
    d.base([0, 0, 0], a)
    d.box([0, 0.56, 1.89], [0.045, 0.52, 0.12], 0x526576)
    d.light([0, 0.87, 2.164], [0.179, 0.039, 0.025], i % 8 === 0 ? amber : mint)
    if (i % 8 === 0) {
      d.rounded([0, 0.57, 1.97], [0.55, 0.47, 0.23], 0x172931)
      for (let j = 0; j < 3; j++) d.light([0, 0.43 + j * 0.116, 2.092], [0.34, 0.04, 0.022], amber)
    }
  }
  d.assemble(scene)
  for (const r of [2.01, 2.14, 2.36, 2.58]) {
    const mesh = new T.Mesh(
      new T.RingGeometry(r, r + 0.019, 120),
      new T.MeshBasicMaterial({ color: r > 2.2 ? 0xa5805c : mint }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = r > 2.2 ? 0.025 : 1.079
    scene.add(mesh)
  }
  const map = new T.Mesh(new T.CircleGeometry(2.01, 96), new T.MeshBasicMaterial({ map: dial() }))
  map.rotation.x = -Math.PI / 2
  map.position.y = 1.08
  scene.add(map)
  const beam = new T.Mesh(
    new T.CircleGeometry(1.86, 96),
    new T.MeshBasicMaterial({
      map: sweep(),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  beam.rotation.x = -Math.PI / 2
  beam.position.y = 1.088
  scene.add(beam)
  const haze = new T.Mesh(
    new T.PlaneGeometry(6.7, 4.4),
    new T.MeshBasicMaterial({
      map: radial(),
      color: 0x00dbef,
      blending: T.AdditiveBlending,
      opacity: 0.32,
      transparent: true,
      depthWrite: false,
    }),
  )
  haze.position.set(0, 2.03, 0)
  scene.add(haze)
  return { beam, haze }
}
function outline(pts: T.Vector2[], color: T.Color) {
  const points = pts.map((p) => new T.Vector3(p.x, 0, -p.y))
  const stroke = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color }),
  )
  return stroke
}
function tierFace(n: number) {
  return paint(192, 96, (c) => {
    c.fillStyle = '#06323e'
    c.fillRect(0, 0, 192, 96)
    c.strokeStyle = '#89fdeb'
    c.lineWidth = 5
    c.strokeRect(2, 2, 188, 92)
    c.font = 'bold 76px monospace'
    c.textAlign = 'center'
    c.fillStyle = '#d5fff1'
    c.fillText('0' + n, 96, 75)
  })
}
function portholes(points: T.Vector2[]) {
  const segments: T.Vector3[] = []
  const p = new T.Vector2()
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length]
    const n = Math.max(1, Math.floor(a.distanceTo(b) * 12))
    for (let j = 0; j < n; j++) {
      p.lerpVectors(a, b, (j + 0.5) / n)
      for (const y of [0.052, 0.111]) segments.push(new T.Vector3(p.x * 1.004, y, -p.y * 1.004))
    }
  }
  return new T.LineSegments(
    new T.BufferGeometry().setFromPoints(segments),
    new T.LineBasicMaterial({ color: 0x87fbee, transparent: true, opacity: 0.9 }),
  )
}
function tier(deck: Deck) {
  const root = new T.Group()
  root.position.y = deck.elevation * 0.0106
  const pts = deck.hull.map(([x, z]) => new T.Vector2(x * 0.0119, -z * 0.0119))
  const shape = new T.Shape(pts)
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.164, bevelEnabled: false })
  geo.rotateX(-Math.PI / 2)
  const material = new T.MeshBasicMaterial({
    color: 0x086374,
    transparent: true,
    opacity: 0.82,
    side: T.DoubleSide,
  })
  const body = new T.Mesh(geo, material)
  body.userData.target = deck.number
  const bottom = outline(pts, new T.Color(0x39e9eb)),
    top = outline(pts, new T.Color(mint))
  top.position.y = 0.168
  const windows = portholes(pts)
  const number = new T.Mesh(
    new T.PlaneGeometry(0.382, 0.191),
    new T.MeshBasicMaterial({ map: tierFace(deck.number) }),
  )
  number.position.set(-0.42, 0.09, Math.max(...pts.map((p) => -p.y)) + 0.018)
  number.userData.target = deck.number
  const grid = new T.GridHelper(1.2, 12, 0x5adedc, 0x4cc3c9)
  grid.scale.x = 1.95
  grid.position.y = 0.167
  root.add(body, bottom, top, windows, number, grid)
  const y = root.position.y
  return {
    root,
    targets: [body, number],
    level: deck.number,
    style: (selected: number, lit: boolean) => {
      const active = selected === deck.number
      top.material.color.setHex(active || lit ? amber : mint)
      material.color.setHex(active ? 0xc47125 : lit ? 0x996323 : 0x086374)
      material.opacity = selected && !active ? 0.32 : 0.83
      root.position.y = y + (active ? 0.048 : 0)
      windows.material.color.setHex(active || lit ? 0xffefb5 : 0x8cfff9)
    },
  }
}
function liner(root: T.Group) {
  const d = new Yard()
  for (let i = 0; i < 4; i++) {
    const width = 1.89 - 0.28 * i
    const y = 1.58 + i * 0.105
    d.light([0.1, y, 0], [width, 0.082, 0.55 - 0.063 * i], 0x198f9b)
    d.light([0.1, y + 0.043, 0], [width + 0.04, 0.014, 0.58 - 0.063 * i], mint)
    for (let j = 0; j < 15; j++) {
      const x = 0.1 + (width * (j - 7)) / 16
      for (const s of [-1, 1])
        d.light([x, y, s * (0.28 - i * 0.0315)], [0.039, 0.042, 0.022], 0x9dfff1)
    }
  }
  for (const s of [-1, 1]) {
    d.light([s * 0.38, 2.075, 0], [0.12, 0.24, 0.14], 0x49d5d9)
    d.light([s * 0.38, 2.198, 0], [0.12, 0.027, 0.14], mint)
    d.light([s * 0.79, 1.945, 0], [0.016, 0.61, 0.016], mint)
    d.light([s * 0.79, 2.24, 0], [0.042, 0.042, 0.042], amber)
    d.light([s * 0.79, 2.115, 0], [0.15, 0.016, 0.028], mint)
  }
  d.assemble(root)
}
export function projector(scene: T.Scene, decks: Deck[]) {
  const { beam, haze } = pedestal(scene)
  const group = new T.Group()
  scene.add(group)
  const levels = decks.map(tier)
  levels.forEach((t) => group.add(t.root))
  liner(group)
  const targets = levels.flatMap((level) => level.targets)
  let stats: Stats | undefined,
    hover = 0
  function reflow() {
    if (!stats) return
    const data = stats
    levels.forEach((level, i) => level.style(hover || data.selected, data.decks[i] > 0))
  }
  const beacon = new T.Mesh(
    new T.TorusGeometry(2.21, 0.029, 6, 96),
    new T.MeshBasicMaterial({ color: amber, transparent: true }),
  )
  beacon.position.y = 0.975
  beacon.rotation.x = Math.PI / 2
  scene.add(beacon)
  return {
    targets,
    highlight(value: number) {
      if (hover !== value) {
        hover = value
        reflow()
      }
    },
    update(data: Stats) {
      stats = data
      reflow()
      beacon.visible = data.unread > 0
      beacon.material.color.setHex(data.prioritized ? 0xff643d : amber)
    },
    tick(time: number, camera: T.Camera) {
      beam.rotation.z = -time * 0.94
      haze.quaternion.copy(camera.quaternion)
      group.position.y = 1.34 + 0.023 * Math.sin(time * 1.3)
      group.rotation.y = 0.27 + 0.15 * Math.sin(time * 0.25)
      beacon.material.opacity = 0.67 + 0.31 * Math.cos(time * 3.1)
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof T.Line) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
    },
  }
}
