import * as T from 'three'
import { CANON } from '@black-whale/scene-kit/tour/humanProportions'
import type { WardrobeActor as Actor } from './wardrobeActor'
import type { Point } from '../princes/shots'

export type Ring = readonly [y: number, width: number, depth: number]

export type Paint = T.MeshLambertMaterial

export const cloth = (color: number) => new T.MeshLambertMaterial({ color })

export function loft(
  parent: T.Object3D,
  rings: readonly Ring[],
  { paint, folds = 0.016 }: { paint: Paint; folds?: number },
) {
  const segments = 32
  const positions: number[] = []
  const indices: number[] = []
  rings.forEach(([y, width, depth], row) => {
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const crease = 1 + folds * (Math.sin(5 * angle + row * 0.35) + 0.5 * Math.cos(9 * angle))
      positions.push(Math.sin(angle) * width * crease, y, Math.cos(angle) * depth * crease)
      if (row === 0) continue
      const a = (row - 1) * segments + i
      const b = (row - 1) * segments + ((i + 1) % segments)
      indices.push(a, b, b + segments, a, b + segments, a + segments)
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, paint)
  parent.add(mesh)
  return mesh
}

export function volume(
  parent: T.Object3D,
  at: Point,
  { size, paint }: { size: Point; paint: Paint },
) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 18, 12), paint)
  mesh.position.set(...at)
  mesh.scale.set(...size)
  parent.add(mesh)
  return mesh
}

export function seam(
  parent: T.Object3D,
  path: Point[],
  { paint, radius = 0.004 }: { paint: Paint; radius?: number },
) {
  const curve = new T.CatmullRomCurve3(path.map((point) => new T.Vector3(...point)))
  parent.add(new T.Mesh(new T.TubeGeometry(curve, 12, radius, 6, false), paint))
}

function panel(parent: T.Object3D, points: Point[], paint: Paint) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
  geometry.setIndex(points.slice(2).flatMap((_, i) => [0, i + 1, i + 2]))
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, paint)
  mesh.material.side = T.DoubleSide
  parent.add(mesh)
}

function hideExcept(parent: T.Object3D, kept: T.Object3D[]) {
  for (const part of parent.children) part.visible = kept.includes(part)
}

export function base(model: Actor) {
  const { figure, head, arms, legs, knees, pelvis, torso } = model.rig
  const necks = figure.children.filter((part) => /neck/.test(part.name))
  hideExcept(figure, [head, torso, pelvis, ...necks, ...arms, ...legs])
  hideExcept(torso, [])
  hideExcept(pelvis, [])
  for (const side of [0, 1]) {
    const elbow = model.joints.elbows[side]
    hideExcept(arms[side], [elbow])
    hideExcept(elbow, [model.joints.hands[side]])
    hideExcept(legs[side], [knees[side]])
    hideExcept(knees[side], [model.joints.feet[side]])
  }
  for (const part of head.children) {
    if (
      /hair|earring|signature|bandana|forehead|facial-hair|beard|mustache|moustache|feitan-.*scarf|franklin-face-creases|long-earlobe/.test(
        part.name,
      ) ||
      (part instanceof T.Mesh &&
        ['SphereGeometry', 'TorusGeometry'].includes(part.geometry.type) &&
        Math.abs(Math.abs(part.position.x) - 0.19) < 0.014)
    ) {
      part.visible = false
    }
  }
}

export function torsoShell(
  model: Actor,
  paint: Paint,
  { size, hem = 0.77 }: { size: Point; hem?: number },
) {
  const [hip, chest, depth] = size
  const local = (y: number) => y - model.rig.torso.position.y
  const neck = model.rig.head.position.y - 0.215
  const localShoulder = model.rig.arms[0].position.y - model.rig.torso.position.y
  return loft(
    model.rig.torso,
    [
      [local(hem) - 0.01, 0.035, 0.04],
      [local(hem), hip * 0.97, depth * 0.83],
      [local(0.94), hip * 0.91, depth * 0.85],
      [localShoulder - 0.16, chest * 0.89, depth],
      [localShoulder - 0.045, chest, depth * 0.98],
      [localShoulder + 0.034, chest * 0.97, depth * 0.77],
      [local(neck), 0.086, 0.081],
      [local(neck) + 0.016, 0.062, 0.06],
    ],
    { paint },
  )
}

export function outfitMark(model: Actor, points: Point[], paint: Paint) {
  panel(
    model.rig.torso,
    points.map(([x, y, z]) => [x, y - model.rig.torso.position.y, z]),
    paint,
  )
}

export function stitch(
  model: Actor,
  points: Point[],
  { paint, radius }: { paint: Paint; radius?: number },
) {
  seam(
    model.rig.torso,
    points.map(([x, y, z]) => [x, y - model.rig.torso.position.y, z]),
    { paint, radius },
  )
}

export function limbs(
  model: Actor,
  upper: Paint,
  {
    lower,
    fit = {},
  }: {
    lower: Paint
    fit?: {
      sleeve?: number
      arm?: number
      trousers?: number
      gathered?: boolean
      underShorts?: boolean
      boot?: number
    }
  },
) {
  const { arms, legs, knees, pelvis } = model.rig
  const sleeve = fit.sleeve ?? 1
  const arm = fit.arm ?? 1
  const trousers = fit.trousers ?? 1
  loft(
    pelvis,
    [
      [-0.11, 0.082, 0.073],
      [-0.088, 0.166 * trousers, 0.105],
      [0.004, 0.174 * trousers, 0.11],
      [0.1, 0.165 * trousers, 0.095],
      [0.11, 0.045, 0.042],
    ],
    { paint: lower },
  )
  for (const index of [0, 1]) {
    const elbow = model.joints.elbows[index]
    const shoulderWidth = Math.abs(arms[index].position.x)
    const sleeveWidth = Math.max(0.063, shoulderWidth * 0.31) * sleeve * arm
    const wrist = 0.035 * sleeve * arm
    loft(
      arms[index],
      [
        [-CANON.upperArm - 0.052, 0.034, 0.034],
        [-CANON.upperArm - 0.023, 0.058 * sleeve * arm, 0.058 * sleeve * arm],
        [-0.22, sleeveWidth * 0.96, sleeveWidth * 0.9],
        [-0.105, sleeveWidth, sleeveWidth * 0.94],
        [-0.017, sleeveWidth * 0.98, sleeveWidth * 0.91],
        [0.044, sleeveWidth * 0.65, sleeveWidth * 0.67],
        [0.067, 0.007, 0.012],
      ],
      { paint: upper, folds: 0.032 },
    )
    loft(
      elbow,
      [
        [-0.277, wrist * 0.96, wrist * 0.94],
        [-0.256, wrist * 1.16, wrist * 1.13],
        [-0.211, 0.049 * sleeve * arm, 0.05 * sleeve * arm],
        [-0.101, 0.059 * sleeve * arm, 0.057 * sleeve * arm],
        [0.012, 0.058 * sleeve * arm, 0.058 * sleeve * arm],
        [0.041, 0.036, 0.034],
      ],
      { paint: upper, folds: 0.04 },
    )

    const broad = fit.gathered ? 1.28 : 1
    const surface = fit.underShorts ? 0.84 : 1
    loft(
      legs[index],
      [
        [-0.457, 0.063 * trousers, 0.059 * trousers],
        [-0.397, 0.079 * trousers, 0.072 * trousers],
        [-0.346, 0.091 * trousers * broad * surface, 0.085 * trousers * broad * surface],
        [-0.18, 0.103 * trousers * surface, 0.094 * trousers * surface],
        [-0.019, 0.105 * trousers * surface, 0.096 * trousers * surface],
        [0.038, 0.079 * trousers * surface, 0.076 * trousers * surface],
      ],
      { paint: lower, folds: 0.067 },
    )
    loft(
      knees[index],
      [
        [-0.446, 0.048 * trousers, 0.043 * trousers],
        [-0.363, 0.061 * trousers * broad, 0.052 * trousers * broad],
        [-0.27, 0.075 * trousers * broad, 0.066 * trousers * broad],
        [-0.14, 0.081 * trousers * broad, 0.069 * trousers * broad],
        [-0.036, 0.072 * trousers, 0.068 * trousers],
        [0.014, 0.07 * trousers, 0.064 * trousers],
        [0.05, 0.048 * trousers, 0.05 * trousers],
      ],
      { paint: lower, folds: 0.041 },
    )
    volume(legs[index], [0, -0.431, 0], {
      size: [0.068 * trousers, 0.084, 0.066 * trousers],
      paint: lower,
    })
    if (fit.boot !== undefined) {
      const shoe = model.joints.feet[index]
      const boot = cloth(fit.boot)
      shoe.traverse((part) => {
        if (part instanceof T.Mesh && !part.name.includes('detail')) part.material = boot
      })
    }
  }
}

export function hairCap(
  head: T.Object3D,
  paint: Paint,
  { size, theta = 1.72 }: { size: Point; theta?: number },
) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, theta), paint)
  mesh.position.set(0, 0.055, -0.025)
  mesh.scale.set(...size)
  head.add(mesh)
}

export function locks(
  head: T.Object3D,
  colors: readonly [Paint, Paint],
  { length, style }: { length: number; style: 'part' | 'bob' | 'tousled' },
) {
  const [hair, lit] = colors
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.024
    const angle = (style === 'part' ? Math.sign(x + 0.019) : Math.sin(i * 2.4)) * 0.3
    const strand = volume(head, [x, 0.13 - Math.abs(x) * 0.18, 0.172 - Math.abs(x) * 0.45], {
      size: [0.023, length * (0.82 + 0.18 * Math.sin(i * 2.3) ** 2), 0.024],
      paint: i % 4 === 1 ? lit : hair,
    })
    strand.rotation.z = angle
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const strand = volume(
        head,
        [sign * (0.12 + (i % 3) * 0.028), -length * 0.18, 0.063 - i * 0.053],
        { size: [0.035, length * (1.13 + i * 0.16), 0.063], paint: i % 3 === 1 ? lit : hair },
      )
      strand.rotation.z = sign * (style === 'tousled' ? 0.24 + 0.16 * i : 0.03)
    }
  }
}
