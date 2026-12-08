import * as T from 'three'

const outlineMaterials = new WeakMap<T.Material, T.Material>()
const outlineGeometry = new WeakMap<T.BufferGeometry, T.BufferGeometry>()

function preserveContour(object: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>) {
  const { geometry, material } = object
  let turned = outlineGeometry.get(geometry)
  if (!turned) {
    const copy = geometry.clone()
    const count = geometry.getAttribute('position').count
    const winding = geometry.index
      ? Array.from(geometry.index.array)
      : Array.from({ length: count }, (_, i) => i)
    for (let i = 0; i < winding.length; i += 3)
      [winding[i + 1], winding[i + 2]] = [winding[i + 2], winding[i + 1]]
    copy.setIndex(winding)
    outlineGeometry.set(geometry, copy)
    turned = copy
  }
  let ink = outlineMaterials.get(material)
  if (!ink) {
    ink = material.clone()
    ink.side = T.FrontSide
    outlineMaterials.set(material, ink)
  }
  object.geometry = turned
  object.material = ink as T.MeshBasicMaterial
}

export function makePortable(root: T.Object3D) {
  const remove: T.Object3D[] = []
  root.traverse((object) => {
    if (!object.visible) remove.push(object)
    if (!(object instanceof T.Mesh)) return
    const base = object.material
    if (Array.isArray(base)) return
    if (base instanceof T.ShaderMaterial) remove.push(object)
    else if (base instanceof T.MeshBasicMaterial && base.side === T.BackSide) {
      preserveContour(object as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>)
    }
    const a = object.geometry.getAttribute('position')
    if (!a || !a.count) throw new Error(`Empty geometry: ${object.name}`)
  })
  for (const node of remove) node.removeFromParent()
  return root
}
