import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

// Bunzen, episode 65 (2011), 11:27–11:56. The visible approach connects
// the wooded side to the first fronts. Heights and the skyline behind them are interpretive.
export function build(onTerrain = false): THREE.Group {
  const { root, mesh, box, tube, ovoid, gable, tree } = atlasKit()
  root.name = 'Bunzen'

  function soilShape(points: readonly (readonly [number, number])[]) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
    return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)
  }

  function track(z: number) {
    return -1.35 * Math.sin((z + 1) * 0.085)
  }

  const perimeter = [
    [-12.7, -17],
    [-6.6, -20.6],
    [7, -20.6],
    [13.3, -15.8],
    [14.2, 1.1],
    [12, 14.3],
    [7.6, 18.6],
    [-8.7, 18.6],
    [-13, 14.7],
    [-14.1, 0],
  ] as const
  const outline = new THREE.Shape(perimeter.map(([x, z]) => new THREE.Vector2(x, -z)))
  if (!onTerrain)
    mesh(
      'turf',
      () =>
        new THREE.ExtrudeGeometry(outline, { depth: 0.34, bevelEnabled: false })
          .rotateX(-Math.PI / 2)
          .translate(0, -0.34, 0),
      '#6f8c46',
      [0, 0, 0],
    )

  const left: [number, number][] = []
  const right: [number, number][] = []
  for (let z = -15; z <= 18; z += 1.5) {
    const halfWidth = 2.92 + Math.max(0, z) * 0.025 + 0.1 * Math.sin(z * 0.8)
    left.push([track(z) - halfWidth, z])
    right.push([track(z) + halfWidth, z])
  }
  mesh('dirt approach', () => soilShape([...left, ...right.reverse()]), '#e8d39b', [0, 0.013, 0])
  for (let i = 0; i < 48; i++) {
    const z = -14 + i * 0.644
    const x = track(z) + Math.sin(i * 2.1) * 2.66
    ovoid(i % 3 === 0 ? '#d9c485' : '#ecdba6', [0.12 + (i % 5) * 0.09, 0.016, 0.06], [x, 0.022, z])
  }

  for (const side of [-1, 1]) {
    const x = track(1.7) + side * 3.28
    tube('#d7d2c0', 0.46, 0.51, 5.08, [x, 2.54, 1.7], 14)
    // Restrained colored streaks repeat the grain from the 2011 entrance close-up.
    for (let line = 0; line < 5; line++) {
      const bearing = 0.65 + line * 0.65
      const streak = box(
        line % 2 ? '#c1bbb0' : '#e5ddd0',
        [0.028, 3.75 - line * 0.2, 0.024],
        [x + Math.cos(bearing) * 0.475, 2.4 + (line % 2) * 0.2, 1.7 + Math.sin(bearing) * 0.475],
      )
      streak.rotation.y = -bearing
    }
    if (side > 0) {
      for (let mark = 0; mark < 7; mark++) {
        const stroke = box(
          '#958d79',
          [0.12 + (mark % 2) * 0.08, 0.027, 0.026],
          [x - 0.035 + Math.sin(mark * 2) * 0.031, 3.64 - mark * 0.19, 2.188],
        )
        stroke.rotation.z = Math.sin(mark * 1.9) * 0.7
      }
    }
  }

  const darkTrim = '#504054'
  function house(
    x: number,
    z: number,
    w: number,
    floors: number,
    wall: string,
    roof: string,
    facing = 0,
  ) {
    const h = 1.56 * floors
    const d = 3.9
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, z],
        size: [w, h, d],
        wall,
        roof,
        yaw: facing,
        floors,
        use: floors >= 3 ? 'inn' : 'home',
      })
    )
      return
    const shell = box(wall, [w, h, d], [x, h / 2, z])
    shell.rotation.y = facing
    const roofMesh = gable(roof, [w + 0.58, w * 0.36, d + 0.55], [x, h, z])
    roofMesh.rotation.y = facing
    const frontX = x + Math.sin(facing) * (d / 2 + 0.018)
    const frontZ = z + Math.cos(facing) * (d / 2 + 0.018)
    for (let floor = 0; floor < floors; floor++) {
      for (let bay = -1; bay <= 1; bay++) {
        const local = (bay * w) / 3.7
        const at = [
          frontX + Math.cos(facing) * local,
          0.85 + floor * 1.56,
          frontZ - Math.sin(facing) * local,
        ] as const
        box(darkTrim, [0.71, 0.95, 0.055], at).rotation.y = facing
        box(
          floor === 0 ? '#a2ad80' : '#9daae1',
          [0.56, 0.78, 0.034],
          [at[0] + Math.sin(facing) * 0.038, at[1], at[2] + Math.cos(facing) * 0.038],
        ).rotation.y = facing
      }
      box(darkTrim, [w + 0.065, 0.12, 0.06], [frontX, floor * 1.56 + 0.12, frontZ]).rotation.y =
        facing
    }
  }

  house(0.9, -15.4, 5.7, 3, '#d7cf9f', '#554052')
  house(-5.65, -15.2, 3.75, 2, '#c1938b', '#733e4d', 0.1)
  house(6.75, -16.3, 3.5, 2, '#d2ad98', '#a56850', -0.13)
  house(-10.2, -13.1, 3.65, 2, '#ae807e', '#7f4b52', 0.2)
  house(10.2, -12.9, 3.1, 2, '#e1c0ae', '#a86d55', -0.13)
  house(-4.5, -18.3, 2, 4, '#a18f8b', '#6c5363')
  house(7.75, -19.3, 2, 4, '#bda991', '#786061')

  const foliage = ['#435f35', '#53803e', '#648c3f', '#709343', '#8ba94c'] as const
  for (const side of [-1, 1]) {
    for (let index = 0; index < 19; index++) {
      const z = -13 + index * 1.52
      const x = track(z) + side * (4.1 + (index % 4) * 1.17)
      const height = 2.75 + ((index * 13 + side + 1) % 9) * 0.45
      tree([x, 0, z], height, foliage[(index + (side < 0 ? 1 : 0)) % foliage.length])
      if (index % 2 === 0)
        tree([x + side * 3.55, 0, z - 0.5], height * 1.13, foliage[(index + 2) % 5])
    }
    for (let i = 0; i < 38; i++) {
      const z = -11.2 + i * 0.742
      const x = track(z) + side * (3.45 + ((i * 13) % 21) * 0.21)
      const radius = 0.28 + (i % 5) * 0.13
      ovoid(
        foliage[(i + 1) % 5],
        [radius * 1.22, radius, radius * 1.13],
        [x, radius * 0.56, z],
        true,
      )
    }
  }
  const groups = new Map<string, THREE.Mesh[]>()
  for (const object of root.children) {
    if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) continue
    const key = `${object.geometry.id}/${object.material.id}`
    const matches = groups.get(key)
    if (matches) matches.push(object)
    else groups.set(key, [object])
  }
  for (const matches of groups.values()) {
    if (matches.length < 3) continue
    const { geometry, material } = matches[0]
    const instances = new THREE.InstancedMesh(geometry, material, matches.length)
    for (const [index, object] of matches.entries()) {
      object.updateMatrix()
      instances.setMatrixAt(index, object.matrix)
    }
    instances.computeBoundingBox()
    root.remove(...matches)
    root.add(instances)
  }
  return root
}
