import * as THREE from 'three'

const stone = new THREE.MeshStandardMaterial({ color: 0x63696a, roughness: 0.88 })
const roof = new THREE.MeshStandardMaterial({ color: 0xc3c3b9, roughness: 0.8 })
const iron = new THREE.MeshStandardMaterial({ color: 0x2d3539, roughness: 0.68 })
const glass = new THREE.MeshBasicMaterial({ color: 0xdcd7c0 })
const unit = new THREE.BoxGeometry(1, 1, 1)

function block(at: number[], size: number[], material = stone) {
  const mesh = new THREE.Mesh(unit, material)
  mesh.position.fromArray(at)
  mesh.scale.fromArray(size)
  return mesh
}

function shoreline() {
  const city = new THREE.Group()
  const buildings: THREE.Matrix4[] = []
  const transform = new THREE.Object3D()
  let state = 81
  const next = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }

  for (let x = -230; x < 200; x += 7) {
    const edge = 76 + 0.0016 * x * x
    city.add(block([x, -0.8, edge + 46], [7, 4, 92]))
    for (let z = edge + 5; z < edge + 85; z += 6.4) {
      const height = 1.2 + next() * 5 + next() ** 5 * 9
      transform.position.set(x + next() * 2, 1.3 + height / 2, z)
      transform.scale.set(2.4 + next() * 2.8, height, 2.1 + next() * 3.2)
      transform.updateMatrix()
      buildings.push(transform.matrix.clone())
    }
  }

  const skyline = new THREE.InstancedMesh(unit, roof, buildings.length)
  buildings.forEach((matrix, index) => skyline.setMatrixAt(index, matrix))
  city.add(skyline)
  return city
}

function docks() {
  const harbor = new THREE.Group()
  for (let n = -7; n < 7; n++) {
    const x = n * 25
    const z = 78 + 0.0016 * x * x
    harbor.add(block([x, 0.15, z - 11], [7, 1.9, 26]))
    harbor.add(block([x + 3, 0.11, z - 19], [13, 1.35, 7]))
    harbor.add(block([x - 1, 2.6, z - 14], [2.4, 4.1, 2.4], iron))
    harbor.add(block([x - 4, 5, z - 14], [8, 0.45, 0.55], iron))
  }
  const pier = block([3, 0.22, 49], [3.8, 0.55, 39], roof)
  harbor.add(pier)
  return harbor
}

export function tender(size = 1) {
  const boat = new THREE.Group()
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 2.7, 3, 9), iron)
  hull.rotation.z = Math.PI / 2
  hull.scale.z = 1.14
  hull.scale.x = 0.55
  boat.add(
    hull,
    block([0.4, 0.62, 0], [1.6, 0.59, 1.3], roof),
    block([-0.42, 0.67, 0], [0.26, 0.23, 1.12], glass),
  )
  boat.scale.setScalar(size)
  return boat
}

export function harborScene() {
  const port = new THREE.Group()
  port.add(shoreline(), docks())
  for (const [x, z, direction] of [
    [-71, 36, 1.1],
    [-45, 61, -0.3],
    [53, 44, 0.3],
    [63, -31, 1.6],
    [-81, -20, -0.26],
    [32, 63, -0.9],
    [117, 42, 0.53],
  ]) {
    const craft = tender(0.52)
    craft.position.set(x, 0.22, z)
    craft.rotation.y = direction
    port.add(craft)
  }
  return port
}

export function airship() {
  const craft = new THREE.Group()
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), roof)
  body.scale.set(4.8, 1.95, 2.4)
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8), iron)
  cabin.position.set(-0.35, -1.7, 0)
  cabin.scale.set(1.7, 0.64, 1.1)
  craft.add(
    body,
    cabin,
    block([4.1, 0, 0], [1.2, 0.3, 4], iron),
    block([4, 1.4, 0], [1.45, 2.2, 0.27], iron),
  )
  return craft
}
