import type * as Three from 'three'
import type { SceneryKit } from '@black-whale/clash/stageKit'

type Part = Three.Mesh<Three.BufferGeometry, Three.MeshBasicMaterial>

/** Only the distant seated figures in an ordinary duel are immutable. */
export function batchSeatedCrowd(kit: SceneryKit, root: Three.Group, distant: Three.Group[]) {
  const groups = new Map<Three.BufferGeometry, Part[]>()
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  for (const figure of distant) {
    for (const child of figure.children) {
      if (!(child instanceof kit.THREE.Mesh) || !child.visible) continue
      if (!(child.material instanceof kit.THREE.MeshBasicMaterial) || child.material.transparent)
        continue
      const group = groups.get(child.geometry) ?? []
      group.push(child)
      groups.set(child.geometry, group)
    }
  }
  const hidden: Part[] = []
  const batches: Three.InstancedMesh[] = []
  for (const [geometry, parts] of groups) {
    if (parts.length < 2) continue
    const mesh = new kit.THREE.InstancedMesh(geometry, kit.glow(0xffffff, 1), parts.length)
    mesh.name = 'clash-seated-crowd'
    parts.forEach((part, index) => {
      mesh.setMatrixAt(index, part.matrixWorld.clone().premultiply(inverse))
      mesh.setColorAt(index, part.material.color)
      hidden.push(part)
      part.visible = false
    })
    root.add(mesh)
    batches.push(mesh)
  }
  return () => {
    for (const part of hidden.splice(0)) part.visible = true
    for (const batch of batches.splice(0)) {
      batch.removeFromParent()
      batch.dispose()
    }
  }
}
