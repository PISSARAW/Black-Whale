import * as T from 'three'
import { block, flat } from '../../../src/lib/scenery/arena/set'
import type { Point } from '../../../src/lib/scenery/arena/types'

export function paintedTexture(
  size: [number, number],
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = size[0]
  canvas.height = size[1]
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function paintedPlane(size: [number, number], at: Point, map: T.Texture) {
  const face = new T.Mesh(new T.PlaneGeometry(...size), new T.MeshBasicMaterial({ map }))
  face.position.set(...at)
  return face
}

let softMask: T.CanvasTexture | undefined
function poolMask() {
  softMask ??= paintedTexture([96, 96], (c) => {
    const gradient = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    gradient.addColorStop(0, 'rgba(255,255,255,0.94)')
    gradient.addColorStop(0.46, 'rgba(255,255,255,0.55)')
    gradient.addColorStop(0.76, 'rgba(255,255,255,0.17)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = gradient
    c.fillRect(0, 0, 96, 96)
  })
  return softMask
}

export function lightPool(
  at: Point,
  size: [number, number],
  tint: { colour: number; opacity: number },
) {
  const material = new T.MeshBasicMaterial({
    map: poolMask(),
    color: tint.colour,
    opacity: tint.opacity,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(...size), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(...at)
  return mesh
}

export function wheel(at: Point) {
  const root = new T.Group()
  root.position.set(...at)
  const rim = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.07, 16), flat(0x1b212b))
  rim.rotation.z = Math.PI / 2
  const hub = new T.Mesh(new T.CylinderGeometry(0.039, 0.039, 0.075, 10), flat(0x65747e))
  hub.rotation.copy(rim.rotation)
  root.add(rim, hub, block([0.052, 0.123, 0.055], [0, 0.085, 0], 0x53626c))
  return root
}

export function brushedFace(size: [number, number], at: Point, tones: [string, string, string]) {
  return paintedPlane(
    size,
    at,
    paintedTexture([160, 160], (c) => {
      const gradient = c.createLinearGradient(0, 0, 160, 145)
      tones.forEach((tone, i) => gradient.addColorStop(i * 0.5, tone))
      c.fillStyle = gradient
      c.fillRect(0, 0, 160, 160)
      for (let line = 0; line < 160; line += 2) {
        const alpha = 0.018 + (line % 7) * 0.004
        c.fillStyle = `rgba(211,225,230,${alpha})`
        c.fillRect(0, line, 160, 1)
      }
    }),
  )
}

function buildingSilhouette(c: CanvasRenderingContext2D, index: number) {
  const x = index * 77 - 14
  const w = 31 + ((index * 29) % 51),
    h = 31 + ((index * 83) % 146)
  const base = 326 - h
  c.fillStyle = index % 2 ? '#141e2b' : '#192431'
  c.fillRect(x, base, w, h + 15)
  c.fillRect(x + w * 0.28, base - 8, w * 0.35, 12)
  for (let y = base + 15; y < 312; y += 13) {
    for (let px = x + 8; px < x + w - 5; px += 10) {
      const pattern = (px + y * 5 + index) % 7
      if (pattern > 2) {
        c.fillStyle = pattern === 6 ? '#a58f65' : '#465968'
        c.fillRect(px, y, 3, 5)
      }
    }
  }
}

export function cityBackdrop(at: Point, size: [number, number]) {
  return paintedPlane(
    size,
    at,
    paintedTexture([1024, 320], (c) => {
      const gradient = c.createLinearGradient(0, 0, 0, 320)
      gradient.addColorStop(0, '#111a2a')
      gradient.addColorStop(0.62, '#303f50')
      gradient.addColorStop(1, '#566270')
      c.fillStyle = gradient
      c.fillRect(0, 0, 1024, 320)
      for (let i = 0; i < 14; i++) buildingSilhouette(c, i)
    }),
  )
}
