import { valley } from '../valley'
import * as T from 'three'
import { Scenery, type XYZ } from '../whale/shapes'
import { hash } from '../../nature/field'
export { hash }
export const wood = 0x71442d,
  cream = 0xffe6bd,
  red = 0xb44a35,
  glass = 0x436a79,
  iron = 0x36454b
export const tau = Math.PI * 2
export class SetPiece extends Scenery {
  root = new T.Group()
  floor: (x: number, z: number) => number = () => 0
  limit = (x: number, z: number) => Math.abs(x) < 44 && Math.abs(z) < 48
  mist = 158
  sky = 0xc6e8fa
  indoor = false
  box(pos: XYZ, size: XYZ, color: number) {
    this.add('box', pos, { size, color })
  }
  base(color: number, y = 0, width = 150) {
    this.box([0, y - 0.45, 0], [width, 0.9, width], color)
  }
  sign(pos: XYZ, label: string, { width, bg, fg }: { width: number; bg: string; fg: string }) {
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 144
    const c = canvas.getContext('2d')!
    c.fillStyle = bg
    c.fillRect(0, 0, 768, 144)
    c.strokeStyle = fg
    c.lineWidth = 5
    c.strokeRect(9, 9, 750, 126)
    c.font = 'bold 84px Georgia, serif'
    c.textAlign = 'center'
    c.fillStyle = fg
    c.fillText(label, 384, 101, 716)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const mesh = new T.Mesh(
      new T.PlaneGeometry(width, (width * 144) / 768),
      new T.MeshBasicMaterial({ map }),
    )
    mesh.position.set(...pos)
    mesh.rotation.y = Math.PI
    this.root.add(mesh)
  }
}
export function tree(p: SetPiece, [x, y, z]: XYZ, h: number) {
  const r = h * 0.05
  p.block([x, z], [r + 0.18, r + 0.18])
  p.beam([x, y - 0.35, z], [x, y + h * 0.8, z], { radius: r, color: 0x584032 })
  for (let j = 0; j < 4; j++) {
    const a = j * 2.4 + x,
      b = h * 0.17
    const end: XYZ = [x + Math.cos(a) * b, y + h * (0.62 + j * 0.11), z + Math.sin(a) * b]
    p.beam([x, y + h * 0.44, z], end, { radius: r * 0.56, color: wood, tip: 0 })
    p.add('leaf', end, {
      size: [b * 1.86, b * 1.6, b * 1.8],
      color: [0x265945, 0x387448, 0x5c8d45, 0x7ca645][j]!,
      rotation: [0, a, 0],
    })
  }
}
export function grove(p: SetPiece, clear: (x: number, z: number) => boolean, count = 410) {
  for (let i = 0; i < count; i++) {
    const x = hash(i, 201) * 110 - 55,
      z = hash(i, 209) * 114 - 57
    if (clear(x, z)) continue
    const y = p.floor(x, z)
    tree(p, [x, y, z], 6 + hash(i, 90) * 11)
    p.add('leaf', [x + 0.5, y + 0.28, z], { size: [1.35, 0.93, 1.1], color: 0x508044 })
  }
}
export function lawn(p: SetPiece, clear: (x: number, z: number) => boolean) {
  for (let i = 0; i < 1800; i++) {
    const x = hash(i, 30) * 76 - 38,
      z = hash(i, 44) * 66 - 33
    if (clear(x, z)) continue
    const y = p.floor(x, z)
    const h = 0.21 + hash(x, z) * 0.32
    p.add('grass', [x, y - 0.012, z], {
      size: [0.32, h, 0.32],
      color: i % 2 ? 0x789836 : 0xaabc54,
      rotation: [0, hash(i, 32) * tau, 0],
    })
    if (i % 11 === 0)
      p.add('round', [x, y + 0.38, z], {
        size: [0.1, 0.09, 0.1],
        color: i % 2 ? 0xffdda1 : 0xfff8d3,
      })
  }
}
export function hills(p: SetPiece) {
  p.root.add(valley(hash(p.parts.box.length, p.parts.leaf.length) * 23))
}
export function tiles(p: SetPiece, [w, d]: [number, number], color: number) {
  p.base(color)
  for (let i = -w; i <= w; i += 2) p.box([i, 0.006, 0], [0.022, 0.01, d * 2], 0x988b78)
  for (let i = -d; i <= d; i += 2) p.box([0, 0.006, i], [w * 2, 0.01, 0.022], 0x988b78)
}
