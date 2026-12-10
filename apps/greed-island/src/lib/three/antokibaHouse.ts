import { storeAtlasHouse } from './atlasHouseRegistry'
import type { Group } from 'three'
import type { Form, Place, Vector } from './antokibaMesh'

type HouseContext = { model: Group; place: Place; onTerrain: boolean; towerOnly: boolean }

const timber = '#65433d'
const limestone = '#c9b8a0'
const roofs = ['#824b40', '#9c584b', '#70534c', '#a76452']
const walls = ['#d7ad6d', '#ca9d91', '#ddc3a0', '#97a18a', '#c9a570']

export function addAntokibaHouse(
  { model, place, onTerrain, towerOnly }: HouseContext,
  {
    x,
    z,
    width,
    depth,
    height,
    tone,
    angle = 0,
    shop = false,
  }: {
    x: number
    z: number
    width: number
    depth: number
    height: number
    tone: number
    angle?: number
    shop?: boolean
  },
) {
  const roof = roofs[tone % roofs.length]
  const wall = walls[tone % walls.length]
  if (
    onTerrain &&
    !towerOnly &&
    storeAtlasHouse(model, {
      at: [x, z],
      size: [width, height, depth],
      wall,
      roof,
      yaw: angle,
      floors: height >= 4.65 ? 2 : 1,
      use: shop ? 'shop' : 'home',
    })
  )
    return
  const sine = Math.sin(angle)
  const cosine = Math.cos(angle)
  function part({
    form,
    point,
    dimensions,
    color,
    tilt = 0,
  }: {
    form: Form
    point: Vector
    dimensions: Vector
    color: string
    tilt?: number
  }) {
    const [px, y, pz] = point
    place({
      form,
      position: [x + px * cosine + pz * sine, y, z + pz * cosine - px * sine],
      scale: dimensions,
      color,
      rotation: [0, angle, tilt],
    })
  }
  const front = depth / 2 + 0.035
  const rise = width * 0.35
  const pitch = Math.atan2(rise, width / 2)
  const slope = Math.hypot(rise, width / 2)

  part({
    form: 'block',
    point: [0, height / 2, 0],
    dimensions: [width, height, depth],
    color: wall,
  })
  part({
    form: 'block',
    point: [0, 0.2, 0],
    dimensions: [width + 0.12, 0.4, depth + 0.1],
    color: limestone,
  })
  part({
    form: 'gable',
    point: [0, height - 0.025, 0],
    dimensions: [width, rise, depth],
    color: wall,
  })

  function addFacadeDetails() {
    for (const side of [-1, 1]) {
      part({
        form: 'block',
        point: [(side * width) / 4, height + rise / 2 + 0.11, 0],
        dimensions: [slope + 0.4, 0.21, depth + 0.5],
        color: roof,
        tilt: -side * pitch,
      })
      part({
        form: 'block',
        point: [side * (width / 2 - 0.1), height / 2, front],
        dimensions: [0.21, height, 0.1],
        color: timber,
      })
      part({
        form: 'block',
        point: [side * width * 0.27, height * 0.76, front],
        dimensions: [0.12, height * 0.42, 0.09],
        color: timber,
      })
      part({
        form: 'block',
        point: [side * width * 0.34, height * 0.71, front + 0.015],
        dimensions: [0.12, height * 0.44, 0.11],
        color: timber,
        tilt: -side * 0.49,
      })
    }
    for (const y of [height * 0.49, height * 0.94]) {
      part({
        form: 'block',
        point: [0, y, front],
        dimensions: [width, 0.19, 0.13],
        color: timber,
      })
    }
    for (const side of [-1, 1]) {
      const wx = side * width * 0.19
      const wy = height * 0.76
      part({
        form: 'block',
        point: [wx, wy, front + 0.08],
        dimensions: [width * 0.23, height * 0.22, 0.13],
        color: timber,
      })
      part({
        form: 'block',
        point: [wx, wy, front + 0.16],
        dimensions: [width * 0.16, height * 0.16, 0.055],
        color: '#839c9d',
      })
      part({
        form: 'block',
        point: [wx, wy, front + 0.195],
        dimensions: [0.065, height * 0.17, 0.055],
        color: timber,
      })
      part({
        form: 'block',
        point: [wx, wy, front + 0.195],
        dimensions: [width * 0.16, 0.07, 0.055],
        color: timber,
      })
    }
    part({
      form: 'block',
      point: [0, 1.06, front + 0.025],
      dimensions: [0.97, 2.12, 0.13],
      color: '#493d3a',
    })
    if (shop) {
      const span = width * 0.75
      const awning = tone % 2 ? '#a15044' : '#596b55'
      for (let i = 0; i < 7; i += 1) {
        const column = (i - 3) * (span / 7)
        place({
          form: 'block',
          position: [
            x + column * cosine + (front + 0.57) * sine,
            2.38,
            z + (front + 0.57) * cosine - column * sine,
          ],
          scale: [span / 7 + 0.012, 0.075, 1.18],
          color: i % 2 ? awning : '#e5c7a2',
          rotation: [0.19, angle, 0],
        })
      }
      for (const side of [-1, 1]) {
        part({
          form: 'block',
          point: [side * width * 0.27, 1.46, front + 0.11],
          dimensions: [width * 0.26, 0.94, 0.08],
          color: '#6b827e',
        })
      }
    }
    if (tone % 3 === 0) {
      part({
        form: 'block',
        point: [width * 0.2, height + rise * 0.76, -depth * 0.22],
        dimensions: [0.51, 1.13, 0.58],
        color: '#ae8674',
      })
    }
  }
  addFacadeDetails()
}
