import type { Group, Mesh } from 'three'
import type { HumanHeadBuild } from './humanHead'
import { mergeHumanDetails } from './humanDetailGeometry'
import { kurapikaLock } from './kurapikaGeometry'

/** The two lips share their corners, even when the jaw opens in a close-up. */
function benjaminLips(THREE: HumanHeadBuild['THREE']) {
  const positions: number[] = []
  const indices: number[] = []
  const jawOpen: number[] = []
  const pain: number[] = []
  const smile: number[] = []
  const steps = 32
  for (let i = 0; i <= steps; i++) {
    const u = (2 * i) / steps - 1
    const taper = (1 - u * u) ** 0.83
    const tip = i === 0 || i === steps
    const top = positions.length / 3
    for (const edge of tip ? [0] : [0.53, -1.11]) {
      positions.push(0.053 * u, -0.0038 * u * u + edge * 0.0021 * taper, -0.003 * u * u)
      jawOpen.push(-0.0035 * u, 0.001 + edge * 0.014 * taper, 0)
      pain.push(0.005 * u, edge * 0.017 * taper, 0)
      smile.push(0.002 * u, (u * u - 0.4) * 0.012, 0)
    }
    if (i > 1) indices.push(top - 2, top - 1, top)
    if (!tip) indices.push(top - 1, top + 1, top)
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  shape.morphTargetsRelative = true
  // Keep the Tour/Clash expression order and carry the same named controls into GLB.
  shape.morphAttributes.position = Object.entries({ jawOpen, pain, smile }).map(([name, data]) => {
    const target = new THREE.Float32BufferAttribute(data, 3)
    target.name = name
    return target
  })
  return shape
}

export function benjaminMouth({ THREE, geometry, glow }: HumanHeadBuild) {
  const mouth = new THREE.Mesh(
    geometry(THREE, 'manga:benjamin-mouth', () => benjaminLips(THREE)),
    glow(0x33161b, 1),
  )
  mouth.position.set(0, -0.109, 0.182)
  return mouth
}

/** Benjamin's temple tufts and stern facial folds come from the supplied manga close-ups. */
export function addBenjaminDetails(build: HumanHeadBuild, head: Group) {
  if (build.profile.likeness !== 'prince-benjamin') return
  const { THREE, geometry, materials, glow } = build
  // Clear the broad neck when the prince looks down, as in Little Brother.
  head.position.y += 0.018
  head.position.z = 0.029
  const wings = new THREE.Mesh(
    geometry(THREE, 'manga:benjamin-temple-tufts', () => {
      const parts = []
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++)
          parts.push(
            kurapikaLock(THREE, {
              width: 0.021,
              depth: 0.013,
              points: [
                [side * 0.16, 0.08 - i * 0.035, -0.015],
                [side * 0.21, 0.1 - i * 0.035, -0.02],
                [side * 0.26, 0.08 - i * 0.035, -0.03],
                [side * 0.29, 0.14 - i * 0.035, -0.03],
              ],
            }),
          )
      return mergeHumanDetails(parts)
    }),
    materials.hairInk,
  )
  wings.name = 'benjamin-temple-tufts'
  head.add(wings)
  const skin = head.getObjectByName('manga-face')!.children[1] as Mesh
  const creases = new THREE.Mesh(
    geometry(THREE, `manga:benjamin-facial-folds:${skin.geometry.uuid}`, () => {
      const parts = []
      for (const side of [-1, 1]) {
        parts.push(
          new THREE.PlaneGeometry(0.003, 0.061)
            .rotateZ(side * 0.16)
            .translate(side * 0.018, 0.086, 0.18),
        )
        parts.push(
          new THREE.PlaneGeometry(0.003, 0.09, 1, 8)
            .rotateZ(side * -0.13)
            .translate(side * 0.12, -0.09, 0.174),
        )
      }
      const folds = mergeHumanDetails(parts)
      const points = folds.getAttribute('position')
      const surface = new THREE.Mesh(skin.geometry, skin.material)
      const ray = new THREE.Raycaster()
      ray.ray.direction.set(0, 0, -1)
      for (let i = 0; i < points.count; i++) {
        ray.ray.origin.set(points.getX(i), points.getY(i), 1)
        const hit = ray.intersectObject(surface)[0]
        if (hit) points.setZ(i, hit.point.z + 0.002)
      }
      folds.computeVertexNormals()
      return folds
    }),
    glow(0x79604c, 0.65),
  )
  creases.name = 'benjamin-facial-folds'
  head.add(creases)
}
