import type { BufferGeometry, Group, Mesh, Object3D } from 'three'
import { humanGeometryVariant } from './humanGeometryVariant'
import type { HumanFigureBuild } from './humanFigure'

type Three = HumanFigureBuild['THREE']
type Jaw = { y: number; z: number }
const jaws = new WeakMap<BufferGeometry, Jaw>()
const fitted = new WeakSet<Object3D>()

// Measure the actual chin once per shared skull. The last part of the chin
// turns under into the throat, so take the section above that join.
function jawSection(THREE: Three, skin: Mesh): Jaw {
  const shape = skin.geometry
  const cached = jaws.get(shape)
  if (cached) return cached
  if (!shape.boundingBox) shape.computeBoundingBox()
  const y = shape.boundingBox!.min.y * 0.84
  const surface = new THREE.Mesh(shape, skin.material)
  const ray = new THREE.Raycaster(new THREE.Vector3(0, y, 1), new THREE.Vector3(0, 0, -1))
  const z = ray.intersectObject(surface, false)[0]?.point.z ?? 0
  const jaw = { y, z }
  jaws.set(shape, jaw)
  return jaw
}

// The rear of a straight cylinder otherwise ends in a ledge when the head tilts.
function shapeNape(source: BufferGeometry) {
  const shape = source.clone()
  const points = shape.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    if (points.getY(i) <= 0) continue
    const z = points.getZ(i)
    points.setX(i, points.getX(i) * 0.79)
    if (z < 0) {
      points.setY(i, points.getY(i) - z * 0.58)
      points.setZ(i, z * 0.52)
    }
  }
  shape.computeVertexNormals()
  shape.computeBoundingBox()
  shape.computeBoundingSphere()
  return shape
}

function neckClearance(head: Object3D, neck: Mesh, front: number) {
  if (!neck.geometry.boundingBox) neck.geometry.computeBoundingBox()
  const depth = neck.geometry.boundingBox!.max.z
  const overlap = neck.position.z + depth - front
  if (overlap <= 0) return
  // Keep the collar width. Share the correction between the carriage of
  // the head and the depth of the throat so the nape stays inside the skull.
  const taper = Math.min(depth * 0.23, overlap * 0.32)
  neck.geometry = humanGeometryVariant(neck.geometry, 'tour:jaw-clearance', shapeNape)
  // Aura skins are attached before the close-up fit and share their parent's geometry.
  for (const layer of neck.children) {
    if (layer.name.startsWith('nen-skin-')) (layer as Mesh).geometry = neck.geometry
  }
  neck.scale.z *= 1 - taper / depth
  const retreat = Math.min(depth * 0.3, (overlap - taper) * 0.42)
  neck.position.z -= retreat
  head.position.z += overlap - taper - retreat
}

function lowerCollar(node: Object3D, jaw: Jaw) {
  if (!/(standing-collar|puffer-collar|high-collar|cowl-neck)$/.test(node.name)) return
  const collar = node as Mesh
  if (!collar.isMesh || collar.geometry.type !== 'CylinderGeometry') return
  if (!collar.geometry.boundingBox) collar.geometry.computeBoundingBox()
  const { min, max } = collar.geometry.boundingBox!
  if (max.z * collar.scale.z + collar.position.z < jaw.z) return
  const base = collar.position.y + min.y * collar.scale.y
  const height = (max.y - min.y) * collar.scale.y
  const inset = Math.min(height * 0.65, base + height - jaw.y)
  if (inset <= 0) return
  collar.scale.y *= 1 - inset / height
  collar.position.y = base - min.y * collar.scale.y
}

/** Fit the near rig once, before the game or a GLB exporter borrows its joints. */
export function fitHumanJaw(THREE: Three, head: Group) {
  const body = head.parent
  if (!body || fitted.has(head)) return
  const face = head.children.find((part) =>
    ['manga-face', 'kurapika-face', 'franklin-square-jaw', 'human-face'].includes(part.name),
  )
  const skin = face?.children[1] as Mesh | undefined
  const neck = body.children.find(
    (part) =>
      part.name === 'manga-neck' || part.name === 'kurapika-neck' || part.name === 'human-neck',
  ) as Mesh | undefined
  if (!skin?.isMesh || !neck?.isMesh) return
  fitted.add(head)
  const section = jawSection(THREE, skin)
  // Reserve the downward nod and three-quarter turn used by dialogue.
  // Clash enlarges the head vertically by up to 12 percent.
  const y = section.y * face!.scale.y * skin.scale.y * head.scale.y
  const z = section.z * face!.scale.z * skin.scale.z * head.scale.z
  const pitch = 0.24
  const front = (z * Math.cos(pitch) + y * 1.12 * Math.sin(pitch)) * Math.cos(0.32) - 0.008
  const bottom = head.position.y + y * Math.cos(pitch) - z * Math.sin(pitch) - 0.004
  neckClearance(head, neck, head.position.z + front)
  for (const part of body.children) lowerCollar(part, { y: bottom, z: head.position.z + front })
}
