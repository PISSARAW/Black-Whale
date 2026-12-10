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
      { color: '#6f8c46', at: [0, 0, 0] },
    )

  const left: [number, number][] = []
  const right: [number, number][] = []
  for (let z = -15; z <= 18; z += 1.5) {
    const halfWidth = 2.92 + Math.max(0, z) * 0.025 + 0.1 * Math.sin(z * 0.8)
    left.push([track(z) - halfWidth, z])
    right.push([track(z) + halfWidth, z])
  }
  mesh('dirt approach', () => soilShape([...left, ...right.reverse()]), {
    color: '#e8d39b',
    at: [0, 0.013, 0],
  })

  function dressTheTrack() {
    for (let i = 0; i < 48; i++) {
      const z = -14 + i * 0.644
      const x = track(z) + Math.sin(i * 2.1) * 2.66
      ovoid(i % 3 === 0 ? '#d9c485' : '#ecdba6', [0.12 + (i % 5) * 0.09, 0.016, 0.06], {
        at: [x, 0.022, z],
      })
    }

    for (const side of [-1, 1]) {
      const x = track(1.7) + side * 3.28
      tube({
        color: '#d7d2c0',
        top: 0.46,
        bottom: 0.51,
        height: 5.08,
        at: [x, 2.54, 1.7],
        sides: 14,
      })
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
  }
  dressTheTrack()

  const darkTrim = '#504054'
  function house({
    x,
    z,
    w,
    floors,
    wall,
    roof,
    facing = 0,
  }: {
    x: number
    z: number
    w: number
    floors: number
    wall: string
    roof: string
    facing?: number
  }) {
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

  house({ x: 0.9, z: -15.4, w: 5.7, floors: 3, wall: '#d7cf9f', roof: '#554052' })
  house({ x: -5.65, z: -15.2, w: 3.75, floors: 2, wall: '#c1938b', roof: '#733e4d', facing: 0.1 })
  house({ x: 6.75, z: -16.3, w: 3.5, floors: 2, wall: '#d2ad98', roof: '#a56850', facing: -0.13 })
  house({ x: -10.2, z: -13.1, w: 3.65, floors: 2, wall: '#ae807e', roof: '#7f4b52', facing: 0.2 })
  house({ x: 10.2, z: -12.9, w: 3.1, floors: 2, wall: '#e1c0ae', roof: '#a86d55', facing: -0.13 })
  house({ x: -4.5, z: -18.3, w: 2, floors: 4, wall: '#a18f8b', roof: '#6c5363' })
  house({ x: 7.75, z: -19.3, w: 2, floors: 4, wall: '#bda991', roof: '#786061' })

  function plantTracksideTrees() {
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
        ovoid(foliage[(i + 1) % 5], [radius * 1.22, radius, radius * 1.13], {
          at: [x, radius * 0.56, z],
          angular: true,
        })
      }
    }
  }
  plantTracksideTrees()

  function batchRepeatedMeshes() {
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
  }
  batchRepeatedMeshes()
  return root
}
