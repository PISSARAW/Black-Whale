import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

const outfits = [
  { name: 'young-paku-pinafore', length: 0.442, width: 0.249 },
  { name: 'sheera-skirt', length: 0.351, width: 0.229 },
  { name: 'salassa-skirt', length: 0.301, width: 0.214 },
]

function lapGeometry(length: number, width: number) {
  const shape = [
    { depth: -0.128, width: 0.165, top: 0.089, bottom: -0.056 },
    { depth: -0.058, width: width * 0.92, top: 0.136, bottom: -0.057 },
    { depth: 0.035, width: width * 0.99, top: 0.129, bottom: -0.059 },
    { depth: length * 0.41, width, top: 0.114, bottom: -0.063 },
    { depth: length * 0.73, width: width * 0.98, top: 0.108, bottom: -0.067 },
    { depth: length * 0.93, width: width * 0.94, top: 0.103, bottom: -0.047 },
    { depth: length, width: width * 0.9, top: 0.079, bottom: -0.053 },
  ]
  const vertices: number[] = []
  const faces: number[] = []
  const segments = 25
  shape.forEach((section, row) => {
    for (let side = 0; side < segments; side++) {
      const angle = (side * Math.PI) / (segments - 1)
      const x = Math.cos(angle)
      const curve = Math.sin(angle) ** 0.26
      const y = THREE.MathUtils.lerp(section.bottom, section.top, curve)
      const pleat = (row / (shape.length - 1)) * 0.006 * Math.cos(angle * 10)
      vertices.push(x * (section.width + pleat), y + pleat, section.depth + pleat)
      if (row === 0 || side === segments - 1) continue
      const current = row * segments + side
      const next = current + 1
      faces.push(current - segments, next, current, current - segments, next - segments, next)
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

export function prepareLapCloth(cast: CastModel) {
  for (const outfit of outfits) {
    const skirt = cast.rig.pelvis.getObjectByName(outfit.name)
    if (!(skirt instanceof THREE.Mesh) || Array.isArray(skirt.material)) continue
    const material = skirt.material.clone()
    material.side = THREE.DoubleSide
    const cloth = new THREE.Mesh(lapGeometry(outfit.length, outfit.width), material)
    cloth.name = 'auditorium-folded-skirt'
    cloth.castShadow = true
    skirt.visible = false
    cast.model.root.add(cloth)
    return cloth
  }
  return null
}
