import * as T from 'three'
import { block } from './set'
import { paintedTexture } from './chapter357/setDecor'
import type { Point } from './types'

export type Move = (t: number) => void
export type Build = { root: T.Group; move: Move[] }
const concrete = 0x58585d
const trim = 0x77787a
const dark = 0x29282c

export function stage(): Build {
  return { root: new T.Group(), move: [] }
}

export function box(set: Build, size: Point, at: Point, color = concrete) {
  const item = block(size, at, color)
  set.root.add(item)
  return item
}

export function rod(set: Build, start: Point, finish: Point) {
  const begin = new T.Vector3(...start)
  const axis = new T.Vector3(...finish).sub(begin)
  const mesh = new T.Mesh(new T.CylinderGeometry(.023, .023, axis.length(), 12),
    new T.MeshBasicMaterial({ color: trim }))
  mesh.position.copy(begin).addScaledVector(axis, .5)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
  set.root.add(mesh)
  return mesh
}

export function sign(set: Build, at: Point, options: { text: string; width: number; paper?: boolean }) {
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
  const item = new T.Mesh(new T.PlaneGeometry(width, width / 4),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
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
  const item = new T.Mesh(new T.PlaneGeometry(...size),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }))
  item.rotation.x = -Math.PI / 2
  item.position.set(...at)
  set.root.add(item)
}

export function interior(set: Build, length = 10) {
  for (let z = 0; z < length; z++) for (let x = -3; x < 4; x++) {
    const tones = [0x545456, 0x656568, 0x5b5b5d, 0x444448]
    box(set, [.991, .1, .991], [x, -.052, -z], tones[(x + z * 3 + 8) % 4])
  }
  for (const x of [-3.55, 3.55]) {
    box(set, [.15, 3.15, length], [x, 1.55, -length / 2 + .5], 0x4a4a4d)
    box(set, [.035, .12, length], [x * .973, .084, -length / 2 + .5], 0x343438)
    for (let z = -length + 1; z <= 0; z += 2) box(set, [.042, 2.8, .025], [x * .973, 1.52, z], 0x363638)
  }
  box(set, [7.25, .14, length], [0, 3.15, -length / 2 + .5], 0x3d3d42)
  for (let z = -length + 1; z < 1; z += 3) {
    box(set, [2, .082, .27], [0, 3.04, z], 0x3b3a3e)
    box(set, [1.83, .04, .16], [0, 2.993, z], 0xe0dfda)
    patternedLight(set, [0, .002, z], [6, 4.7])
  }
  box(set, [7.2, 3.2, .18], [0, 1.55, -length + .43], 0x414145)
}

export function locker(set: Build) {
  interior(set, 7)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * .7
    box(set, [.66, 2.14, .58], [x, 1.11, -5.78], i % 2 ? 0x66666b : 0x77777a)
    box(set, [.04, .25, .16], [x + .23, 1.17, -5.44], dark)
    for (let j = 0; j < 4; j++) box(set, [.27, .02, .044], [x, 1.82 + .045 * j, -5.472], 0x3e3e41)
  }
  for (let i = 0; i < 4; i++) box(set, [2.7, .10, .13], [-.85, .48, -.48 - i * .145], 0x5e5753)
  for (const x of [-2.03, .26]) for (const z of [-.55, -.91]) {
    box(set, [.08, .46, .09], [x, .23, z], 0x2e2e31)
  }
}

function shutter(set: Build, x: number) {
  const metal = new T.Group()
  const room = stage()
  for (let r = 0; r < 13; r++) box(room, [2.03, .105, .06], [0, .06 + r * .111, 0], r % 2 ? 0x606064 : 0x555559)
  metal.add(room.root)
  metal.position.set(x, .93, -4.02)
  set.root.add(metal)
  set.move.push(t => { metal.position.y = 1.05 + t * .98 })
}

export function counter(set: Build, kind: string) {
  interior(set)
  for (const x of [-2.25, .04, 2.33]) {
    box(set, [2.17, .82, .63], [x, .45, -4.0], 0x626062)
    box(set, [2.22, .099, .81], [x, .925, -3.96], trim)
    box(set, [2.16, .5, .22], [x, 2.69, -4.03], concrete)
    rod(set, [x - 1.04, .94, -4.02], [x - 1.04, 2.55, -4.02])
  }
  sign(set, [-2.2, 2.68, -3.91], { text: 'REGISTRATION', width: 1.75 })
  sign(set, [.04, 2.68, -3.91], { text: 'MATCH OFFICE', width: 1.75 })
  sign(set, [2.3, 2.68, -3.91], { text: 'PAYOUT', width: 1.75 })
  const clock = new T.Mesh(new T.CircleGeometry(.21, 32), new T.MeshBasicMaterial({ color: 0xbcbab5 }))
  clock.position.set(.04, 2.71, -3.88)
  if (kind === 'shutter') {
    set.root.add(clock)
    rod(set, [.04, 2.71, -3.87], [.04, 2.845, -3.87])
    rod(set, [.04, 2.71, -3.87], [.12, 2.66, -3.87])
    shutter(set, .04)
  }
  if (kind !== 'payout') return
  box(set, [.89, 1.44, .42], [1.72, .72, -1.96], 0x5c5b5e)
  box(set, [.55, .24, .014], [1.72, 1.19, -1.746], 0x242426)
  const note = sign(set, [1.72, .81, -1.48], { text: 'PAYOUT', width: .31, paper: true })
  note.rotation.x = -1.26
  set.move.push(t => { note.position.z = -1.71 + .17 * t })
}

export function elevator(set: Build, inside: boolean) {
  interior(set, 6)
  box(set, [4.72, 2.77, .12], [0, 1.4, -3.3], 0x454547)
  for (const x of [-.62, .62]) {
    box(set, [1.205, 2.4, .14], [x, 1.215, -3.17], x < 0 ? 0x777679 : 0x6c6c6e)
    box(set, [.026, 2.39, .023], [x + .58, 1.21, -3.092], 0x969697)
  }
  box(set, [.27, .52, .06], [1.48, 1.24, -3.08], 0x828285)
  sign(set, [1.48, 1.39, -3.039], { text: '▲', width: .19 })
  const led = box(set, [.068, .038, .011], [1.48, 1.25, -3.041], 0x9caaa2)
  const sweep = box(set, [2.4, .032, .011], [0, 1.2, -3.085], 0x989899)
  sweep.visible = inside
  set.move.push(t => { sweep.position.y = .3 + t * 1.86; led.visible = t > .27 })
  if (inside) {
    rod(set, [-2, 1.06, -2.8], [-2, 1.06, -.5])
    rod(set, [2, 1.06, -2.8], [2, 1.06, -.5])
  }
}

export function district(set: Build, mode: string) {
  const facade = new T.Group()
  const shell = stage()
  for (let i = 0; i < 14; i++) {
    const y = i * 1.28
    const radius = 3.5 + Math.sin(i / 13 * Math.PI) * 1.18 + (i > 10 ? (i - 10) * .31 : 0)
    const ring = new T.Mesh(new T.CylinderGeometry(radius + .12, radius, 1.2, 40),
      new T.MeshBasicMaterial({ color: i % 2 ? 0x727477 : 0x88888a }))
    ring.position.y = y
    shell.root.add(ring)
    const glass = new T.Mesh(new T.CylinderGeometry(radius + .14, radius + .14, .28, 40),
      new T.MeshBasicMaterial({ color: 0x48494c }))
    glass.position.y = y + .22
    shell.root.add(glass)
    for (let n = 0; n < 32; n++) {
      const a = n / 32 * Math.PI * 2
      box(shell, [.035, .29, .035], [Math.sin(a) * (radius + .15), y + .22, Math.cos(a) * (radius + .15)], trim)
    }
  }
  facade.add(shell.root)
  facade.position.set(mode === 'bay' ? 0 : 1.9, mode === 'bay' ? -10 : -1.2, -15)
  set.root.add(facade)
  if (mode === 'bay') {
    box(set, [2.65, .49, .22], [.02, 1.74, -10.8], 0x37383a)
    const inner = box(set, [2.47, .367, .034], [.02, 1.74, -10.675], 0x4e5053)
    for (const x of [-.79, .04, .85]) box(set, [.029, .42, .045], [x, 1.74, -10.64], 0x7e7f80)
    set.move.push(t => { inner.scale.y = 1 - .07 * Math.sin(t * 10) })
    return
  }
  for (let i = 0; i < 12; i++) {
    const x = i * 2.35 - 14.4
    const h = 1.1 + (i * 7 % 8) * .65
    box(set, [2.05, h, 2.1], [x, h / 2 - 1.4, -23 - i % 3 * 1.3], i % 2 ? 0x656669 : 0x6f7074)
  }
  box(set, [24, .16, 25], [0, -.95, -6], 0x59595b)
  if (mode === 'parapet') {
    box(set, [9, .82, .38], [0, .61, -.9], 0x57585b)
    box(set, [9.08, .095, .55], [0, 1.045, -.9], 0x818185)
    return
  }
  box(set, [4.2, 2.18, .21], [-.7, 2.94, -1.72], 0x414145)
  box(set, [4.01, 1.99, .02], [-.7, 2.94, -1.604], 0x2c2d30)
  for (const x of [-2.55, 1.15]) {
    rod(set, [x, -.9, -1.46], [x, 4.35, -1.46])
    rod(set, [x, 1.44, -1.45], [.35 - x / 2, 4.06, -1.45])
  }
}

export function chamber(set: Build) {
  interior(set, 8)
  box(set, [4.70, 2.35, .16], [0, 1.62, -5.6], 0x818184)
  box(set, [4.47, 2.12, .04], [0, 1.64, -5.506], 0x9a9c9f)
  for (let row = 0; row < 14; row++) {
    const blade = box(set, [4.51, .10, .16], [0, .64 + row * .155, -5.39], row % 2 ? 0x57575a : 0x68696c)
    blade.rotation.x = -.19
  }
  box(set, [1.45, .43, 2.45], [-2.22, .25, -3.7], 0x5a595b)
  box(set, [1.49, .11, 2.46], [-2.22, .52, -3.70], 0x939293)
  box(set, [.84, .47, .6], [2.33, .25, -3.45], 0x686463)
}

export function corridor(set: Build, mode: string) {
  interior(set, 11)
  const side = mode === 'panneau' ? -1 : 1
  box(set, [3.7, 2.9, .29], [side * 1.95, 1.43, -3.85], concrete)
  box(set, [3.62, .25, .32], [side * 1.97, 2.88, -3.65], trim)
  sign(set, [side * 1.43, 1.78, -3.687], {
    text: mode === 'schedule' ? 'MATCH SCHEDULE' : mode === 'panneau' ? 'SECTION C' : '←  ARENA',
    width: 1.43,
  })
  if (mode === 'schedule') {
    box(set, [2.20, .97, .08], [1.45, 1.08, -3.65], 0x343537)
    for (let i = 0; i < 7; i++) {
      box(set, [1.93, .013, .01], [1.45, .72 + i * .112, -3.6], 0x888885)
      box(set, [.28 + .05 * (i % 4), .025, .01], [1.12, .765 + i * .112, -3.6], 0x5f605e)
    }
  }
  if (mode === 'flash') {
    const glare = box(set, [3.12, 1.4, .004], [1.72, 1.6, -3.687], 0x929193)
    const original = glare.material
    glare.material = original.clone()
    glare.material.transparent = true
    glare.material.depthWrite = false
    set.move.push(t => { glare.material.opacity = Math.max(0, .5 - t) })
  }
}
