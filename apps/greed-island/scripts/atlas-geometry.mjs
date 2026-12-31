import { createHash } from 'node:crypto'

function signature(object) {
  const { geometry, material } = object
  const hash = createHash('sha256')
  hash.update(geometry.type)
  for (const name of Object.keys(geometry.attributes).sort()) {
    const { array } = geometry.attributes[name]
    hash.update(name)
    hash.update(Buffer.from(array.buffer, array.byteOffset, array.byteLength))
  }
  if (geometry.index) {
    const { array } = geometry.index
    hash.update(Buffer.from(array.buffer, array.byteOffset, array.byteLength))
  }
  for (const entry of [material].flat()) {
    hash.update(entry.type)
    hash.update(entry.color?.getHexString() ?? '')
  }
  return hash.digest('hex')
}

function hasPositions(object) {
  return (
    (object.isMesh || object.isLine || object.isPoints) &&
    object.geometry.attributes.position?.count
  )
}

export function atlasGeometry(root, seen = new Set()) {
  const parts = new Map()
  root.traverseVisible((object) => {
    if (!hasPositions(object) || seen.has(object)) return
    seen.add(object)
    const key = signature(object)
    const instances = object.isInstancedMesh ? object.count : 1
    const part = parts.get(key)
    if (part) part.instances += instances
    else
      parts.set(key, {
        name: object.name || object.parent?.name || object.geometry.type,
        geometry: object.geometry.type,
        instances,
      })
  })
  return parts
}

export function compareAtlasGeometry(reference, models) {
  const installed = new Map()
  const seen = new Set()
  for (const model of models) {
    for (const [key, { instances }] of atlasGeometry(model, seen)) {
      installed.set(key, (installed.get(key) ?? 0) + instances)
    }
  }
  const exact = []
  const unmatched = []
  let referencePieces = 0
  let matchedPieces = 0
  for (const [key, { instances, ...part }] of atlasGeometry(reference)) {
    const matched = Math.min(instances, installed.get(key) ?? 0)
    referencePieces += instances
    matchedPieces += matched
    if (matched) exact.push({ key, ...part, instances: matched })
    if (matched < instances) unmatched.push({ key, ...part, instances: instances - matched })
  }
  return { referencePieces, matchedPieces, exact, unmatched }
}
