import * as T from 'three'
import { box, flat } from '../stage'
import { cast, dream, ease, framed, hand, light, oval, ring, tube } from './sets'
import { corridor, ivoryCard } from './passages'
import { fingerPoint } from './revisedRooms'

function cassette() {
  const tape = new T.Group()
  tape.add(
    box([0.52, 0.083, 0.32], [0, 0, 0], 0x252731),
    box([0.4, 0.01, 0.155], [0, 0.047, -0.004], 0x56545a),
  )
  for (const x of [-0.114, 0.114]) {
    tape.add(ring(0.062, [x, 0.055, 0], { floor: true, color: 0xac9984, thickness: 0.008 }))
    tape.add(ring(0.04, [x, 0.057, 0], { floor: true, color: 0x454451, thickness: 0.011 }))
  }
  return tape
}

function spider(scene: T.Scene) {
  const shadow = new T.Group()
  shadow.position.set(1.64, 1.54, -2.98)
  shadow.rotation.y = -Math.PI / 2
  const ink = flat(0x30202a)
  shadow.add(
    oval([0, 0, 0], [0.17, 0.23, 0.015], ink),
    oval([0, 0.24, 0], [0.12, 0.113, 0.016], ink),
  )
  for (const sign of [-1, 1]) {
    for (let leg = 0; leg < 4; leg++) {
      const extension = 0.53 + 0.11 * (leg % 2)
      const height = 0.14 - 0.074 * leg
      shadow.add(
        tube(
          [
            [0, height, 0.01],
            [sign * 0.23, height + 0.24, 0.01],
            [sign * 0.45, height + 0.18 - 0.06 * leg, 0.01],
            [sign * extension, height + 0.31 - 0.19 * leg, 0.01],
          ],
          { radius: 0.032, material: ink },
        ),
      )
    }
  }
  scene.add(shadow)
  return shadow
}

function tapeRibbon(path: T.CatmullRomCurve3) {
  const positions = [],
    indices = []
  for (let i = 0; i <= 100; i++) {
    const u = i / 100,
      center = path.getPoint(u)
    const cross = new T.Vector3(Math.cos(u * 8.6), 0.48 * Math.sin(u * 6.8), Math.sin(u * 8.6))
      .normalize()
      .multiplyScalar(0.013)
    positions.push(...center.clone().sub(cross).toArray(), ...center.clone().add(cross).toArray())
    const vertex = i * 2
    if (i > 0) indices.push(vertex - 2, vertex - 1, vertex, vertex - 1, vertex + 1, vertex)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const ink = new T.MeshBasicMaterial({ color: 0xd484a5, toneMapped: false })
  ink.side = T.DoubleSide
  return new T.Mesh(geo, ink)
}

export function vhsTrail() {
  const { scene, key } = dream(0xf4b999, 0x201c2b)
  key.intensity = 1.76
  corridor(scene, { wall: 0x51404c, light: 0xb04135 })
  const tape = cassette()
  tape.position.set(-0.86, 0.125, 1.12)
  tape.rotation.set(-0.16, 0.36, -0.29)
  scene.add(tape)
  const path = new T.CatmullRomCurve3(
    [
      [-0.59, 0.18, 0.99],
      [-0.31, 0.27, 0.68],
      [0.62, 0.31, 0.24],
      [0.91, 0.1, -0.63],
      [0.99, 0.11, -1.6],
      [0.95, 0.58, -2.17],
      [0.97, 1.38, -3.04],
      [0.61, 1.57, -3.54],
    ].map((p) => new T.Vector3(...p)),
  )
  const ribbon = tapeRibbon(path)
  const tip = new T.Vector3()
  scene.add(ribbon)
  const shadow = spider(scene)
  const hisoka = cast(scene, 'hisoka', { at: [0.38, 0, -4.76], yaw: -0.23 })
  const card = ivoryCard()
  scene.add(card)
  const skimming = light(scene, [1.15, 0.16, -0.38], 0xcf9ba6)
  skimming.intensity = 4.2
  const threshold = light(scene, [0.4, 1.79, -4.31], 0xe7504b)
  threshold.intensity = 10
  return framed(
    scene,
    {
      marks: [
        [-0.74, 0.35, 1.84],
        [-0.55, 0.29, 0.88],
        [-0.29, 0.42, -0.53],
        [0.07, 0.77, -1.91],
        [0.2, 1.38, -2.61],
      ],
      aims: [
        [-0.42, 0.19, 0.81],
        [0.22, 0.19, -0.37],
        [0.61, 0.12, -1.69],
        [0.85, 0.97, -3.07],
        [0.42, 1.39, -4.55],
      ],
      lens: 42,
      follow(mark, progress) {
        const pickup = ease(progress, 0.04, 0.2)
        const cardTurn = ease(progress, 0.6, 0.98)
        mark.aim.lerp(tip.clone().lerp(card.position, cardTurn), 0.86 * pickup)
        mark.at.y -= 0.12 * pickup * (1 - cardTurn)
        mark.at.z -= 0.34 * cardTurn
        return mark
      },
    },
    (t) => {
      const unwind = ease(t, 0, 4.12)
      tip.copy(path.getPoint(unwind))
      ribbon.geometry.setDrawRange(0, 6 * Math.floor(unwind * 100))
      shadow.scale.setScalar(0.13 + 0.87 * ease(t, 1.78, 2.37))
      shadow.visible = t > 1.94 && t < 4.58
      shadow.rotation.x = 0.12 * Math.sin(t * 1.9)
      hisoka.play(t)
      const turn = ease(t, 3.17, 4.95)
      hand(hisoka, 1, {
        to: [0.62, 1.22 + 0.27 * turn, -4.51],
        weight: 0.65 + 0.35 * turn,
        pose: 'fist',
      })
      card.position.copy(fingerPoint(hisoka, 1)).add(new T.Vector3(0.012, 0.087, 0.009))
      card.rotation.set(0.21, Math.PI * (1 - turn), -0.14 - 0.27 * turn)
    },
  )
}

export function paperDoor(scene: T.Scene) {
  const mark = new T.Group()
  const footprint = new T.Shape()
  footprint.moveTo(-0.18, -0.21)
  footprint.lineTo(0.18, -0.21)
  footprint.lineTo(0.18, 0.16)
  footprint.quadraticCurveTo(0.18, 0.23, 0.1, 0.245)
  footprint.lineTo(-0.18, 0.245)
  footprint.closePath()
  const shade = new T.Mesh(new T.ShapeGeometry(footprint), flat(0x291822))
  shade.rotation.x = -Math.PI / 2
  mark.add(shade)
  const slit = new T.Mesh(new T.PlaneGeometry(0.062, 0.38), flat(0xd79864))
  slit.rotation.x = -Math.PI / 2
  slit.position.set(0.039, 0.002, -0.006)
  mark.position.set(0.37, 0.821, -0.15)
  mark.add(slit)
  scene.add(mark)
  return { mark, slit }
}
