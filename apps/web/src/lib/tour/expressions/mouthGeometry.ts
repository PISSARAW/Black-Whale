import type { BufferGeometry, Mesh, Object3D } from 'three'
import type { HumanFigureBuild } from '../humanFigure'
import { prepareCurveExpressionMouth } from './curveMouthGeometry'
import { prepareToothedExpressionMouth } from './toothedMouthGeometry'

type Three = HumanFigureBuild['THREE']
const CACHE = new Map<string, BufferGeometry>()

/** Native targets survive GLB export even when callers strip the mesh's user data. */
function hasExpressionTargets({ morphTargetDictionary: targets }: Mesh) {
  return targets?.jawOpen === 0 && targets.pain === 1 && targets.smile === 2
}

/** Three shared GPU morphs on the existing mouth: no additional meshes or draw calls. */
export function prepareExpressionMouth(options: { THREE: Three; mouth: Mesh; head: Object3D }) {
  const { THREE, mouth, head } = options
  if (hasExpressionTargets(mouth)) return
  if (mouth.userData.expressionTeeth) return prepareToothedExpressionMouth({ THREE, mouth })
  const skin = expressionFaceSurface(head)
  if (mouth.userData.expressionCurve)
    return prepareCurveExpressionMouth({
      THREE,
      mouth,
      project: mouthProjector(THREE, mouth, skin),
    })
  const key = `${head.name}:${mouth.geometry.uuid}:${skin?.geometry.uuid ?? ''}:${skin?.parent?.scale.toArray()}`
  let geometry = CACHE.get(key)
  if (!geometry) {
    geometry = mouthRibbon(THREE, mouth.geometry)
    const project = mouthProjector(THREE, mouth, skin)
    const points = geometry.getAttribute('position')
    const point = new THREE.Vector3()
    for (let i = 0; i < points.count; i++) {
      point.fromBufferAttribute(points, i)
      points.setZ(i, project(point))
    }
    geometry.computeVertexNormals()
    geometry.userData.sharedHuman = true
    geometry.morphTargetsRelative = true
    geometry.morphAttributes.position = [0, 1, 2].map((kind) =>
      mouthTarget({ THREE, project, geometry: geometry! }, kind),
    )
    geometry.computeBoundingSphere()
    CACHE.set(key, geometry)
  }
  mouth.geometry = geometry
  mouth.updateMorphTargets()
}

function mouthTarget(
  options: { THREE: Three; project: ReturnType<typeof mouthProjector>; geometry: BufferGeometry },
  kind: number,
) {
  const { THREE, project, geometry } = options
  const source = geometry.getAttribute('position')
  const positions = new Float32Array(source.count * 3)
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  const centre = box.getCenter(new THREE.Vector3())
  const halfWidth = Math.max(0.001, (box.max.x - box.min.x) / 2)
  for (let i = 0; i < source.count; i++) {
    const edge = (source.getX(i) - centre.x) / halfWidth
    const middle = 1 - Math.abs(edge)
    const upper = i % 2 === 0 ? 1 : -1
    const x = source.getX(i) + edge * (kind === 1 ? 0.005 : 0.002)
    const opening = kind === 0 ? 0.006 : 0.014
    const y =
      source.getY(i) +
      (kind === 2
        ? (edge * edge - 0.4) * 0.012
        : upper * Math.sin((middle * Math.PI) / 2) * opening)
    const point = new THREE.Vector3(x, y, source.getZ(i))
    point.z = project(point)
    positions[i * 3] = point.x - source.getX(i)
    positions[i * 3 + 1] = point.y - source.getY(i)
    positions[i * 3 + 2] = point.z - source.getZ(i)
  }
  const target = new THREE.Float32BufferAttribute(positions, 3)
  target.name = ['jawOpen', 'pain', 'smile'][kind]
  return target
}

/** Preserve the authored outline while giving the lips enough vertices to curve. */
function mouthRibbon(THREE: Three, original: BufferGeometry) {
  const source = original.getAttribute('position')
  const points = Array.from({ length: source.count }, (_, i) =>
    new THREE.Vector3().fromBufferAttribute(source, i),
  )
  // PlaneGeometry stores rows, whereas polygonColumn walks the perimeter.
  if (original.type === 'PlaneGeometry' && points.length === 4)
    points.splice(2, 2, points[3], points[2])
  const min = Math.min(...points.map((p) => p.x)),
    max = Math.max(...points.map((p) => p.x))
  const columns = [
    ...new Set([
      ...points.map((p) => p.x),
      ...Array.from({ length: 25 }, (_, i) => min + ((max - min) * i) / 24),
    ]),
  ].sort((a, b) => a - b)
  const positions: number[] = [],
    indices: number[] = []
  columns.forEach((x, index) => {
    const intersections = polygonColumn(points, x)
    for (const point of [intersections.at(-1)!, intersections[0]])
      positions.push(x, point.y, point.z)
    if (index > 0) {
      const a = (index - 1) * 2
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  return geometry
}

function polygonColumn(points: import('three').Vector3[], x: number) {
  const intersections: import('three').Vector3[] = []
  points.forEach((a, index) => {
    const b = points[(index + 1) % points.length]
    if (Math.abs(b.x - a.x) < 1e-8) return
    const t = (x - a.x) / (b.x - a.x)
    if (t >= -1e-6 && t <= 1 + 1e-6)
      intersections.push(a.clone().lerp(b, Math.max(0, Math.min(1, t))))
  })
  return intersections.sort((a, b) => a.y - b.y)
}

/** Fitted once at construction, including Kurapika's curved lower face. */
function mouthProjector(THREE: Three, mouth: Mesh, skin?: Mesh) {
  const ray = new THREE.Raycaster()
  skin?.updateWorldMatrix(true, false)
  return (point: import('three').Vector3) => {
    if (!skin) return point.z
    // A ray exactly on a lathed skull’s seam can pass between the two edge triangles.
    const sample = point.clone()
    if (Math.abs(sample.x) < 1e-7) sample.x = 1e-7
    const origin = mouth.localToWorld(sample.clone().setZ(1))
    const direction = mouth.localToWorld(sample.setZ(-1)).sub(origin).normalize()
    ray.set(origin, direction)
    const contact = ray.intersectObject(skin, false)[0]
    return contact ? mouth.worldToLocal(contact.point).z + 0.0018 : point.z
  }
}

function expressionFaceSurface(head: Object3D) {
  const face =
    head.getObjectByName('manga-face') ??
    head.getObjectByName('kurapika-face') ??
    head.getObjectByName('franklin-square-jaw') ??
    head.getObjectByName('human-face')
  return face?.children[1] as Mesh | undefined
}
