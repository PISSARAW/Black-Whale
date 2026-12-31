import * as THREE from 'three'

type Triple = readonly [number, number, number]
type Tint = THREE.ColorRepresentation

export function atlasKit() {
  const root = new THREE.Group()
  const surfaces = new Map<Tint, THREE.MeshStandardMaterial>()
  const geometries = new Map<string, THREE.BufferGeometry>()

  function surface(color: Tint) {
    let material = surfaces.get(color)
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color, roughness: 0.88 })
      surfaces.set(color, material)
    }
    return material
  }

  function mesh(
    key: string,
    create: () => THREE.BufferGeometry,
    { color, at }: { color: Tint; at: Triple },
  ) {
    let geometry = geometries.get(key)
    if (!geometry) {
      geometry = create()
      geometries.set(key, geometry)
    }
    const object = new THREE.Mesh(geometry, surface(color))
    object.position.set(...at)
    root.add(object)
    return object
  }

  function box(color: Tint, size: Triple, at: Triple) {
    return mesh(`box-${size.join(',')}`, () => new THREE.BoxGeometry(...size), { color, at })
  }

  function tube({
    color,
    top,
    bottom,
    height,
    at,
    sides = 10,
  }: {
    color: Tint
    top: number
    bottom: number
    height: number
    at: Triple
    sides?: number
  }) {
    return mesh(
      `tube-${top},${bottom},${height},${sides}`,
      () => new THREE.CylinderGeometry(top, bottom, height, sides),
      { color, at },
    )
  }

  function ovoid(
    color: Tint,
    size: Triple,
    { at, angular = false }: { at: Triple; angular?: boolean },
  ) {
    const object = mesh(
      angular ? 'angular' : 'round',
      () => (angular ? new THREE.IcosahedronGeometry(1, 0) : new THREE.SphereGeometry(1, 12, 8)),
      { color, at },
    )
    object.scale.set(...size)
    return object
  }

  function gable(color: Tint, [width, height, depth]: Triple, at: Triple) {
    return mesh(
      `gable-${width},${height},${depth}`,
      () => {
        const section = new THREE.Shape()
          .moveTo(-width / 2, 0)
          .lineTo(width / 2, 0)
          .lineTo(0, height)
          .closePath()
        return new THREE.ExtrudeGeometry(section, { depth, bevelEnabled: false }).translate(
          0,
          0,
          -depth / 2,
        )
      },
      { color, at },
    )
  }

  function tree([x, y, z]: Triple, height: number, foliage = '#4c6642') {
    const trunk = tube({
      color: '#634a36',
      top: height * 0.028,
      bottom: height * 0.064,
      height: height * 0.74,
      at: [x, y + height * 0.37, z],
      sides: 8,
    })
    const crown = ovoid(foliage, [height * 0.3, height * 0.27, height * 0.28], {
      at: [x, y + height * 0.83, z],
      angular: true,
    })
    const tree = {}
    trunk.userData.vegetation = tree
    crown.userData.vegetation = tree
  }

  return { root, mesh, box, tube, ovoid, gable, tree, surface }
}
