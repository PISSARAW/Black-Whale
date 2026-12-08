import * as THREE from 'three'

const sides = new THREE.MeshStandardMaterial({ color: 0x687476, roughness: 0.59 })
const upper = new THREE.MeshStandardMaterial({ color: 0x495657, roughness: 0.55 })
const litWindow = new THREE.MeshBasicMaterial({ color: 0xe7be82 })

function linerBase() {
  const plan = new THREE.Shape()
  plan.moveTo(-12.2, 0)
  plan.quadraticCurveTo(-9.9, -2.9, -6.9, -3.2)
  plan.lineTo(9.4, -3.2)
  plan.quadraticCurveTo(12, -3.05, 12, 0)
  plan.quadraticCurveTo(12, 3.05, 9.4, 3.2)
  plan.lineTo(-6.9, 3.2)
  plan.quadraticCurveTo(-9.9, 2.9, -12.2, 0)
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(plan, {
      depth: 0.95,
      steps: 1,
      bevelEnabled: true,
      bevelSize: 0.25,
      bevelThickness: 0.23,
      bevelSegments: 2,
    }),
    [upper, sides],
  )
  hull.rotation.x = -Math.PI / 2
  hull.position.y = 0.28
  return hull
}

type Block = { start: number; end: number; floors: number; width: number }

function terraces(group: THREE.Group, block: Block, windows: THREE.Vector3[]) {
  for (let floor = 0; floor < block.floors; floor++) {
    const start = block.start + 0.29 * floor
    const end = block.end - 0.13 * floor
    const width = block.width - 0.165 * floor
    const y = 1.49 + floor * 0.42
    const deck = new THREE.Mesh(new THREE.BoxGeometry(end - start, 0.43, width), [
      sides,
      sides,
      upper,
      upper,
      sides,
      sides,
    ])
    deck.position.set((start + end) / 2, y, 0)
    group.add(deck)

    for (let x = start + 0.27; x < end - 0.13; x += 0.46) {
      windows.push(new THREE.Vector3(x, y, width / 2 + 0.009))
      windows.push(new THREE.Vector3(x, y, -width / 2 - 0.009))
    }
  }
}

function funnels() {
  const chimney = new THREE.Group()
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.37, 1.9, 18), sides)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.19, 18), upper)
  cap.position.y = 0.94
  chimney.add(body, cap)
  chimney.rotation.z = -0.13
  chimney.position.set(6.6, 5.56, 0.15)
  return chimney
}

export function royalLiner() {
  const liner = new THREE.Group()
  liner.add(linerBase(), funnels())
  const windows: THREE.Vector3[] = []
  const blocks: Block[] = [
    { start: -8.0, end: -4.85, floors: 2, width: 4.35 },
    { start: -4.7, end: 0.35, floors: 5, width: 5.35 },
    { start: 0.55, end: 9.9, floors: 9, width: 5.72 },
  ]
  for (const block of blocks) terraces(liner, block, windows)
  for (const y of [0.48, 0.85, 1.18]) {
    for (let x = -6.3; x < 10; x += 0.44) {
      windows.push(new THREE.Vector3(x, y, 3.215), new THREE.Vector3(x, y, -3.215))
    }
  }
  const glass = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.123, 0.09),
    litWindow,
    windows.length,
  )
  litWindow.side = THREE.DoubleSide
  const transform = new THREE.Matrix4()
  windows.forEach((window, index) => {
    glass.setMatrixAt(index, transform.makeTranslation(window.x, window.y, window.z))
  })
  liner.add(glass)
  return liner
}
