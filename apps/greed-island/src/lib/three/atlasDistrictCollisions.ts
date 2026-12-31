import { InstancedMesh, Matrix4, Mesh, Vector3, type Box3 } from 'three'
import {
  atlasDistricts,
  districtCoordinates,
  districtGap,
  soufrabiStreetHeight,
} from '@black-whale/island-kit/atlasDistricts'
import type { Point } from '@black-whale/island-kit/geography'
import { limeiroGround } from '@black-whale/island-kit/limeiroGround'
import { atlasDistrictSources } from './atlasDistrictSources'

const tileSize = 4
type Colliders = Map<string, Box3[]>
const districtColliders = new Map<string, Colliders>()

function tileKey(x: number, z: number) {
  return `${x}:${z}`
}

function buildColliders(entry: string, scale: number) {
  const model = atlasDistrictSources[entry](true)
  model.updateMatrixWorld(true)
  const tiles: Colliders = new Map()
  const transform = new Matrix4()
  const size = new Vector3()

  function addBounds(bounds: Box3) {
    bounds.getSize(size)
    if (size.y * scale < 0.38 || Math.max(size.x, size.z) * scale < 0.26) return
    // Large terrain surfaces and terraces are handled by the walking height profile.
    if (size.x > 8 && size.z > 3 && size.y < 3.3) return
    if (bounds.max.y < 0.14) return
    for (
      let x = Math.floor(bounds.min.x / tileSize);
      x <= Math.floor(bounds.max.x / tileSize);
      x++
    ) {
      for (
        let z = Math.floor(bounds.min.z / tileSize);
        z <= Math.floor(bounds.max.z / tileSize);
        z++
      ) {
        const key = tileKey(x, z)
        const bucket = tiles.get(key)
        if (bucket) bucket.push(bounds)
        else tiles.set(key, [bounds])
      }
    }
  }

  model.traverse((part) => {
    if (!(part instanceof Mesh)) return
    if (part.userData.vegetation && part.geometry.type !== 'CylinderGeometry') return
    part.geometry.computeBoundingBox()
    const bounds = part.geometry.boundingBox!
    if (part instanceof InstancedMesh) {
      for (let index = 0; index < part.count; index++) {
        part.getMatrixAt(index, transform)
        addBounds(bounds.clone().applyMatrix4(transform.premultiply(part.matrixWorld)))
      }
    } else {
      const worldBounds = bounds.clone().applyMatrix4(part.matrixWorld)
      const opening = part.userData.walkingOpening
      if (opening) {
        const left = worldBounds.clone()
        const right = worldBounds.clone()
        left.max.x = -opening
        right.min.x = opening
        addBounds(left)
        addBounds(right)
      } else {
        addBounds(worldBounds)
      }
    }
  })
  return tiles
}

function overlapsWalker(
  { min, max }: Box3,
  { x, z }: { x: number; z: number },
  [feet, head]: [number, number],
) {
  return x > min.x && x < max.x && z > min.z && z < max.z && max.y > feet && min.y < head
}

function districtFloor(entry: string, x: number, z: number) {
  if (entry === '24') return limeiroGround(x, z)
  if (entry === '22') return soufrabiStreetHeight(x, z) ?? 0.06
  return entry === '21' ? 0.84 : 0
}

export function atlasDistrictObstacle(point: Point) {
  let top = 0
  for (const district of atlasDistricts) {
    if (district.entry === '48' || districtGap(district, point) > 0.5) continue
    const [x, z] = districtCoordinates(district, point)
    let tiles = districtColliders.get(district.entry)
    if (!tiles) {
      tiles = buildColliders(district.entry, district.scale)
      districtColliders.set(district.entry, tiles)
    }
    const floor = districtFloor(district.entry, x, z)
    const feet = floor + 0.36 / district.scale
    const head = floor + 1.64 / district.scale
    const bucket = tiles.get(tileKey(Math.floor(x / tileSize), Math.floor(z / tileSize)))
    for (const bounds of bucket ?? []) {
      if (overlapsWalker(bounds, { x, z }, [feet, head])) {
        top = Math.max(top, (bounds.max.y - floor) * district.scale)
      }
    }
  }
  return top
}
