import * as T from 'three'
import { box, group, mesh, oval, torus } from '../models/geometry'

export const pitX = 7.25
export const pitZ = 1.24
const violet = 0x684a92
const cream = 0xfdd8a2
const cyan = 0x93dfee

function mirrorGraphic() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 768
  const ink = canvas.getContext('2d')!
  const mist = ink.createLinearGradient(0, 0, 512, 768)
  mist.addColorStop(0, '#322f64')
  mist.addColorStop(0.5, '#545b89')
  mist.addColorStop(1, '#262641')
  ink.fillStyle = mist
  ink.fillRect(0, 0, canvas.width, canvas.height)
  ink.save()
  ink.translate(258, 3)
  ink.fillStyle = '#d1ac63'
  ink.shadowColor = '#f7d99c'
  ink.shadowBlur = 20
  ink.beginPath()
  ink.ellipse(0, 298, 49, 61, -0.08, 0, Math.PI * 2)
  ink.fill()
  ink.beginPath()
  ink.moveTo(-92, 560)
  ink.quadraticCurveTo(-111, 382, -43, 372)
  ink.quadraticCurveTo(10, 359, 54, 380)
  ink.quadraticCurveTo(94, 400, 100, 560)
  ink.quadraticCurveTo(0, 577, -92, 560)
  ink.fill()
  ink.restore()
  ink.fillStyle = '#dcf8ff52'
  ink.beginPath()
  ink.moveTo(0, 520)
  ink.lineTo(512, 174)
  ink.lineTo(512, 237)
  ink.lineTo(0, 585)
  ink.fill()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function mirror(parent: T.Group) {
  const arch = group('miroir truqué de l’attraction', parent, [0, 0, -2.04])
  box(arch, 'mur de fond', { size: [3.8, 3.22, 0.41], at: [0, 1.61, -0.37], color: 0x50476b })
  box(arch, 'encadrement du miroir', {
    size: [1.32, 2.43, 0.22],
    at: [0, 1.37, -0.08],
    color: 0xb77c58,
    radius: 0.08,
  })
  const glass = new T.Mesh(
    new T.PlaneGeometry(1.07, 2.07),
    new T.MeshBasicMaterial({ map: mirrorGraphic(), color: 0xc6cfee }),
  )
  glass.position.set(0, 1.36, 0.051)
  arch.add(glass)
  for (const x of [-1.77, 1.77]) {
    box(arch, 'colonne du manège', { size: [0.23, 3.12, 0.43], at: [x, 1.56, 0.04], color: violet })
    for (let i = 0; i < 7; i++)
      oval(arch, 'ampoule du manège', {
        radii: [0.04, 0.041, 0.047],
        at: [x, 0.42 + i * 0.38, 0.32],
        color: cream,
      })
  }
  const lamp = new T.PointLight(0xb9c4ff, 6, 4)
  lamp.position.set(0, 1.62, 0.68)
  arch.add(lamp)
  return { glass, lamp }
}

function makePaint(parent: T.Group) {
  const paint = group('spirale de peinture', parent, [0, 0.027, 0])
  const circles = Array.from({ length: 4 }, (_, index) =>
    torus(paint, 'anneau de peinture', {
      major: 0.32 + index * 0.23,
      minor: 0.017 + index * 0.007,
      at: [0, 0.008 + 0.002 * index, 0],
      color: index % 2 ? 0xbf7feb : 0xe7a1fc,
      metal: 0.1,
      glow: 0.32,
    }),
  )
  for (const circle of circles) circle.rotation.x = -Math.PI / 2
  const gap = mesh(paint, 'ouverture irréelle', {
    geometry: new T.CircleGeometry(1.1, 84),
    color: 0x121025,
    at: [0, 0.012, 0],
  })
  gap.rotation.x = -Math.PI / 2
  const drops = Array.from({ length: 26 }, (_, index) =>
    oval(paint, 'tache lumineuse', {
      radii: [0.028 + 0.016 * (index % 4), 0.011, 0.048],
      at: [0, 0.019, 0],
      color: index % 2 ? cyan : 0xde8ffa,
    }),
  )
  const light = new T.PointLight(0xc782ff, 0, 3.8)
  light.position.set(0, 0.32, 0)
  paint.add(light)
  return { paint, circles, gap, drops, light }
}

export function makeTrapSet(scene: T.Scene) {
  const root = group('allée des miroirs de Tokyoland', scene, [pitX, 0, pitZ])
  for (const side of [-1, 1]) {
    box(root, 'cloison de l’allée', {
      size: [0.14, 1.53, 3.87],
      at: [side * 1.54, 0.77, -0.53],
      color: side < 0 ? 0x84648d : 0x977499,
    })
    box(root, 'lisse', { size: [0.21, 0.11, 3.95], at: [side * 1.54, 1.51, -0.53], color: cream })
    box(root, 'bord de scène bas', {
      size: [0.17, 0.24, 3.92],
      at: [side * 1.54, 0.17, -0.53],
      color: 0x535475,
    })
  }
  const glass = mirror(root)
  const floor = makePaint(root)
  const tint = new T.PointLight(0x9ca9f0, 7, 9)
  tint.position.set(0.35, 3.1, 0.11)
  root.add(tint)
  return { root, glass, floor }
}

export function playPaint(set: ReturnType<typeof makeTrapSet>, time: number) {
  const { floor, glass } = set
  const { smoothstep } = T.MathUtils
  const spread = smoothstep(time, 11.02, 13.41)
  const open = smoothstep(time, 16.81, 18.17)
  const shimmer = 0.72 + 0.28 * Math.sin(time * 16)
  floor.paint.visible = spread > 0
  floor.gap.visible = open > 0
  floor.gap.scale.set(open, open, 1)
  floor.light.intensity = spread * (1.7 + 4.7 * open) * shimmer
  floor.circles.forEach((circle, index) => {
    const radius = smoothstep(spread, index * 0.1, 0.45 + index * 0.17)
    circle.scale.setScalar(Math.max(0.015, radius * (1 + 0.07 * open * Math.sin(time * 8 + index))))
    circle.position.y = 0.016 + index * 0.002
  })
  floor.drops.forEach((drop, index) => {
    const angle = index * 2.4 - time * (0.35 + 0.1 * open)
    const radius = spread * (0.27 + index * 0.037) + open * 0.21
    drop.position.set(
      Math.cos(angle) * radius,
      0.02 + open * 0.13 * shimmer,
      Math.sin(angle) * radius,
    )
  })
  glass.lamp.intensity = 4.2 + 5.2 * shimmer * (1 - smoothstep(time, 9.4, 10.96))
  glass.glass.material.color.setScalar(0.76 + 0.24 * shimmer)
}
