import * as T from 'three'
import { statuette } from './figures'
import { standard } from './standards'
import type { Piece, Frame } from './layout'

const elevation = Math.PI * 0.151
const sin = Math.sin(elevation)
const cos = Math.cos(elevation)

function plinth() {
  const base = new T.Group()
  const ebony = new T.MeshStandardMaterial({ color: 0x172b32, roughness: 0.36, metalness: 0.15 })
  const bronze = new T.MeshStandardMaterial({ color: 0xd9b473, roughness: 0.26, metalness: 0.48 })
  const inlay = new T.MeshStandardMaterial({ color: 0x405862, roughness: 0.48, metalness: 0.16 })
  const levels = [
    [1, 0.99, 0.08, 0.04, ebony],
    [0.97, 1, 0.04, 0.098, bronze],
    [0.91, 0.96, 0.08, 0.155, ebony],
    [0.9, 0.92, 0.032, 0.21, bronze],
    [0.84, 0.89, 0.036, 0.235, inlay],
  ] as const
  for (const [top, bottom, height, y, material] of levels) {
    const disc = new T.Mesh(new T.CylinderGeometry(top, bottom, height, 56), material)
    disc.position.y = y
    base.add(disc)
  }
  return base
}
function miniature(entry: Piece) {
  const root = new T.Group()
  const model = entry.group ? standard(entry.id) : statuette(entry.id)
  const base = plinth()
  model.rotation.y = entry.turn
  root.add(base, model)
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })
  return { root, model, base }
}
type Token = ReturnType<typeof miniature>
function place(token: Token, entry: Piece, frame: Frame) {
  const k = frame.scale
  const x = entry.x * k + frame.pan.x
  const y = entry.y * k + frame.pan.y + frame.center
  token.root.position.set(x, 0, y / sin)
  token.base.scale.setScalar(entry.radius * k)
  token.model.position.y = entry.radius * 0.257 * k
  token.model.scale.setScalar((entry.height * k) / cos)
}
function release(root: T.Object3D) {
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    obj.geometry.dispose()
    obj.material.map?.dispose()
    obj.material.dispose()
  })
}
function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight('#fff0d0', 2.45)
  sun.position.set(-1360, 2350, 1060)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.7
  sun.shadow.bias = -0.0002
  sun.shadow.radius = 3
  const rim = new T.DirectionalLight('#d1eeff', 2.15)
  rim.position.set(6, 5, -11)
  const ground = new T.Mesh(
    new T.PlaneGeometry(20000, 20000),
    new T.ShadowMaterial({ opacity: 0.47 }),
  )
  ground.rotation.x = -Math.PI * 0.5
  ground.receiveShadow = true
  const fill = new T.DirectionalLight('#ffecd8', 0.67)
  fill.position.set(0.5, 1, 7)
  scene.add(sun, fill, rim, ground, new T.HemisphereLight('#fff6e8', '#a6b8ba', 1.53))
  return sun
}
function arrange(camera: T.OrthographicCamera, sun: T.DirectionalLight, frame: Frame) {
  const half = frame.width / 2
  const high = frame.height / 2
  Object.assign(camera, { left: -half, right: half, top: high, bottom: -high })
  camera.updateProjectionMatrix()
  const extent = Math.max(half, high / sin) * 1.25
  Object.assign(sun.shadow.camera, {
    left: -extent,
    right: extent,
    top: extent,
    bottom: -extent,
    near: 1,
    far: 6700,
  })
  sun.shadow.camera.updateProjectionMatrix()
}
export function createTable(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const sun = lighting(scene)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12800)
  camera.position.set(0, 5400 * sin, 5400 * cos)
  camera.lookAt(0, 0, 0)
  const pieces = new Map<string, Token>()
  let width = 0,
    height = 0
  function resize(frame: Frame) {
    if (width === frame.width && height === frame.height) return
    width = frame.width
    height = frame.height
    renderer.setPixelRatio(Math.min(2, Math.max(1.25, devicePixelRatio), 2700 / width))
    renderer.setSize(width, height, false)
    arrange(camera, sun, frame)
  }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let turnFrame = 0
  function display(turns: { model: T.Object3D; from: number; to: number }[]) {
    cancelAnimationFrame(turnFrame)
    const start = performance.now()
    const draw = (now: number) => {
      const t = still.matches ? 1 : Math.min(1, Math.max(0, now - start) / 155)
      for (const { model, from, to } of turns) model.rotation.y = to + (from - to) * (1 - t) ** 3
      renderer.render(scene, camera)
      if (turns.length && t < 1) turnFrame = requestAnimationFrame(draw)
    }
    draw(start)
  }
  function show(frame: Frame) {
    if (!frame.width || !frame.height) return
    resize(frame)
    const visible = new Set(frame.entries.map((n) => n.id))
    for (const [id, token] of pieces) {
      if (visible.has(id)) continue
      scene.remove(token.root)
      release(token.root)
      pieces.delete(id)
    }
    const turns = []
    for (const entry of frame.entries) {
      let piece = pieces.get(entry.id)
      if (!piece) {
        piece = miniature(entry)
        pieces.set(entry.id, piece)
        scene.add(piece.root)
      }
      place(piece, entry, frame)
      const from = piece.model.rotation.y
      if (from !== entry.turn) turns.push({ model: piece.model, from, to: entry.turn })
    }
    display(turns)
  }
  function dispose() {
    cancelAnimationFrame(turnFrame)
    release(scene)
    pieces.clear()
    sun.shadow.dispose()
    renderer.dispose()
  }
  return { show, dispose }
}
