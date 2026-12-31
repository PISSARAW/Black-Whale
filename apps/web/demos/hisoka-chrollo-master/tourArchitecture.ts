import * as T from 'three'
import { block } from '../../src/lib/scenery/arena/set'
import { paintedTexture } from './chapter357/setDecor'
import type { Point } from '../../src/lib/scenery/arena/types'

export type Move = (t: number) => void
export type Build = { root: T.Group; move: Move[] }
const concrete = 0x58585d
const trim = 0x77787a
const dark = 0x29282c

export function stage(): Build {
  return { root: new T.Group(), move: [] }
}

export function box(
  set: Build,
  size: Point,
  { at, color = concrete }: { at: Point; color?: number },
) {
  const item = block(size, at, color)
  set.root.add(item)
  return item
}

export function rod(set: Build, start: Point, finish: Point) {
  const begin = new T.Vector3(...start)
  const axis = new T.Vector3(...finish).sub(begin)
  const mesh = new T.Mesh(
    new T.CylinderGeometry(0.023, 0.023, axis.length(), 12),
    new T.MeshBasicMaterial({ color: trim }),
  )
  mesh.position.copy(begin).addScaledVector(axis, 0.5)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
  set.root.add(mesh)
  return mesh
}

export function sign(
  set: Build,
  at: Point,
  options: { text: string; width: number; paper?: boolean },
) {
  const { text, width, paper } = options
  const map = paintedTexture([512, 128], (ctx) => {
    ctx.fillStyle = paper ? '#adaaa2' : '#323335'
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = paper ? '#8a8881' : '#777679'
    ctx.strokeRect(7, 7, 497, 113)
    ctx.fillStyle = paper ? '#353334' : '#d6d6cf'
    ctx.font = '600 42px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(text, 256, 79)
  })
  const item = new T.Mesh(
    new T.PlaneGeometry(width, width / 4),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  )
  item.position.set(...at)
  set.root.add(item)
  return item
}

function patternedLight(set: Build, at: Point, size: [number, number]) {
  const map = paintedTexture([128, 128], (ctx) => {
    const light = ctx.createRadialGradient(64, 64, 5, 64, 64, 64)
    light.addColorStop(0, 'rgba(217,214,211,.36)')
    light.addColorStop(1, 'rgba(217,214,211,0)')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 128, 128)
  })
  const item = new T.Mesh(
    new T.PlaneGeometry(...size),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  )
  item.rotation.x = -Math.PI / 2
  item.position.set(...at)
  set.root.add(item)
}

export function interior(set: Build, length = 10) {
  for (let z = 0; z < length; z++)
    for (let x = -3; x < 4; x++) {
      const tones = [0x545456, 0x656568, 0x5b5b5d, 0x444448]
      box(set, [0.991, 0.1, 0.991], { at: [x, -0.052, -z], color: tones[(x + z * 3 + 8) % 4] })
    }
  for (const x of [-3.55, 3.55]) {
    box(set, [0.15, 3.15, length], { at: [x, 1.55, -length / 2 + 0.5], color: 0x4a4a4d })
    box(set, [0.035, 0.12, length], { at: [x * 0.973, 0.084, -length / 2 + 0.5], color: 0x343438 })
    for (let z = -length + 1; z <= 0; z += 2)
      box(set, [0.042, 2.8, 0.025], { at: [x * 0.973, 1.52, z], color: 0x363638 })
  }
  box(set, [7.25, 0.14, length], { at: [0, 3.15, -length / 2 + 0.5], color: 0x3d3d42 })
  for (let z = -length + 1; z < 1; z += 3) {
    box(set, [2, 0.082, 0.27], { at: [0, 3.04, z], color: 0x3b3a3e })
    box(set, [1.83, 0.04, 0.16], { at: [0, 2.993, z], color: 0xe0dfda })
    patternedLight(set, [0, 0.002, z], [6, 4.7])
  }
  box(set, [7.2, 3.2, 0.18], { at: [0, 1.55, -length + 0.43], color: 0x414145 })
}

export function locker(set: Build) {
  interior(set, 7)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.7
    box(set, [0.66, 2.14, 0.58], { at: [x, 1.11, -5.78], color: i % 2 ? 0x66666b : 0x77777a })
    box(set, [0.04, 0.25, 0.16], { at: [x + 0.23, 1.17, -5.44], color: dark })
    for (let j = 0; j < 4; j++)
      box(set, [0.27, 0.02, 0.044], { at: [x, 1.82 + 0.045 * j, -5.472], color: 0x3e3e41 })
  }
  for (let i = 0; i < 4; i++)
    box(set, [2.7, 0.1, 0.13], { at: [-0.85, 0.48, -0.48 - i * 0.145], color: 0x5e5753 })
  for (const x of [-2.03, 0.26])
    for (const z of [-0.55, -0.91]) {
      box(set, [0.08, 0.46, 0.09], { at: [x, 0.23, z], color: 0x2e2e31 })
    }
}

function shutter(set: Build, x: number) {
  const metal = new T.Group()
  const room = stage()
  for (let r = 0; r < 13; r++)
    box(room, [2.03, 0.105, 0.06], {
      at: [0, 0.06 + r * 0.111, 0],
      color: r % 2 ? 0x606064 : 0x555559,
    })
  metal.add(room.root)
  metal.position.set(x, 0.93, -4.02)
  set.root.add(metal)
  set.move.push((t) => {
    metal.position.y = 1.05 + t * 0.98
  })
}

export function counter(set: Build, kind: string) {
  interior(set)
  for (const x of [-2.25, 0.04, 2.33]) {
    box(set, [2.17, 0.82, 0.63], { at: [x, 0.45, -4.0], color: 0x626062 })
    box(set, [2.22, 0.099, 0.81], { at: [x, 0.925, -3.96], color: trim })
    box(set, [2.16, 0.5, 0.22], { at: [x, 2.69, -4.03], color: concrete })
    rod(set, [x - 1.04, 0.94, -4.02], [x - 1.04, 2.55, -4.02])
  }
  sign(set, [-2.2, 2.68, -3.91], { text: 'REGISTRATION', width: 1.75 })
  sign(set, [0.04, 2.68, -3.91], { text: 'MATCH OFFICE', width: 1.75 })
  sign(set, [2.3, 2.68, -3.91], { text: 'PAYOUT', width: 1.75 })
  const clock = new T.Mesh(
    new T.CircleGeometry(0.21, 32),
    new T.MeshBasicMaterial({ color: 0xbcbab5 }),
  )
  clock.position.set(0.04, 2.71, -3.88)
  if (kind === 'shutter') {
    set.root.add(clock)
    rod(set, [0.04, 2.71, -3.87], [0.04, 2.845, -3.87])
    rod(set, [0.04, 2.71, -3.87], [0.12, 2.66, -3.87])
    shutter(set, 0.04)
  }
  if (kind !== 'payout') return
  box(set, [0.89, 1.44, 0.42], { at: [1.72, 0.72, -1.96], color: 0x5c5b5e })
  box(set, [0.55, 0.24, 0.014], { at: [1.72, 1.19, -1.746], color: 0x242426 })
  const note = sign(set, [1.72, 0.81, -1.48], { text: 'PAYOUT', width: 0.31, paper: true })
  note.rotation.x = -1.26
  set.move.push((t) => {
    note.position.z = -1.71 + 0.17 * t
  })
}

export function elevator(set: Build, inside: boolean) {
  interior(set, 6)
  box(set, [4.72, 2.77, 0.12], { at: [0, 1.4, -3.3], color: 0x454547 })
  for (const x of [-0.62, 0.62]) {
    box(set, [1.205, 2.4, 0.14], { at: [x, 1.215, -3.17], color: x < 0 ? 0x777679 : 0x6c6c6e })
    box(set, [0.026, 2.39, 0.023], { at: [x + 0.58, 1.21, -3.092], color: 0x969697 })
  }
  box(set, [0.27, 0.52, 0.06], { at: [1.48, 1.24, -3.08], color: 0x828285 })
  sign(set, [1.48, 1.39, -3.039], { text: '▲', width: 0.19 })
  const led = box(set, [0.068, 0.038, 0.011], { at: [1.48, 1.25, -3.041], color: 0x9caaa2 })
  const sweep = box(set, [2.4, 0.032, 0.011], { at: [0, 1.2, -3.085], color: 0x989899 })
  sweep.visible = inside
  set.move.push((t) => {
    sweep.position.y = 0.3 + t * 1.86
    led.visible = t > 0.27
  })
  if (inside) {
    rod(set, [-2, 1.06, -2.8], [-2, 1.06, -0.5])
    rod(set, [2, 1.06, -2.8], [2, 1.06, -0.5])
  }
}

export function district(set: Build, mode: string) {
  const facade = new T.Group()
  const shell = stage()
  for (let i = 0; i < 14; i++) {
    const y = i * 1.28
    const radius = 3.5 + Math.sin((i / 13) * Math.PI) * 1.18 + (i > 10 ? (i - 10) * 0.31 : 0)
    const ring = new T.Mesh(
      new T.CylinderGeometry(radius + 0.12, radius, 1.2, 40),
      new T.MeshBasicMaterial({ color: i % 2 ? 0x727477 : 0x88888a }),
    )
    ring.position.y = y
    shell.root.add(ring)
    const glass = new T.Mesh(
      new T.CylinderGeometry(radius + 0.14, radius + 0.14, 0.28, 40),
      new T.MeshBasicMaterial({ color: 0x48494c }),
    )
    glass.position.y = y + 0.22
    shell.root.add(glass)
    for (let n = 0; n < 32; n++) {
      const a = (n / 32) * Math.PI * 2
      box(shell, [0.035, 0.29, 0.035], {
        at: [Math.sin(a) * (radius + 0.15), y + 0.22, Math.cos(a) * (radius + 0.15)],
        color: trim,
      })
    }
  }
  facade.add(shell.root)
  facade.position.set(mode === 'bay' ? 0 : 1.9, mode === 'bay' ? -10 : -1.2, -15)
  set.root.add(facade)
  if (mode === 'bay') {
    box(set, [2.65, 0.49, 0.22], { at: [0.02, 1.74, -10.8], color: 0x37383a })
    const inner = box(set, [2.47, 0.367, 0.034], { at: [0.02, 1.74, -10.675], color: 0x4e5053 })
    for (const x of [-0.79, 0.04, 0.85])
      box(set, [0.029, 0.42, 0.045], { at: [x, 1.74, -10.64], color: 0x7e7f80 })
    set.move.push((t) => {
      inner.scale.y = 1 - 0.07 * Math.sin(t * 10)
    })
    return
  }
  for (let i = 0; i < 12; i++) {
    const x = i * 2.35 - 14.4
    const h = 1.1 + ((i * 7) % 8) * 0.65
    box(set, [2.05, h, 2.1], {
      at: [x, h / 2 - 1.4, -23 - (i % 3) * 1.3],
      color: i % 2 ? 0x656669 : 0x6f7074,
    })
  }
  box(set, [24, 0.16, 25], { at: [0, -0.95, -6], color: 0x59595b })
  if (mode === 'parapet') {
    box(set, [9, 0.82, 0.38], { at: [0, 0.61, -0.9], color: 0x57585b })
    box(set, [9.08, 0.095, 0.55], { at: [0, 1.045, -0.9], color: 0x818185 })
    return
  }
  box(set, [4.2, 2.18, 0.21], { at: [-0.7, 2.94, -1.72], color: 0x414145 })
  box(set, [4.01, 1.99, 0.02], { at: [-0.7, 2.94, -1.604], color: 0x2c2d30 })
  for (const x of [-2.55, 1.15]) {
    rod(set, [x, -0.9, -1.46], [x, 4.35, -1.46])
    rod(set, [x, 1.44, -1.45], [0.35 - x / 2, 4.06, -1.45])
  }
}

export function chamber(set: Build) {
  interior(set, 8)
  box(set, [4.7, 2.35, 0.16], { at: [0, 1.62, -5.6], color: 0x818184 })
  box(set, [4.47, 2.12, 0.04], { at: [0, 1.64, -5.506], color: 0x9a9c9f })
  for (let row = 0; row < 14; row++) {
    const blade = box(set, [4.51, 0.1, 0.16], {
      at: [0, 0.64 + row * 0.155, -5.39],
      color: row % 2 ? 0x57575a : 0x68696c,
    })
    blade.rotation.x = -0.19
  }
  box(set, [1.45, 0.43, 2.45], { at: [-2.22, 0.25, -3.7], color: 0x5a595b })
  box(set, [1.49, 0.11, 2.46], { at: [-2.22, 0.52, -3.7], color: 0x939293 })
  box(set, [0.84, 0.47, 0.6], { at: [2.33, 0.25, -3.45], color: 0x686463 })
}

export function corridor(set: Build, mode: string) {
  interior(set, 11)
  const side = mode === 'panneau' ? -1 : 1
  box(set, [3.7, 2.9, 0.29], { at: [side * 1.95, 1.43, -3.85], color: concrete })
  box(set, [3.62, 0.25, 0.32], { at: [side * 1.97, 2.88, -3.65], color: trim })
  sign(set, [side * 1.43, 1.78, -3.687], {
    text: mode === 'schedule' ? 'MATCH SCHEDULE' : mode === 'panneau' ? 'SECTION C' : '←  ARENA',
    width: 1.43,
  })
  if (mode === 'schedule') {
    box(set, [2.2, 0.97, 0.08], { at: [1.45, 1.08, -3.65], color: 0x343537 })
    for (let i = 0; i < 7; i++) {
      box(set, [1.93, 0.013, 0.01], { at: [1.45, 0.72 + i * 0.112, -3.6], color: 0x888885 })
      box(set, [0.28 + 0.05 * (i % 4), 0.025, 0.01], {
        at: [1.12, 0.765 + i * 0.112, -3.6],
        color: 0x5f605e,
      })
    }
  }
  if (mode === 'flash') {
    const glare = box(set, [3.12, 1.4, 0.004], { at: [1.72, 1.6, -3.687], color: 0x929193 })
    const original = glare.material
    glare.material = original.clone()
    glare.material.transparent = true
    glare.material.depthWrite = false
    set.move.push((t) => {
      glare.material.opacity = Math.max(0, 0.5 - t)
    })
  }
}
