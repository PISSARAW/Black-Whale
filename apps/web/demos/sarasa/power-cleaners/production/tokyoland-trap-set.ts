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
  mist.addColorStop(.50, '#545b89')
  mist.addColorStop(1, '#262641')
  ink.fillStyle = mist
  ink.fillRect(0, 0, canvas.width, canvas.height)
  ink.save()
  ink.translate(258, 3)
  ink.fillStyle = '#d1ac63'
  ink.shadowColor = '#f7d99c'
  ink.shadowBlur = 20
  ink.beginPath()
  ink.ellipse(0, 298, 49, 61, -.08, 0, Math.PI * 2)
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
  box(arch, 'mur de fond', [3.8, 3.22, .41], [0, 1.61, -.37], 0x50476b)
  box(arch, 'encadrement du miroir', [1.32, 2.43, .22], [0, 1.37, -.08], 0xb77c58, .08)
  const glass = new T.Mesh(
    new T.PlaneGeometry(1.07, 2.07),
    new T.MeshBasicMaterial({ map: mirrorGraphic(), color: 0xc6cfee }),
  )
  glass.position.set(0, 1.36, .051)
  arch.add(glass)
  for (const x of [-1.77, 1.77]) {
    box(arch, 'colonne du manège', [.23, 3.12, .43], [x, 1.56, .04], violet)
    for (let i = 0; i < 7; i++)
      oval(arch, 'ampoule du manège', [.04, .041, .047], [x, .42 + i * .38, .32], cream)
  }
  const lamp = new T.PointLight(0xb9c4ff, 6, 4)
  lamp.position.set(0, 1.62, .68)
  arch.add(lamp)
  return { glass, lamp }
}

function makePaint(parent: T.Group) {
  const paint = group('spirale de peinture', parent, [0, .027, 0])
  const circles = Array.from({ length: 4 }, (_, index) =>
    torus(paint, 'anneau de peinture', .32 + index * .23, .017 + index * .007,
      [0, .008 + .002 * index, 0], index % 2 ? 0xbf7feb : 0xe7a1fc, .1, .32),
  )
  for (const circle of circles) circle.rotation.x = -Math.PI / 2
  const gap = mesh(paint, 'ouverture irréelle', new T.CircleGeometry(1.1, 84), 0x121025, [0, .012, 0])
  gap.rotation.x = -Math.PI / 2
  const drops = Array.from({ length: 26 }, (_, index) =>
    oval(paint, 'tache lumineuse', [.028 + .016 * (index % 4), .011, .048],
      [0, .019, 0], index % 2 ? cyan : 0xde8ffa),
  )
  const light = new T.PointLight(0xc782ff, 0, 3.8)
  light.position.set(0, .32, 0)
  paint.add(light)
  return { paint, circles, gap, drops, light }
}

export function makeTrapSet(scene: T.Scene) {
  const root = group('allée des miroirs de Tokyoland', scene, [pitX, 0, pitZ])
  for (const side of [-1, 1]) {
    box(root, 'cloison de l’allée', [.14, 1.53, 3.87], [side * 1.54, .77, -.53], side < 0 ? 0x84648d : 0x977499)
    box(root, 'lisse', [.21, .11, 3.95], [side * 1.54, 1.51, -.53], cream)
    box(root, 'bord de scène bas', [.17, .24, 3.92], [side * 1.54, .17, -.53], 0x535475)
  }
  const glass = mirror(root)
  const floor = makePaint(root)
  const tint = new T.PointLight(0x9ca9f0, 7, 9)
  tint.position.set(.35, 3.1, .11)
  root.add(tint)
  return { root, glass, floor }
}

export function playPaint(set: ReturnType<typeof makeTrapSet>, time: number) {
  const { floor, glass } = set
  const { smoothstep } = T.MathUtils
  const spread = smoothstep(time, 11.02, 13.41)
  const open = smoothstep(time, 16.81, 18.17)
  const shimmer = .72 + .28 * Math.sin(time * 16)
  floor.paint.visible = spread > 0
  floor.gap.visible = open > 0
  floor.gap.scale.set(open, open, 1)
  floor.light.intensity = spread * (1.7 + 4.7 * open) * shimmer
  floor.circles.forEach((circle, index) => {
    const radius = smoothstep(spread, index * .10, .45 + index * .17)
    circle.scale.setScalar(Math.max(.015, radius * (1 + .07 * open * Math.sin(time * 8 + index))))
    circle.position.y = .016 + index * .002
  })
  floor.drops.forEach((drop, index) => {
    const angle = index * 2.4 - time * (.35 + .10 * open)
    const radius = spread * (.27 + index * .037) + open * .21
    drop.position.set(Math.cos(angle) * radius, .02 + open * .13 * shimmer, Math.sin(angle) * radius)
  })
  glass.lamp.intensity = 4.2 + 5.2 * shimmer * (1 - smoothstep(time, 9.4, 10.96))
  glass.glass.material.color.setScalar(.76 + .24 * shimmer)
}
