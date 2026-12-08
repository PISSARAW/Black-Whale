import * as T from 'three'
import { CANON } from '$lib/tour/humanProportions'
import type { WardrobeActor as Actor } from './wardrobeActor'
import type { Point } from '../kakin-princes/shots'

type Ring = readonly [y: number, width: number, depth: number]
type Paint = T.MeshLambertMaterial

const cloth = (color: number) => new T.MeshLambertMaterial({ color })

function loft(parent: T.Object3D, rings: readonly Ring[], paint: Paint, folds = 0.016) {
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

function volume(parent: T.Object3D, at: Point, size: Point, paint: Paint) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 18, 12), paint)
  mesh.position.set(...at)
  mesh.scale.set(...size)
  parent.add(mesh)
  return mesh
}

function seam(parent: T.Object3D, path: Point[], paint: Paint, radius = 0.004) {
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

function base(model: Actor) {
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

function torsoShell(model: Actor, paint: Paint, size: Point, hem = 0.77) {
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
    paint,
  )
}

function outfitMark(model: Actor, points: Point[], paint: Paint) {
  panel(
    model.rig.torso,
    points.map(([x, y, z]) => [x, y - model.rig.torso.position.y, z]),
    paint,
  )
}

function stitch(model: Actor, points: Point[], paint: Paint, radius?: number) {
  seam(
    model.rig.torso,
    points.map(([x, y, z]) => [x, y - model.rig.torso.position.y, z]),
    paint,
    radius,
  )
}

function limbs(
  model: Actor,
  upper: Paint,
  lower: Paint,
  fit: {
    sleeve?: number
    arm?: number
    trousers?: number
    gathered?: boolean
    underShorts?: boolean
    boot?: number
  } = {},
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
    lower,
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
      upper,
      0.032,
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
      upper,
      0.04,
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
      lower,
      0.067,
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
      lower,
      0.041,
    )
    volume(legs[index], [0, -0.431, 0], [0.068 * trousers, 0.084, 0.066 * trousers], lower)
    if (fit.boot !== undefined) {
      const shoe = model.joints.feet[index]
      const boot = cloth(fit.boot)
      shoe.traverse((part) => {
        if (part instanceof T.Mesh && !part.name.includes('detail')) part.material = boot
      })
    }
  }
}

function hairCap(head: T.Object3D, paint: Paint, size: Point, theta = 1.72) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, theta), paint)
  mesh.position.set(0, 0.055, -0.025)
  mesh.scale.set(...size)
  head.add(mesh)
}

function locks(
  head: T.Object3D,
  colors: readonly [Paint, Paint],
  length: number,
  style: 'part' | 'bob' | 'tousled',
) {
  const [hair, lit] = colors
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.024
    const angle = (style === 'part' ? Math.sign(x + 0.019) : Math.sin(i * 2.4)) * 0.3
    const strand = volume(
      head,
      [x, 0.13 - Math.abs(x) * 0.18, 0.172 - Math.abs(x) * 0.45],
      [0.023, length * (0.82 + 0.18 * Math.sin(i * 2.3) ** 2), 0.024],
      i % 4 === 1 ? lit : hair,
    )
    strand.rotation.z = angle
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const strand = volume(
        head,
        [sign * (0.12 + (i % 3) * 0.028), -length * 0.18, 0.063 - i * 0.053],
        [0.035, length * (1.13 + i * 0.16), 0.063],
        i % 3 === 1 ? lit : hair,
      )
      strand.rotation.z = sign * (style === 'tousled' ? 0.24 + 0.16 * i : 0.03)
    }
  }
}

export function founderWardrobe(model: Actor, id: string, silhouette = true) {
  base(model)
  const { figure, head } = model.rig
  const black = cloth(0x171620)

  switch (id) {
    case 'chrollo-lucilfer':
      torsoShell(model, black, [0.173, 0.205, 0.127], 0.66)
      limbs(model, black, black, { boot: 0x141318 })
      hairCap(head, black, [0.188, 0.195, 0.184], 2.18)
      locks(head, [black, black], 0.072, 'bob')
      model.root.traverse((part) => {
        if (silhouette && part instanceof T.Mesh && part.material instanceof T.MeshBasicMaterial)
          part.material = new T.MeshBasicMaterial({ color: 0x100e13 })
      })
      break
    case 'pakunoda': {
      const twill = cloth(0x292831)
      const lapel = cloth(0x49444a)
      const honey = cloth(0x827252)
      torsoShell(model, twill, [0.134, 0.19, 0.116], 0.8)
      limbs(model, twill, cloth(0xb68f77), { sleeve: 0.9, trousers: 0.76, boot: 0x31272a })
      loft(
        figure,
        [
          [0.36, 0.143, 0.114],
          [0.45, 0.145, 0.117],
          [0.68, 0.176, 0.129],
          [0.82, 0.144, 0.102],
          [0.83, 0.09, 0.075],
        ],
        twill,
      )
      for (const sign of [-1, 1]) {
        outfitMark(
          model,
          [
            [sign * 0.07, 1.42, 0.101],
            [sign * 0.12, 1.34, 0.121],
            [sign * 0.036, 1.108, 0.126],
            [sign * 0.045, 1.31, 0.133],
          ],
          lapel,
        )
        stitch(
          model,
          [
            [sign * 0.121, 0.95, 0.095],
            [sign * 0.105, 0.85, 0.103],
            [sign * 0.1, 0.8, 0.097],
          ],
          lapel,
        )
      }
      outfitMark(
        model,
        [
          [-0.032, 0.955, 0.121],
          [0, 1.029, 0.126],
          [0.031, 0.955, 0.121],
        ],
        cloth(0xb29b84),
      )
      hairCap(head, honey, [0.176, 0.182, 0.172], 2.09)
      locks(head, [honey, cloth(0xb09d70)], 0.052, 'part')
      for (const sign of [-1, 1]) {
        volume(head, [sign * 0.156, -0.113, -0.028], [0.037, 0.173, 0.061], honey)
      }
      break
    }
    case 'shalnark': {
      const linen = cloth(0xb09c7f)
      const shadow = cloth(0x7b695c)
      const silk = cloth(0x6d5e51)
      const flax = cloth(0x9d845a)
      torsoShell(model, linen, [0.163, 0.187, 0.12], 0.62)
      limbs(model, linen, linen, { trousers: 1.03, gathered: true, boot: 0x756858 })
      outfitMark(
        model,
        [
          [-0.095, 1.422, 0.086],
          [0.09, 1.419, 0.087],
          [0.049, 1.09, 0.132],
          [-0.061, 1.147, 0.13],
        ],
        silk,
      )
      for (const sign of [-1, 1]) {
        outfitMark(
          model,
          [
            [sign * 0.089, 1.437, 0.096],
            [sign * 0.128, 1.321, 0.119],
            [sign * 0.047, 1.114, 0.142],
            [sign * 0.075, 1.28, 0.145],
          ],
          shadow,
        )
        stitch(
          model,
          [
            [sign * 0.128, 0.905, 0.095],
            [sign * 0.116, 0.884, 0.11],
            [sign * 0.066, 0.853, 0.119],
          ],
          shadow,
          0.006,
        )
      }
      for (let i = 0; i < 3; i++) {
        const y = 1.3 - i * 0.066
        stitch(
          model,
          [
            [-0.062, y, 0.113 + 0.01 * i],
            [0, y - 0.024, 0.144],
            [0.069, y - 0.004, 0.113 + 0.01 * i],
          ],
          shadow,
        )
      }
      hairCap(head, flax, [0.178, 0.177, 0.177], 2.05)
      locks(head, [flax, cloth(0xc5ac76)], 0.074, 'tousled')
      for (let i = 0; i < 12; i++) {
        const angle = i * 2.4
        const x = Math.sin(angle)
        const z = Math.cos(angle)
        const strand = volume(
          head,
          [x * 0.15, 0.09 + 0.09 * Math.sin(i * 1.92), z * 0.145],
          [0.037, 0.095, 0.036],
          i % 3 ? flax : cloth(0xad945e),
        )
        strand.rotation.set(z * 0.82, 0, -x * 0.75)
      }
      break
    }
    case 'machi-komacine': {
      const wool = cloth(0xc4b49f)
      const trim = cloth(0x908176)
      const dusk = cloth(0x9f8584)
      const hair = cloth(0x795b54)
      torsoShell(model, wool, [0.145, 0.174, 0.111], 0.76)
      limbs(model, wool, dusk, { sleeve: 1.13, trousers: 1.15, gathered: true, boot: 0x706065 })
      outfitMark(
        model,
        [
          [-0.053, 1.45, 0.079],
          [0, 1.347, 0.118],
          [0.049, 1.445, 0.08],
          [0.026, 1.464, 0.078],
          [0, 1.407, 0.098],
          [-0.027, 1.464, 0.078],
        ],
        trim,
      )
      for (const sign of [-1, 1]) {
        stitch(
          model,
          [
            [sign * 0.083, 0.912, 0.09],
            [sign * 0.134, 0.853, 0.081],
            [sign * 0.102, 0.804, 0.09],
          ],
          trim,
          0.005,
        )
      }
      hairCap(head, hair, [0.18, 0.174, 0.183], 2.32)
      locks(head, [hair, cloth(0x947068)], 0.068, 'bob')
      break
    }
    case 'feitan-portor': {
      const cotton = cloth(0xac9f87)
      const piping = cloth(0x63554b)
      torsoShell(model, cotton, [0.139, 0.181, 0.115], 0.736)
      limbs(model, cotton, cotton, { sleeve: 1.03, trousers: 1.08, gathered: true, boot: 0x65594e })
      volume(model.rig.torso, [0, 0.281, -0.105], [0.151, 0.11, 0.094], cotton)
      stitch(
        model,
        [
          [0, 1.458, 0.085],
          [0.003, 1.328, 0.118],
          [0, 1.096, 0.119],
          [0, 0.818, 0.11],
        ],
        piping,
        0.006,
      )
      outfitMark(
        model,
        [
          [-0.084, 1.38, 0.106],
          [0, 1.297, 0.128],
          [0.088, 1.39, 0.105],
          [0.071, 1.42, 0.09],
          [0, 1.345, 0.123],
          [-0.065, 1.42, 0.09],
        ],
        piping,
      )
      hairCap(head, black, [0.173, 0.17, 0.177], 2.18)
      locks(head, [black, cloth(0x353039)], 0.07, 'part')
      break
    }
    case 'franklin-bordeau': {
      const canvas = cloth(0xa69b85)
      const shadow = cloth(0x6b6155)
      const dark = cloth(0x534a46)
      torsoShell(model, canvas, [0.232, 0.309, 0.161], 0.73)
      limbs(model, canvas, dark, { arm: 1.2, sleeve: 1.17, trousers: 1.17, boot: 0x4e4541 })
      for (let i = 0; i < 4; i++) {
        const width = 0.071 + i * 0.04
        const high = 1.452 - i * 0.05
        stitch(
          model,
          [
            [-width, high, 0.132],
            [0, high - 0.135, 0.166],
            [width, high - 0.005, 0.13],
          ],
          shadow,
          0.007 - 0.0007 * i,
        )
      }
      hairCap(head, black, [0.177, 0.157, 0.176], 1.82)
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 0.022
        volume(head, [x, 0.142, 0.15 - x * x * 2.3], [0.018, 0.041 + (i % 3) * 0.005, 0.036], black)
      }
      break
    }
    case 'uvogin': {
      const muscle = cloth(0xa88466)
      const outfit = cloth(0x89887a)
      const trim = cloth(0x49433e)
      torsoShell(model, outfit, [0.183, 0.276, 0.154], 0.78)
      limbs(model, muscle, muscle, { arm: 1.25, trousers: 1.13, underShorts: true, boot: 0x746759 })
      const shorts = cloth(0x7c6f5c)
      for (const leg of model.rig.legs) {
        const torn = loft(
          leg,
          [
            [-0.23, 0.119, 0.106],
            [-0.19, 0.128, 0.113],
            [-0.068, 0.129, 0.116],
            [0.024, 0.114, 0.1],
          ],
          shorts,
          0.055,
        )
        const positions = torn.geometry.attributes.position
        for (let i = 0; i < 32; i++) {
          positions.setY(i, positions.getY(i) + (i % 2) * 0.015 - (i % 5) * 0.004)
        }
        torn.geometry.computeVertexNormals()
      }
      loft(
        model.rig.pelvis,
        [
          [-0.077, 0.184, 0.126],
          [0.049, 0.189, 0.13],
          [0.09, 0.18, 0.113],
        ],
        shorts,
      )
      outfitMark(
        model,
        [
          [-0.135, 1.419, 0.125],
          [-0.102, 1.301, 0.152],
          [0.124, 1.286, 0.152],
          [0.134, 1.418, 0.125],
          [0.07, 1.413, 0.131],
          [-0.072, 1.415, 0.131],
        ],
        muscle,
      )
      stitch(
        model,
        [
          [-0.13, 1.416, 0.126],
          [-0.108, 1.3, 0.154],
          [0.121, 1.282, 0.154],
          [0.134, 1.42, 0.126],
        ],
        trim,
        0.006,
      )
      const afro = cloth(0x382c29)
      volume(head, [0, 0.139, -0.059], [0.257, 0.221, 0.194], afro)
      for (let i = 0; i < 96; i++) {
        const h = (2 * (i + 0.5)) / 96 - 1
        const s = Math.sqrt(1 - h * h)
        const a = i * 2.39996323
        const radius = 0.033 + (i % 6) * 0.003
        volume(
          head,
          [Math.cos(a) * s * 0.232, 0.142 + h * 0.203, -0.056 + Math.sin(a) * s * 0.176],
          [radius, radius, radius],
          i % 4 ? afro : trim,
        )
      }
      break
    }
    case 'nobunaga-hazama': {
      const kimono = cloth(0xa69b8a)
      const edge = cloth(0x74665b)
      const sash = cloth(0x514842)
      torsoShell(model, kimono, [0.176, 0.206, 0.138], 0.7)
      limbs(model, kimono, kimono, { sleeve: 1.45, trousers: 1.19, gathered: true, boot: 0x726660 })
      loft(
        model.rig.torso,
        [
          [-0.279, 0.177, 0.139],
          [-0.208, 0.176, 0.144],
          [-0.165, 0.167, 0.137],
        ],
        sash,
      )
      for (const sign of [-1, 1]) {
        const elbow = model.joints.elbows[sign < 0 ? 0 : 1]
        loft(
          elbow,
          [
            [-0.316, 0.102, 0.091],
            [-0.224, 0.103, 0.09],
            [-0.08, 0.092, 0.08],
            [0.025, 0.071, 0.061],
          ],
          kimono,
        )
        loft(
          elbow,
          [
            [-0.313, 0.102, 0.091],
            [-0.298, 0.101, 0.091],
          ],
          edge,
        )
      }
      stitch(
        model,
        [
          [-0.073, 1.474, 0.075],
          [-0.066, 1.376, 0.125],
          [0.109, 1.113, 0.143],
          [0.101, 0.981, 0.14],
        ],
        edge,
        0.011,
      )
      stitch(
        model,
        [
          [0.073, 1.474, 0.077],
          [0.065, 1.396, 0.115],
          [-0.053, 1.236, 0.145],
        ],
        edge,
        0.009,
      )
      hairCap(head, black, [0.181, 0.174, 0.184], 1.95)
      volume(head, [0, 0.247, -0.068], [0.074, 0.104, 0.069], black)
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.039
        seam(
          head,
          [
            [0, 0.302, -0.061],
            [x, 0.401 - Math.abs(x) * 0.68, -0.077],
            [x * 1.69, 0.347 - Math.abs(x) * 0.52, -0.116],
          ],
          black,
          0.016,
        )
      }
      break
    }
  }
}
