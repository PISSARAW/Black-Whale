import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const ink = '#23303b'
const indigo = '#354354'
const teal = '#376c6e'
const amber = '#e2a76e'
const paper = '#eedcc4'

function play({ mesh }: Kit, size: number, at: Point) {
  mesh(
    `lecture-${size}`,
    () =>
      new THREE.ShapeGeometry(
        new THREE.Shape()
          .moveTo(-size / 3, -size / 2)
          .lineTo((size * 2) / 3, 0)
          .lineTo(-size / 3, size / 2)
          .closePath(),
      ),
    { color: amber, at },
  )
}

function video(kit: Kit, at: Point, color: string) {
  const [x, y, z] = at
  const sleeve = kit.box(color, [0.34, 0.51, 0.085], at)
  sleeve.name = 'Pochette vidéo générique'
  kit.box(ink, [0.272, 0.212, 0.008], [x, y + 0.077, z + 0.044])
  play(kit, 0.102, [x, y + 0.077, z + 0.051])
  kit.box(paper, [0.166, 0.023, 0.008], [x, y - 0.104, z + 0.044])
}

function lock({ box, mesh, tube }: Kit, at: Point) {
  const [x, y, z] = at
  mesh('anse du cadenas', () => new THREE.TorusGeometry(0.224, 0.046, 8, 24), {
    color: amber,
    at: [x, y + 0.215, z],
  })
  box(amber, [0.59, 0.424, 0.095], [x, y, z])
  tube({
    color: ink,
    top: 0.056,
    bottom: 0.056,
    height: 0.014,
    at: [x, y + 0.027, z + 0.052],
    sides: 14,
  }).rotation.x = Math.PI / 2
  box(ink, [0.059, 0.098, 0.014], [x, y - 0.044, z + 0.053])
}

function addShelves(kit: Kit) {
  const { box } = kit
  box(indigo, [2.26, 2.45, 0.16], [-1.72, 1.31, -1.73])
  for (const x of [-2.84, -0.6]) {
    box(ink, [0.12, 2.45, 0.49], [x, 1.31, -1.62])
  }
  for (const y of [0.34, 1.01, 1.68, 2.5]) {
    box(teal, [2.23, 0.075, 0.49], [-1.72, y, -1.62])
  }
  const sleeves = [teal, '#8e6668', '#78829a', '#b69172', teal]
  for (const y of [0.633, 1.303, 1.973]) {
    sleeves.forEach((color, column) => video(kit, [-2.56 + column * 0.42, y, -1.46], color))
  }
  kit.box(ink, [1.32, 0.41, 0.14], [-1.72, 2.72, -1.59])
  play(kit, 0.228, [-1.72, 2.72, -1.515])
}

function addBorrower({ ovoid }: Kit, at: Point, coat: string) {
  const [x, y, z] = at
  for (const foot of [x - 0.113, x + 0.113]) {
    ovoid(ink, [0.094, 0.069, 0.153], { at: [foot, y + 0.069, z] })
    ovoid(indigo, [0.079, 0.328, 0.107], { at: [foot, y + 0.395, z] })
  }
  ovoid(coat, [0.263, 0.348, 0.159], { at: [x, y + 0.937, z] })
  ovoid('#c99578', [0.142, 0.172, 0.143], { at: [x, y + 1.413, z] })
  ovoid(ink, [0.152, 0.082, 0.15], { at: [x, y + 1.522, z - 0.025] })
}

function reach({ ovoid }: Kit, [start, end]: readonly [Point, Point], coat: string) {
  const origin = new THREE.Vector3(...start)
  const direction = new THREE.Vector3(...end).sub(origin)
  const center = origin.addScaledVector(direction, 0.43)
  ovoid(coat, [0.072, direction.length() * 0.53, 0.076], {
    at: [center.x, center.y, center.z],
  }).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  ovoid('#c99578', [0.07, 0.06, 0.066], { at: end })
}

function addCounter(kit: Kit) {
  const { root, box } = kit
  box(teal, [2.87, 0.88, 0.76], [-0.86, 0.52, 0.45])
  box(ink, [2.99, 0.113, 0.916], [-0.86, 0.944, 0.45])
  box('#294e55', [2.65, 0.6, 0.026], [-0.86, 0.496, 0.839])
  box(amber, [2.57, 0.041, 0.034], [-0.86, 0.72, 0.849])

  const slip = box(paper, [0.47, 0.022, 0.523], [0.149, 1.014, 0.502])
  slip.name = 'Engagement de confidentialité'
  for (const z of [0.355, 0.409, 0.463]) {
    box('#827568', [0.276, 0.006, 0.015], [0.138, 1.028, z])
  }
  box('#9c665e', [0.159, 0.007, 0.023], [0.182, 1.028, 0.618]).rotation.y = -0.24
  box(amber, [0.029, 0.027, 0.34], [0.409, 1.018, 0.509]).rotation.y = 0.56

  const staffCoat = '#526982'
  const visitorCoat = '#a26356'
  addBorrower(kit, [-1.37, 0.083, -0.435], staffCoat)
  addBorrower(kit, [-0.35, 0.083, 1.454], visitorCoat)

  const loan = atlasKit()
  video(loan, [0, 0, 0], '#966255')
  loan.root.name = 'Vidéo remise au comptoir'
  loan.root.position.set(-0.88, 1.268, 0.431)
  loan.root.rotation.set(-0.82, -0.28, 0.15)
  root.add(loan.root)
  reach(
    kit,
    [
      [-1.159, 1.218, -0.431],
      [-1.046, 1.238, 0.363],
    ],
    staffCoat,
  )
  reach(
    kit,
    [
      [-0.557, 1.214, 1.415],
      [-0.734, 1.272, 0.489],
    ],
    visitorCoat,
  )
}

function addPrivacyAlcove(kit: Kit) {
  const { box } = kit
  const alcove = box(indigo, [2.24, 2.31, 0.161], [1.805, 1.236, -1.711])
  alcove.name = 'Alcôve en coupe, symbole de la confidentialité'
  box('#46656a', [0.143, 1.96, 1.34], [0.739, 1.061, -1.069])
  box('#46656a', [0.143, 0.74, 1.34], [2.867, 0.453, -1.069])

  box(ink, [1.82, 1.216, 0.216], [1.802, 1.427, -1.488])
  box('#556879', [1.57, 0.978, 0.03], [1.802, 1.427, -1.368])
  lock(kit, [1.802, 1.365, -1.298])
  box(teal, [1.9, 0.088, 0.53], [1.802, 0.765, -1.397])
  box(indigo, [0.56, 0.426, 0.474], [1.802, 0.297, -0.05])
  box('#8b695f', [0.68, 0.102, 0.566], [1.802, 0.557, -0.05])
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Vidéoclub des secrets · coupe de principe'
  kit.box(ink, [6.24, 0.28, 4], [0, -0.14, 0])
  kit.box('#b6a395', [6.14, 0.083, 3.9], [0, 0.0415, 0])
  kit.box(amber, [6.07, 0.04, 0.035], [0, -0.157, 2.01])

  // La coupe, le mobilier et la pochette illustrent le prêt et la confidentialité.
  addShelves(kit)
  addCounter(kit)
  addPrivacyAlcove(kit)

  return kit.root
}
