import * as T from 'three'
import { Workshop, brass, ink, oak, trim, cream } from './workshop'
import { casino, courtroom, negotiation, station } from './venues'
import { note } from './paint'
import type { SetName, Stage } from '../setting'
function papers(b: Workshop, z: number, prop: 'letters' | 'cards' | 'papers') {
  const cards = prop === 'cards'
  const paper = new T.MeshStandardMaterial({ map: note(prop) })
  for (let i = 0; i < 4; i++) {
    const x = cards ? i * 0.38 - 0.55 : i * 0.29 - 0.48
    const zz = z + (cards ? 0.01 : i % 2 === 0 ? 0.12 : -0.14)
    const angle = cards ? Math.PI / 2 : [0.19, -0.32, -0.24, 0.15][i]
    b.box([x, 0.861 + i * 0.009, zz], [0.419, 0.012, 0.27], cream).rotation.y = angle
    b.patch([x, 0.869 + i * 0.009, zz], [0.416, 0.27], paper).rotation.z = angle
  }
}
function table(b: Workshop, prop: 'letters' | 'papers' | 'seed') {
  const z = 0.22
  const surface = '#965e38'
  b.shadow(0.1, z, [3.19, 1.71])
  for (const dx of [-0.91, 0.91])
    for (const dz of [-0.414, 0.414]) {
      b.box([dx, 0.36, z + dz], [0.117, 0.675, 0.117], trim)
      for (const y of [0.08, 0.575]) b.box([dx, y, z + dz], [0.14, 0.074, 0.14], brass)
    }
  b.box([0, 0.647, z], [2.055, 0.16, 1.07], trim)
  b.box([0, 0.711, z], [2.22, 0.046, 1.18], brass)
  b.box([0, 0.782, z], [2.265, 0.103, 1.22], surface)
  b.box([0, 0.838, z], [1.857, 0.022, 0.945], '#254a41')
  if (prop === 'seed') return seedling(b)
  papers(b, z, prop)
  for (const [i, c] of ['#502e1f', '#9a4f32', '#335e62'].entries()) {
    b.box([0.757, 0.895 + i * 0.069, z - 0.27], [0.42, 0.056, 0.365], c).rotation.y =
      (i - 1) * 0.144
    b.box([0.758, 0.906 + i * 0.069, z - 0.25], [0.395, 0.031, 0.33], cream)
  }
  b.rodAt([-0.757, 0.91, z - 0.29], [0.135, 0.145, 0.135], ink)
  b.rodAt([-0.757, 0.988, z - 0.29], [0.128, 0.024, 0.128], brass)
  b.rodAt([-0.788, 1.131, z - 0.29], [0.024, 0.31, 0.024], brass).rotation.z = 0.22
  b.rodAt([0.596, 0.867, z + 0.253], [0.027, 0.426, 0.027], brass).rotation.z = 1.38
}
function couch(b: Workshop, x: number, fabric: string) {
  b.shadow(x, -1.19, [2.97, 1.69])
  b.box([x, 0.272, -1.239], [2.21, 0.353, 0.845], trim)
  b.box([x, 0.716, -1.611], [2.31, 0.86, 0.213], fabric).rotation.x = -0.11
  b.box([x, 1.161, -1.665], [2.369, 0.063, 0.23], brass)
  for (const d of [-1, 1]) {
    b.box([x + d * 1.07, 0.547, -1.229], [0.215, 0.478, 0.929], fabric)
    b.box([x + d * 1.07, 0.78, -1.229], [0.228, 0.043, 0.958], oak)
    b.box([x + d * 0.481, 0.477, -1.143], [0.924, 0.144, 0.682], fabric)
    for (let i = 0; i < 3; i++)
      b.ball([x + d * (0.16 + 0.31 * i), 0.878, -1.511], [0.046, 0.046, 0.026], brass)
  }
}
function lamp(b: Workshop, x: number) {
  b.rodAt([x, 0.937, -1.49], [0.295, 0.069, 0.295], brass)
  b.rodAt([x, 1.211, -1.49], [0.051, 0.57, 0.051], brass)
  b.ball([x, 1.084, -1.49], [0.184, 0.251, 0.184], ink)
  const shade = new T.Mesh(
    new T.CylinderGeometry(0.177, 0.306, 0.363, 12),
    new T.MeshStandardMaterial({ color: '#f9df92', emissive: '#ffb348', emissiveIntensity: 1.04 }),
  )
  shade.position.set(x, 1.524, -1.49)
  b.root.add(shade)
  for (const [y, r] of [
    [1.347, 0.611],
    [1.705, 0.359],
  ])
    b.rodAt([x, y, -1.49], [r, 0.024, r], brass)
  const light = new T.PointLight('#ffbb65', 2.45, 3.8, 1.67)
  light.position.set(x, 1.486, -1.269)
  b.root.add(light)
}
function cabinet(b: Workshop, x: number) {
  b.shadow(x, -1.25, [2.5, 1.54])
  b.box([x, 0.461, -1.48], [1.82, 0.786, 0.65], trim)
  b.box([x, 0.853, -1.48], [1.917, 0.088, 0.703], oak)
  b.box([x, 0.807, -1.48], [1.886, 0.026, 0.713], brass)
  for (let i = -1; i < 2; i++) {
    for (const y of [0.293, 0.617]) {
      const u = x + i * 0.571
      b.box([u, y, -1.133], [0.52, 0.263, 0.062], oak)
      b.ball([u, y, -1.078], [0.075, 0.075, 0.075], brass)
    }
  }
  lamp(b, x + 0.399)
  const hues = ['#764430', '#aba570', '#396267', '#3d2533', '#3d485c']
  hues.forEach((c, i) => {
    const at = x - 0.766 + i * 0.113
    b.box([at, 1.079, -1.4], [0.099, 0.382 + (i % 3) * 0.035, 0.321], c)
    b.box([at, 1.146, -1.235], [0.096, 0.025, 0.014], brass)
  })
}
function telephone(b: Workshop) {
  const x = -1.047
  b.box([x, 1.482, -1.802], [0.462, 0.654, 0.122], trim)
  b.box([x, 1.482, -1.72], [0.393, 0.603, 0.081], cream)
  for (let i = 0; i < 12; i++) {
    b.box(
      [x + 0.031 + (i % 3) * 0.051, 1.565 - Math.floor(i / 3) * 0.059, -1.67],
      [0.037, 0.044, 0.035],
      ink,
    )
  }
  b.rodAt([x - 0.131, 1.497, -1.594], [0.066, 0.391, 0.066], trim)
  for (const y of [1.29, 1.698]) b.ball([x - 0.131, y, -1.616], [0.121, 0.122, 0.153], trim)
  const loop = new T.CatmullRomCurve3([
    new T.Vector3(x - 0.131, 1.291, -1.59),
    new T.Vector3(x - 0.131, 0.915, -1.603),
    new T.Vector3(x + 0.089, 0.857, -1.673),
    new T.Vector3(x + 0.117, 1.207, -1.69),
  ])
  b.root.add(
    new T.Mesh(
      new T.TubeGeometry(loop, 32, 0.012, 6, false),
      new T.MeshStandardMaterial({ color: trim }),
    ),
  )
}
function fronds(b: Workshop, x: number, z: number) {
  b.shadow(x, z, [1.09, 0.94])
  b.rodAt([x, 0.259, z], [0.388, 0.478, 0.388], ink)
  for (const y of [0.089, 0.471]) b.rodAt([x, y, z], [0.425, 0.055, 0.425], brass)
  for (let i = 0; i < 19; i++) {
    const angle = i * 2.39
    const a = 0.27 + (i % 5) * 0.167,
      h = 0.83 + (i % 3) * 0.174
    const leaf = b.ball(
      [x + Math.sin(angle) * 0.295 * a, 0.565 + h * 0.34, z + Math.cos(angle) * 0.295 * a],
      [0.146, h, 0.053],
      ['#47705a', '#2e624c', '#779050', '#6f925b'][i % 4],
    )
    leaf.rotation.order = 'YXZ'
    leaf.rotation.set(a, angle, 0)
  }
}
function storage(b: Workshop) {
  for (const x of [-3.23, 2.52, 3.321]) {
    for (let y = 0.4; y < 1.6; y += 0.777) {
      b.box([x, y, -1.321], [0.76, 0.736, 0.766], oak)
      for (const z of [-1.665, -0.974]) b.box([x, y, z], [0.732, 0.58, 0.087], trim)
      b.box([x, y, -0.92], [0.081, 0.918, 0.059], oak).rotation.z = 0.82
    }
  }
  b.box([-0.659, 0.536, -1.59], [1.621, 1.072, 0.426], ink)
}
function furnishings(b: Workshop, kind: SetName) {
  if (kind === 'service') return storage(b)
  const rich = kind === 'office'
  couch(b, -2.62, rich ? '#883e37' : '#52736a')
  cabinet(b, 2.853)
  fronds(b, 3.591, 1.317)
  fronds(b, -3.517, -0.655)
  if (kind === 'suite' || kind === 'office') telephone(b)
}
function cradle(b: Workshop) {
  b.shadow(0, 0.25, [2.4, 1.52])
  for (const x of [-0.803, 0.803]) {
    b.box([x, 0.699, 0.25], [0.075, 0.805, 0.902], oak)
    b.box([x, 1.116, 0.25], [0.101, 0.044, 0.994], brass)
    for (const z of [-0.212, 0.712]) {
      b.rodAt([x, 0.609, z], [0.1, 1.106, 0.1], trim)
      b.ball([x, 1.2, z], [0.127, 0.127, 0.127], brass)
      b.ball([x, 0.1, z], [0.157, 0.157, 0.157], brass)
    }
  }
  for (const z of [-0.212, 0.712]) {
    b.box([0, 0.39, z], [1.57, 0.12, 0.081], trim)
    b.box([0, 0.47, z], [1.57, 0.034, 0.09], brass)
    for (let i = -6; i <= 6; i++) b.rodAt([i * 0.115, 0.68, z], [0.035, 0.452, 0.035], oak)
    b.box([0, 0.906, z], [1.57, 0.074, 0.085], oak)
    b.box([0, 0.951, z], [1.57, 0.029, 0.096], brass)
  }
  b.box([0, 0.499, 0.249], [1.54, 0.203, 0.891], '#f4e3cd')
  b.ball([-0.512, 0.639, 0.249], [0.457, 0.164, 0.737], '#fff0d6')
  b.box([0.235, 0.619, 0.243], [0.975, 0.15, 0.866], '#a4bfbc')
  b.box([-0.216, 0.694, 0.243], [0.179, 0.066, 0.88], '#fff3de')
  b.box([0.372, 0.69, 0.719], [0.52, 0.56, 0.079], '#93b4b1')
  b.box([0.372, 0.976, 0.61], [0.52, 0.073, 0.297], '#a4bfbc')
  b.box([0.372, 0.473, 0.761], [0.52, 0.042, 0.008], cream)
}
function seedling(b: Workshop) {
  const glass = new T.MeshStandardMaterial({
    color: '#b5e1e4',
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  })
  for (const x of [-0.64, 0, 0.64]) {
    b.rodAt([x, 1.016, 0.21], [0.312, 0.328, 0.312], glass)
    b.rodAt([x, 0.97, 0.21], [0.266, 0.209, 0.266], '#6099a9')
    b.rodAt([x, 1.186, 0.21], [0.312, 0.013, 0.312], '#d1ebed')
    b.ball([x, 1.207, 0.21], [0.088, 0.062, 0.115], oak)
  }
  b.rodAt([0, 1.361, 0.21], [0.024, 0.32, 0.024], '#7a933d')
  for (const d of [-1, 1])
    b.ball([d * 0.092, 1.488 + d * 0.047, 0.21], [0.289, 0.105, 0.133], '#94bc54').rotation.z =
      0.57 * d
}
export function furnish(b: Workshop, stage: Stage) {
  const scene = stage.location.scene
  if (scene === 'station') return station(b)
  if (scene === 'court') return courtroom(b)
  if (scene === 'casino') return casino(b)
  if (stage.prop === 'cards') {
    negotiation(b)
    return papers(b, 0, stage.prop)
  }
  furnishings(b, scene)
  if (stage.prop === 'cradle') return cradle(b)
  if (stage.prop !== 'empty') table(b, stage.prop)
}
