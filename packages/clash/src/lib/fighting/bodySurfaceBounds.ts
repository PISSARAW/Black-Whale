import { Box3, type Mesh, type Object3D } from 'three'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'

export function coreBoxes(figure: Object3D): Box3[] {
  const human = humanAnimationRig(figure)
  if (!human) return []
  return [human.torso, human.pelvis, human.head.children[0]].map(bodySurfaceBox)
}

/** Ignore aura, clothes attachments and held props when measuring an anatomical surface. */
export function bodySurfaceBox(part: Object3D): Box3 {
  const mesh = part as Mesh
  mesh.updateWorldMatrix(true, false)
  if (!mesh.geometry) return new Box3().setFromObject(part)
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
}
