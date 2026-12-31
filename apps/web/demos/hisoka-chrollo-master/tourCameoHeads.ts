import * as T from 'three'
import { flat } from '../../src/lib/scenery/arena/set'
import { cameoHair, cameoSurface } from './tourCameoHair'
import type { Point } from '../../src/lib/scenery/arena/types'

export type Cameo = 'wing' | 'zushi' | 'gon' | 'mito'
export type CameoHead = Cameo | 'killua' | 'alluka' | 'goreinu' | 'abengane'
export type HeadSurface = (angle: number, y: number) => T.Vector3
type Profile = readonly [y: number, x: number, z: number, centre: number]
const shapes: Record<CameoHead, readonly Profile[]> = {
  wing: [
    [-0.191, 0.008, 0.015, 0.035],
    [-0.17, 0.064, 0.073, 0.028],
    [-0.125, 0.12, 0.116, 0.005],
    [-0.065, 0.149, 0.143, 0],
    [0.023, 0.152, 0.151, 0],
    [0.083, 0.154, 0.145, -0.005],
    [0.138, 0.14, 0.127, -0.01],
    [0.174, 0.099, 0.1, -0.015],
    [0.193, 0.003, 0.003, -0.012],
  ],
  zushi: [
    [-0.183, 0.006, 0.014, 0.032],
    [-0.166, 0.072, 0.076, 0.026],
    [-0.115, 0.124, 0.119, 0.007],
    [-0.063, 0.145, 0.143, 0],
    [0.012, 0.156, 0.154, 0],
    [0.071, 0.163, 0.149, -0.005],
    [0.127, 0.158, 0.136, -0.012],
    [0.173, 0.112, 0.104, -0.016],
    [0.19, 0.003, 0.003, -0.015],
  ],
  gon: [
    [-0.174, 0.006, 0.013, 0.044],
    [-0.156, 0.069, 0.083, 0.032],
    [-0.113, 0.126, 0.118, 0.008],
    [-0.051, 0.157, 0.142, 0],
    [0.022, 0.158, 0.153, 0],
    [0.087, 0.152, 0.147, -0.008],
    [0.144, 0.14, 0.127, -0.015],
    [0.177, 0.103, 0.096, -0.02],
    [0.193, 0.003, 0.003, -0.015],
  ],
  mito: [
    [-0.184, 0.006, 0.016, 0.045],
    [-0.161, 0.06, 0.076, 0.035],
    [-0.116, 0.111, 0.111, 0.015],
    [-0.057, 0.145, 0.139, 0.002],
    [0.022, 0.153, 0.151, 0],
    [0.086, 0.146, 0.146, -0.003],
    [0.134, 0.132, 0.125, -0.006],
    [0.172, 0.092, 0.093, -0.015],
    [0.19, 0.003, 0.003, -0.013],
  ],
  killua: [
    [-0.176, 0.006, 0.016, 0.037],
    [-0.145, 0.077, 0.093, 0.027],
    [-0.103, 0.123, 0.123, 0.012],
    [-0.05, 0.151, 0.146, 0],
    [0.023, 0.154, 0.156, 0],
    [0.082, 0.159, 0.149, -0.005],
    [0.136, 0.141, 0.129, -0.013],
    [0.176, 0.091, 0.092, -0.018],
    [0.192, 0.003, 0.003, -0.015],
  ],
  alluka: [
    [-0.174, 0.006, 0.015, 0.039],
    [-0.152, 0.061, 0.084, 0.03],
    [-0.107, 0.121, 0.121, 0.013],
    [-0.059, 0.151, 0.144, 0],
    [0.023, 0.158, 0.154, 0],
    [0.082, 0.156, 0.148, -0.004],
    [0.135, 0.14, 0.127, -0.011],
    [0.171, 0.1, 0.093, -0.014],
    [0.192, 0.003, 0.003, -0.018],
  ],
  goreinu: [
    [-0.19, 0.014, 0.013, 0.03],
    [-0.16, 0.102, 0.08, 0.027],
    [-0.104, 0.153, 0.124, 0.011],
    [-0.046, 0.164, 0.148, 0],
    [0.021, 0.156, 0.154, 0],
    [0.081, 0.146, 0.146, -0.003],
    [0.134, 0.135, 0.127, -0.01],
    [0.174, 0.102, 0.104, -0.01],
    [0.189, 0.003, 0.003, -0.012],
  ],
  abengane: [
    [-0.188, 0.006, 0.015, 0.035],
    [-0.167, 0.061, 0.077, 0.031],
    [-0.124, 0.113, 0.113, 0.013],
    [-0.062, 0.146, 0.137, 0],
    [0.017, 0.153, 0.151, 0],
    [0.079, 0.149, 0.143, -0.003],
    [0.135, 0.139, 0.128, -0.013],
    [0.176, 0.097, 0.097, -0.015],
    [0.192, 0.003, 0.003, -0.01],
  ],
}
const faces = {
  wing: {
    skin: 0xe4b89c,
    shade: 0xc38f79,
    eye: '#4b4240',
    brow: '#352c2b',
    ear: 0.85,
    eyeY: 236,
    eyeW: 0.88,
    eyeH: 0.69,
    eyeSet: 83,
    size: 1.04,
  },
  zushi: {
    skin: 0xda9f81,
    shade: 0xb97864,
    eye: '#623b2f',
    brow: '#513128',
    ear: 1.27,
    eyeY: 245,
    eyeW: 0.97,
    eyeH: 1.08,
    eyeSet: 86,
    size: 1.01,
  },
  gon: {
    skin: 0xe7b490,
    shade: 0xc98770,
    eye: '#79492e',
    brow: '#292720',
    ear: 1.06,
    eyeY: 242,
    eyeW: 1.12,
    eyeH: 1.29,
    eyeSet: 87,
    size: 1.08,
  },
  mito: {
    skin: 0xeabca2,
    shade: 0xc28775,
    eye: '#774a37',
    brow: '#673b31',
    ear: 0.79,
    eyeY: 243,
    eyeW: 0.98,
    eyeH: 1.08,
    eyeSet: 84,
    size: 1.05,
  },
  killua: {
    skin: 0xf0d4c3,
    shade: 0xc99180,
    eye: '#5e81ba',
    brow: '#8e818e',
    ear: 1.04,
    eyeY: 239,
    eyeW: 1.1,
    eyeH: 1.21,
    eyeSet: 89,
    size: 1.02,
  },
  alluka: {
    skin: 0xeed0bf,
    shade: 0xce9584,
    eye: '#697fac',
    brow: '#3d2c3d',
    ear: 0.94,
    eyeY: 245,
    eyeW: 1.06,
    eyeH: 1.25,
    eyeSet: 87,
    size: 1.01,
  },
  goreinu: {
    skin: 0xe2b494,
    shade: 0xbf876d,
    eye: '#513e32',
    brow: '#352828',
    ear: 1.17,
    eyeY: 238,
    eyeW: 0.92,
    eyeH: 1.07,
    eyeSet: 86,
    size: 1.07,
  },
  abengane: {
    skin: 0x986543,
    shade: 0x6c412e,
    eye: '#302526',
    brow: '#382824',
    ear: 1.04,
    eyeY: 241,
    eyeW: 0.94,
    eyeH: 0.87,
    eyeSet: 88,
    size: 1.05,
  },
} as const
const tau = Math.PI * 2,
  mid = 512

function skinAt(shape: readonly Profile[], angle: number, y: number) {
  const found = shape.findIndex(([height]) => height >= y)
  const i = found < 0 ? shape.length - 1 : Math.max(1, found)
  const [lo, hi] = [shape[i - 1], shape[i]]
  const t = T.MathUtils.clamp((y - lo[0]) / (hi[0] - lo[0]), 0, 1)
  const cosine = Math.cos(angle)
  const z = cosine > 0 ? Math.pow(cosine, 0.64) : cosine
  return new T.Vector3(
    Math.sin(angle) * T.MathUtils.lerp(lo[1], hi[1], t),
    y,
    z * T.MathUtils.lerp(lo[2], hi[2], t) + T.MathUtils.lerp(lo[3], hi[3], t),
  )
}

function ellipse(
  g: CanvasRenderingContext2D,
  shape: { at: [number, number]; rx: number; ry: number; colour: string },
) {
  g.beginPath()
  g.ellipse(...shape.at, shape.rx, shape.ry, 0, 0, tau)
  g.fillStyle = shape.colour
  g.fill()
}

function upperLid(g: CanvasRenderingContext2D) {
  g.moveTo(-44, 5)
  g.bezierCurveTo(-29, -25, 19, -37, 43, -5)
}

function paintEye(g: CanvasRenderingContext2D, who: CameoHead, side: number) {
  const f = faces[who]
  g.save()
  g.translate(mid + side * f.eyeSet, f.eyeY)
  g.scale(side * f.eyeW, f.eyeH)
  g.rotate(who === 'zushi' || who === 'killua' ? -0.15 : who === 'mito' ? -0.07 : 0.012)
  g.beginPath()
  upperLid(g)
  g.bezierCurveTo(43, 15, 24, 30, 2, 30)
  g.bezierCurveTo(-20, 31, -37, 19, -44, 5)
  g.closePath()
  g.fillStyle = '#f9ede2'
  g.fill()
  g.save()
  g.clip()
  const iris = who === 'wing' ? 17 : 23
  ellipse(g, { at: [2, 2], rx: iris, ry: 27, colour: '#2b211f' })
  ellipse(g, { at: [2, 5], rx: iris - 3, ry: 22, colour: f.eye })
  ellipse(g, { at: [1, 0], rx: 12, ry: 19, colour: '#201d20' })
  ellipse(g, { at: [-5, -10], rx: 5.8, ry: 7.8, colour: '#fff6e8' })
  if (who !== 'wing') ellipse(g, { at: [12, 14], rx: 3.3, ry: 4.5, colour: '#e0bd9b' })
  g.restore()
  g.strokeStyle = '#352827'
  g.lineWidth = who === 'wing' ? 4.5 : 5.9
  g.beginPath()
  upperLid(g)
  g.stroke()
  g.strokeStyle = '#745044'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(-34, 17)
  g.quadraticCurveTo(8, 44, 37, 10)
  g.stroke()
  g.restore()
}

function paintBrow(g: CanvasRenderingContext2D, who: CameoHead, side: number) {
  const f = faces[who]
  g.save()
  g.translate(mid + side * (f.eyeSet - 2), who === 'zushi' ? 194 : who === 'wing' ? 193 : 188)
  g.scale(side, 1)
  g.beginPath()
  if (who === 'zushi' || who === 'goreinu') {
    g.moveTo(-39, 12)
    g.quadraticCurveTo(-8, -9, 34, -27)
    g.lineTo(47, -20)
    g.lineTo(36, -4)
    g.quadraticCurveTo(0, 7, -31, 30)
  } else {
    g.moveTo(-42, 14)
    g.quadraticCurveTo(-5, -17, 40, -3)
    g.lineTo(46, 4)
    g.quadraticCurveTo(0, -5, -37, 21)
  }
  g.closePath()
  g.fillStyle = f.brow
  g.fill()
  g.restore()
}

function paintSkin(who: CameoHead) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const g = canvas.getContext('2d')!,
    f = faces[who]
  const tint = g.createLinearGradient(0, 0, 0, 512)
  tint.addColorStop(0, '#' + new T.Color(f.skin).lerp(new T.Color(0xffe6c6), 0.25).getHexString())
  tint.addColorStop(0.64, '#' + new T.Color(f.skin).getHexString())
  tint.addColorStop(1, '#' + new T.Color(f.shade).getHexString())
  g.fillStyle = tint
  g.fillRect(0, 0, 1024, 512)
  for (const side of [-1, 1]) {
    paintBrow(g, who, side)
    paintEye(g, who, side)
  }
  g.strokeStyle = '#' + new T.Color(f.shade).getHexString()
  g.lineWidth = 3.5
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(500, 312)
  g.quadraticCurveTo(510, 321, 522, 312)
  g.stroke()
  g.strokeStyle = who === 'mito' ? '#844e4f' : '#593b36'
  g.lineWidth = who === 'wing' ? 3.4 : 4.3
  const width = who === 'wing' ? 37 : who === 'zushi' ? 28 : 33
  g.beginPath()
  g.moveTo(mid - width, 369)
  g.quadraticCurveTo(mid, who === 'zushi' ? 355 : 378, mid + width, 367)
  g.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

function ellipsoid(parent: T.Object3D, s: { at: Point; size: Point; colour: number }) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 20, 12), flat(s.colour))
  mesh.position.set(...s.at)
  mesh.scale.set(...s.size)
  parent.add(mesh)
}

function headDetails(head: T.Object3D, who: CameoHead, skin: HeadSurface) {
  const f = faces[who]
  for (const side of [-1, 1]) {
    const x = side * (who === 'zushi' ? 0.157 : 0.145)
    ellipsoid(head, {
      at: [x, -0.032, -0.004],
      size: [0.029 * f.ear, 0.047 * f.ear, 0.027],
      colour: f.skin,
    })
    ellipsoid(head, {
      at: [x + side * 0.007, -0.036, 0.013],
      size: [0.014 * f.ear, 0.031 * f.ear, 0.015],
      colour: f.shade,
    })
  }
  const tip = skin(0, -0.038),
    long = who === 'wing' || who === 'mito'
  ellipsoid(head, {
    at: [0, tip.y, tip.z - 0.003],
    size: [0.013, long ? 0.023 : 0.014, long ? 0.02 : 0.012],
    colour: f.skin,
  })
}

function spectacles(head: T.Object3D) {
  const lens = [
    [0.021, 0.055],
    [0.056, 0.065],
    [0.118, 0.062],
    [0.143, 0.044],
    [0.139, -0.01],
    [0.115, -0.042],
    [0.054, -0.043],
    [0.03, -0.024],
    [0.021, 0.006],
  ]
  for (const side of [-1, 1]) {
    const points = lens.map(([x, y]) => new T.Vector3(x * side, y, 0.177 - 1.05 * x * x))
    head.add(
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 42, 0.0033, 6, true),
        flat(0x5b5550),
      ),
    )
    head.add(
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(points.slice(0, 4)), 14, 0.0022, 6, false),
        flat(0xe4d8c8),
      ),
    )
    const arm = new T.CatmullRomCurve3([
      points[3],
      new T.Vector3(side * 0.154, 0.044, 0.126),
      new T.Vector3(side * 0.157, 0.041, 0.018),
    ])
    head.add(new T.Mesh(new T.TubeGeometry(arm, 13, 0.0027, 6, false), flat(0x5b5550)))
  }
  const bridge = new T.CatmullRomCurve3([
    new T.Vector3(-0.022, 0.032, 0.175),
    new T.Vector3(0, 0.044, 0.179),
    new T.Vector3(0.022, 0.032, 0.175),
  ])
  head.add(new T.Mesh(new T.TubeGeometry(bridge, 12, 0.003, 6, false), flat(0x5b5550)))
}

function speechMouth(head: T.Object3D, skin: HeadSurface, y: number) {
  const mouth = new T.Mesh(new T.CircleGeometry(1, 28).scale(0.025, 0.013, 1), flat(0x543039))
  mouth.position.copy(skin(0, y)).z += 0.0038
  mouth.name = 'cameo-mouth'
  mouth.visible = false
  head.add(mouth)
}

export function dressCameoHead(head: T.Object3D, who: CameoHead) {
  head.clear()
  head.scale.multiplyScalar(faces[who].size)
  head.position.y -= who === 'wing' || who === 'mito' ? 0.071 : 0.057
  const shape = shapes[who],
    bottom = shape[0][0],
    top = shape.at(-1)![0]
  const skin: HeadSurface = (angle, y) => skinAt(shape, angle, y)
  const skull = cameoSurface({
    around: 96,
    height: 58,
    point: (u, v) => skin((u - 0.5) * tau, T.MathUtils.lerp(bottom, top, v)),
  })
  head.add(new T.Mesh(skull, new T.MeshBasicMaterial({ map: paintSkin(who), side: T.DoubleSide })))
  headDetails(head, who, skin)
  cameoHair(head, { who, skin, top })
  speechMouth(head, skin, T.MathUtils.lerp(bottom, top, 1 - 369 / 512))
  if (who === 'wing') spectacles(head)
}
