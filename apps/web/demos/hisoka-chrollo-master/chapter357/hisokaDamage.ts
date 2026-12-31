import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '@black-whale/clash/gumProsthesisAppearance'
import type { makeFilmFigure } from '../filmCast'
import type { appearanceAt, textureAt } from './powerTiming'
import { costumeDamage, jaw, textureWipe } from './hisokaCostumeDamage'

export type Built = ReturnType<typeof makeFilmFigure>

type Rect = readonly [x: number, y: number, width: number, height: number]

export type Point = readonly [number, number]

export type Paint = (ctx: CanvasRenderingContext2D) => void

const size = 320

const maps = new Map<string, T.CanvasTexture>()

const shapes = new Map<string, T.BufferGeometry>()

function texture(name: string, paint: Paint) {
  const saved = maps.get(name)
  if (saved) return saved
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.scale(size, size)
  paint(ctx)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  maps.set(name, map)
  return map
}

function surface(node: T.Object3D, bounds: Rect, targets: T.Object3D[]) {
  const [x, y, width, height] = bounds
  const geometry = new T.PlaneGeometry(width, height, 32, 32).translate(x, y, 0)
  const vertex = geometry.getAttribute('position')
  const ray = new T.Raycaster()
  const front = new T.Vector3()
  const hit = new Uint8Array(vertex.count)
  node.updateWorldMatrix(true, true)
  const axis = new T.Vector3(0, 0, -1).transformDirection(node.matrixWorld)
  for (let i = 0; i < vertex.count; i++) {
    front.fromBufferAttribute(vertex, i).z = 0.6
    ray.set(node.localToWorld(front), axis)
    const closest = ray.intersectObjects(targets, false)[0]
    if (!closest) continue
    const local = node.worldToLocal(closest.point)
    vertex.setZ(i, local.z + 0.0045)
    hit[i] = 1
  }
  const indices = geometry.index!.array
  const covered: number[] = []
  for (let n = 0; n < indices.length; n += 3) {
    const [a, b, c] = [indices[n], indices[n + 1], indices[n + 2]]
    if (hit[a] && hit[b] && hit[c]) covered.push(a, b, c)
  }
  geometry.setIndex(covered)
  return geometry
}

export function meshes(node: T.Object3D, filter: (child: T.Mesh) => boolean = () => true) {
  const targets: T.Mesh[] = []
  node.traverse((child) => {
    const mesh = child as T.Mesh
    if (mesh.isMesh && (mesh.material as T.Material).side !== T.BackSide && filter(mesh))
      targets.push(mesh)
  })
  return targets
}

export function overlay(
  node: T.Object3D,
  options: { name: string; bounds: Rect; targets: T.Object3D[]; paint: Paint },
) {
  const { name, bounds, targets, paint } = options
  const geometry = shapes.get(name) ?? surface(node, bounds, targets)
  shapes.set(name, geometry)
  const material = new T.MeshBasicMaterial({
    map: texture(name, paint),
    transparent: true,
    alphaTest: 0.019,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: T.DoubleSide,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = name
  mesh.renderOrder = 8
  node.add(mesh)
  return mesh
}

export function fill(ctx: CanvasRenderingContext2D, points: Point[], colour: string) {
  ctx.beginPath()
  points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
}

export function grain(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < 1000; i++) {
    const x = ((i * 503 + i * i * 7) % 997) / 997
    const y = ((i * 293 + i * i * 31) % 991) / 991
    ctx.fillStyle = i % 4 ? '#170f19a0' : '#dbc1b25b'
    ctx.fillRect(x, y, 0.002 + (i % 7) * 0.0009, 0.004 + (i % 19) * 0.0017)
  }
  ctx.restore()
}

export function bruising(ctx: CanvasRenderingContext2D, centre: Point, radius: number) {
  const gradient = ctx.createRadialGradient(...centre, 0, ...centre, radius)
  gradient.addColorStop(0, '#393042cb')
  gradient.addColorStop(0.46, '#59414e91')
  gradient.addColorStop(0.72, '#72505d53')
  gradient.addColorStop(1, '#94616a00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1, 1)
}

function face(ctx: CanvasRenderingContext2D) {
  bruising(ctx, [0.3, 0.59], 0.43)
  bruising(ctx, [0.77, 0.6], 0.32)
  bruising(ctx, [0.45, 0.33], 0.23)
  fill(
    ctx,
    [
      [0.07, 0.38],
      [0.14, 0.4],
      [0.19, 0.47],
      [0.27, 0.44],
      [0.32, 0.49],
      [0.37, 0.48],
      [0.35, 0.57],
      [0.49, 0.605],
      [0.48, 0.65],
      [0.39, 0.64],
      [0.35, 0.7],
      [0.32, 0.68],
      [0.34, 0.78],
      [0.3, 0.77],
      [0.26, 0.72],
      [0.18, 0.75],
      [0.2, 0.66],
      [0.1, 0.63],
      [0.145, 0.59],
      [0.09, 0.55],
    ],
    '#57313cc9',
  )
  fill(
    ctx,
    [
      [0.13, 0.49],
      [0.2, 0.51],
      [0.27, 0.48],
      [0.33, 0.55],
      [0.29, 0.57],
      [0.35, 0.64],
      [0.29, 0.65],
      [0.27, 0.72],
      [0.24, 0.66],
      [0.2, 0.67],
      [0.17, 0.58],
    ],
    '#351e2bd9',
  )
  fill(
    ctx,
    [
      [0.57, 0.54],
      [0.65, 0.5],
      [0.68, 0.51],
      [0.75, 0.46],
      [0.8, 0.5],
      [0.86, 0.46],
      [0.9, 0.56],
      [0.86, 0.58],
      [0.89, 0.66],
      [0.79, 0.64],
      [0.71, 0.72],
      [0.69, 0.68],
      [0.64, 0.73],
      [0.62, 0.61],
    ],
    '#653741be',
  )
  fill(
    ctx,
    [
      [0.55, 0.56],
      [0.59, 0.53],
      [0.69, 0.54],
      [0.66, 0.61],
      [0.62, 0.6],
      [0.59, 0.65],
      [0.55, 0.62],
    ],
    '#311d27e8',
  )
  fill(
    ctx,
    [
      [0.35, 0.24],
      [0.45, 0.27],
      [0.49, 0.23],
      [0.55, 0.28],
      [0.49, 0.31],
      [0.46, 0.35],
      [0.42, 0.32],
    ],
    '#5937449e',
  )
  fill(
    ctx,
    [
      [0.45, 0.575],
      [0.47, 0.49],
      [0.5, 0.475],
      [0.54, 0.51],
      [0.55, 0.56],
      [0.58, 0.627],
      [0.54, 0.66],
      [0.5, 0.63],
      [0.46, 0.644],
      [0.431, 0.614],
    ],
    '#5d3544',
  )
  fill(
    ctx,
    [
      [0.45, 0.605],
      [0.476, 0.538],
      [0.503, 0.514],
      [0.534, 0.557],
      [0.55, 0.624],
      [0.525, 0.637],
      [0.493, 0.613],
      [0.464, 0.629],
    ],
    '#291c27',
  )
  fill(
    ctx,
    [
      [0.47, 0.83],
      [0.57, 0.78],
      [0.6, 0.84],
      [0.67, 0.82],
      [0.63, 0.93],
      [0.57, 0.89],
      [0.53, 0.92],
    ],
    '#683948cd',
  )
  ctx.strokeStyle = '#a8756e9d'
  ctx.lineWidth = 0.012
  for (const path of [
    [
      [0.15, 0.48],
      [0.25, 0.52],
      [0.34, 0.5],
    ],
    [
      [0.69, 0.6],
      [0.75, 0.53],
      [0.83, 0.55],
    ],
    [
      [0.32, 0.73],
      [0.38, 0.68],
      [0.39, 0.63],
    ],
    [
      [0.58, 0.88],
      [0.62, 0.83],
    ],
  ]) {
    ctx.beginPath()
    path.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.stroke()
  }
  grain(ctx)
}

function neck(ctx: CanvasRenderingContext2D) {
  const edge: Point[] = [
    [0, 0.08],
    [0.13, 0.12],
    [0.2, 0.02],
    [0.28, 0.16],
    [0.37, 0.09],
    [0.44, 0.17],
    [0.57, 0.05],
    [0.65, 0.14],
    [0.72, 0.03],
    [0.82, 0.15],
    [0.94, 0.08],
    [1, 0.29],
    [0.96, 0.57],
    [0.86, 0.4],
    [0.79, 0.71],
    [0.72, 0.65],
    [0.63, 0.92],
    [0.57, 0.82],
    [0.52, 1],
    [0.43, 0.83],
    [0.3, 0.94],
    [0.25, 0.72],
    [0.15, 0.81],
    [0.12, 0.58],
    [0, 0.51],
  ]
  fill(ctx, edge, '#6b4149')
  fill(
    ctx,
    [
      [0, 0.36],
      [0.16, 0.21],
      [0.24, 0.29],
      [0.35, 0.15],
      [0.45, 0.26],
      [0.57, 0.19],
      [0.71, 0.17],
      [0.88, 0.34],
      [1, 0.25],
      [0.91, 0.44],
      [0.77, 0.49],
      [0.68, 0.62],
      [0.61, 0.56],
      [0.52, 0.83],
      [0.43, 0.62],
      [0.32, 0.75],
      [0.24, 0.56],
      [0.15, 0.57],
    ],
    '#36222b',
  )
  fill(
    ctx,
    [
      [0.14, 0.43],
      [0.29, 0.34],
      [0.39, 0.39],
      [0.49, 0.28],
      [0.63, 0.36],
      [0.78, 0.25],
      [0.72, 0.42],
      [0.62, 0.49],
      [0.54, 0.41],
      [0.4, 0.57],
      [0.33, 0.52],
      [0.24, 0.6],
    ],
    '#794a51',
  )
  grain(ctx)
}

const pink = `#${GUM_PROSTHESIS_COLOUR.toString(16).padStart(6, '0')}`

const gumNeck: Paint = (ctx) => {
  neck(ctx)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = pink
  ctx.fillRect(0, 0, 1, 1)
}

const gumFace: Paint = (ctx) => {
  face(ctx)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = pink
  ctx.fillRect(0, 0, 1, 1)
}

export function damagePresentation(built: Built) {
  const { rig } = built
  const faceBounds: Rect = [0, -0.046, 0.33, 0.281]
  const skin = meshes(rig.head.getObjectByName('manga-face')!)
  const faceDecal = overlay(rig.head, {
    name: 'face-injuries',
    bounds: faceBounds,
    targets: skin,
    paint: face,
  })
  const faceSupport = overlay(rig.head, {
    name: 'facial-rubber',
    bounds: faceBounds,
    targets: skin,
    paint: gumFace,
  })
  const nasalBridge = rig.head.getObjectByName('face-relief')!
  const throat = rig.figure.getObjectByName('manga-neck')!
  const throatBounds: Rect = [0, -0.011, 0.174, 0.162]
  const throatSkin = meshes(throat)
  const throatDecal = overlay(throat, {
    name: 'throat-injury',
    bounds: throatBounds,
    targets: throatSkin,
    paint: neck,
  })
  const throatSupport = overlay(throat, {
    name: 'throat-rubber',
    bounds: throatBounds,
    targets: throatSkin,
    paint: gumNeck,
  })
  const chestDecal = overlay(rig.torso, {
    name: 'open-collar-injury',
    bounds: [0, 0.394, 0.211, 0.179],
    targets: meshes(rig.torso),
    paint: neck,
  })
  const collarSupport = new T.Mesh(chestDecal.geometry, chestDecal.material.clone())
  collarSupport.material.map = texture('collar-rubber', gumNeck)
  collarSupport.renderOrder = chestDecal.renderOrder
  rig.torso.add(collarSupport)
  const mouth = rig.head.getObjectByName('face-mouth')!
  const teeth = new T.Mesh(
    new T.PlaneGeometry(0.085, 0.038),
    new T.MeshBasicMaterial({
      map: texture('damaged-mouth', jaw),
      transparent: true,
      alphaTest: 0.025,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  teeth.position.set(-0.006, -0.001, 0.014)
  teeth.rotation.z = -0.18
  teeth.renderOrder = 9
  mouth.add(teeth)
  const clothing = costumeDamage(rig)
  const makeup = rig.head.children.filter((node) => node.name === 'film-cheek-mark')
  const rubber = [
    { mesh: faceSupport, part: 'face' as const, wipe: textureWipe(faceSupport.material) },
    { mesh: throatSupport, part: 'neck' as const, wipe: textureWipe(throatSupport.material) },
    { mesh: collarSupport, part: 'neck' as const, wipe: textureWipe(collarSupport.material) },
  ]
  rubber.forEach(({ mesh }) => {
    mesh.userData.gumSupportId = '357-hisoka-rubber-support'
  })
  return (
    state: ReturnType<typeof appearanceAt>,
    texture: ReturnType<typeof textureAt>,
    scorched = true,
  ) => {
    clothing.forEach((mesh) => {
      mesh.visible = scorched
    })
    const severity = 1 - state.growth
    for (const mesh of [faceDecal, throatDecal, chestDecal, teeth]) {
      mesh.material.opacity = severity
      mesh.visible = severity > 0.005
    }
    for (const { mesh, part, wipe } of rubber) {
      wipe.value = texture[part]
      mesh.material.opacity = state.growth
      mesh.visible = state.growth > 0.005 && wipe.value < 0.999
    }
    const relief = T.MathUtils.smoothstep(texture.face, 0.46, 0.77)
    nasalBridge.scale.z = 0.69 + 0.31 * relief
    nasalBridge.position.z = 0.046 * (1 - relief)
    nasalBridge.visible = relief > 0.003
    makeup.forEach((mark) => {
      mark.visible = texture.face >= 0.91
    })
  }
}
