import * as T from 'three'
import { group } from '../models/geometry'

export const canyonX = -28
export const summitZ = -7.52
export const summitY = 7.24
const rockPalette = [0xae8473, 0xbd927a, 0xad8270, 0xb78c75, 0xa57b6b, 0xb58973]
const { lerp } = T.MathUtils

function cliffPoint(column: number, row: number) {
  const x = (column - 16) * 0.93 + 0.13 * Math.sin(column * 6.14 + row * 3.9)
  const ridge = summitY + 0.35 * Math.sin(x * 1.07) + 0.43 * Math.sin(x * 0.58) ** 2
  const height = row / 7
  const sheer = 0.24 * Math.sin(column * 8.53 + row * 2.94) + 0.44 * Math.sin(column * 3.75)
  return [
    x,
    ridge * height,
    lerp(-3.58, summitZ, height ** 0.72) + sheer * Math.sin(height * Math.PI),
  ] as const
}

function escarpment(root: T.Group) {
  const coords: number[] = []
  const colors: number[] = []
  const tint = new T.Color()
  function triangle(
    points: readonly (readonly number[])[],
    column: number,
    { row, side }: { row: number; side: number },
  ) {
    tint.setHex(rockPalette[column % rockPalette.length])
    tint.multiplyScalar(
      0.91 + (0.14 * row) / 7 + 0.038 * side + 0.038 * Math.sin(row * 2.25 + column),
    )
    for (const point of points) {
      coords.push(...point)
      colors.push(tint.r, tint.g, tint.b)
    }
  }
  for (let column = 0; column < 32; column++) {
    for (let row = 0; row < 7; row++) {
      const a = cliffPoint(column, row)
      const b = cliffPoint(column + 1, row)
      const c = cliffPoint(column + 1, row + 1)
      const d = cliffPoint(column, row + 1)
      triangle([a, b, d], column, { row, side: 0 })
      triangle([b, c, d], column, { row, side: 1 })
    }
    const a = cliffPoint(column, 7)
    const b = cliffPoint(column + 1, 7)
    const c = [b[0], b[1] + 0.24, summitZ - 3.3]
    const d = [a[0], a[1] + 0.24, summitZ - 3.3]
    triangle([a, b, d], column, { row: 7, side: 0 })
    triangle([b, c, d], column, { row: 7, side: 1 })
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const stone = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.88,
    side: T.DoubleSide,
  })
  root.add(new T.Mesh(geo, stone))
}

function glowMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const brush = canvas.getContext('2d')!
  const bloom = brush.createRadialGradient(256, 256, 0, 256, 256, 249)
  bloom.addColorStop(0, '#fff5dbff')
  bloom.addColorStop(0.15, '#ffe7b0dc')
  bloom.addColorStop(0.43, '#ffcea873')
  bloom.addColorStop(1, '#ffc69100')
  brush.fillStyle = bloom
  brush.fillRect(0, 0, 512, 512)
  for (let index = 0; index < 38; index++) {
    const angle = (index * Math.PI) / 19 + 0.025 * Math.sin(242 * index)
    const tip = 0.55 + 0.22 * Math.sin(index * 3.12)
    brush.fillStyle = '#fff2d74c'
    brush.beginPath()
    brush.moveTo(256, 256)
    brush.lineTo(256 + Math.cos(angle) * 233 * tip, 256 + Math.sin(angle) * 233 * tip)
    brush.lineTo(256 + Math.cos(angle + 0.015) * 244, 256 + Math.sin(angle + 0.015) * 244)
    brush.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function backlight(root: T.Group) {
  const glow = new T.Sprite(
    new T.SpriteMaterial({ map: glowMap(), transparent: true, depthWrite: false }),
  )
  glow.position.set(0.12, 9.6, -11.2)
  glow.scale.set(10.3, 10.3, 1)
  root.add(glow)
  const rim = new T.DirectionalLight(0xffc48a, 2.25)
  rim.position.set(-1.6, 8.7, -6.4)
  root.add(rim, rim.target)
}

function scree(root: T.Group) {
  const surface = new T.Mesh(
    new T.PlaneGeometry(73, 72),
    new T.MeshStandardMaterial({ color: 0xb38b76, roughness: 0.98 }),
  )
  surface.rotation.x = -Math.PI / 2
  surface.position.set(0, 0.008, 10.1)
  root.add(surface)
  const stone = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: 0xb38770, roughness: 1 }),
    158,
  )
  const seed = new T.Object3D()
  const tint = new T.Color()
  for (let index = 0; index < stone.count; index++) {
    const r = (index * 0.6180339) % 1
    const z = -4.08 + ((index * 0.82719) % 1) * 21
    const width = Math.abs(r - 0.5) * 2
    const x = (r < 0.5 ? -1 : 1) * (1.55 + width ** 0.74 * 11.6)
    const height = 0.02 + ((index * 0.731) % 1) ** 3 * 0.37
    seed.position.set(x, height * 0.32, z)
    seed.rotation.set(0.33, index * 2.39, 0.16 + 0.6 * r)
    seed.scale.set(height * 1.64, height, height * 1.18)
    seed.updateMatrix()
    stone.setMatrixAt(index, seed.matrix)
    stone.setColorAt(index, tint.setScalar(0.6 + ((index * 0.31837) % 1) * 0.39))
  }
  root.add(stone)
}

function distantRock(root: T.Group) {
  const colour = new T.MeshStandardMaterial({ color: 0xb58779, flatShading: true, roughness: 0.96 })
  for (let index = 0; index < 17; index++) {
    const side = index < 8 ? -1 : 1
    const width = 2.7 + 0.8 * Math.sin(index * 16.7)
    const peak = 1.22 + ((index * 7) % 11) * 0.31
    const rock = new T.Mesh(new T.IcosahedronGeometry(1, 0), colour)
    rock.position.set(side * (6.2 + (index % 8) * 2.81), peak * 0.22, 16.1 + (index % 4) * 1.43)
    rock.scale.set(width, peak, 1.5 + 0.31 * (index % 4))
    rock.rotation.y = index * 0.93
    root.add(rock)
  }
}

export function makeCliffSet(scene: T.Scene) {
  const root = group('falaise de Graffino', scene, [canyonX, 0, 0])
  escarpment(root)
  scree(root)
  distantRock(root)
  backlight(root)
  root.visible = false
  return root
}
