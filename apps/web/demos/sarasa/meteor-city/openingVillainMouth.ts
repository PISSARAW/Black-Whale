import * as THREE from 'three'
import type { ExpressionFaceRig } from '@black-whale/scene-kit/tour/expressions/faceRig'

const slices = 22

function ribbon(colour: number) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(new Float32Array((slices + 1) * 6), 3),
  )
  const indices = []
  for (let i = 0; i < slices; i++) {
    const j = i * 2
    indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
  }
  geo.setIndex(indices)
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide }),
  )
  mesh.frustumCulled = false
  return mesh
}

export function prepareVillainMouth(face: ExpressionFaceRig) {
  const { head } = face
  const native = face.mouth ?? face.nativeMouth?.node
  const skin = head.getObjectByName('manga-face')
  const anchor = native ? head.worldToLocal(native.getWorldPosition(new THREE.Vector3())) : null
  const cavity = ribbon(0x291822)
  const teeth = ribbon(0xf1dfcb)
  const ray = new THREE.Raycaster()
  head.add(cavity, teeth)
  return (visible: boolean, jaw = 0) => {
    cavity.visible = teeth.visible = visible && !!anchor
    if (!native || !anchor) return
    native.visible = !visible
    if (!visible) return
    head.updateWorldMatrix(true, true)
    const holdPoint = new THREE.Vector3()
    const from = new THREE.Vector3()
    const direction = new THREE.Vector3(0, 0, -1).transformDirection(head.matrixWorld)
    const open = 0.038 + 0.041 * jaw
    for (const [layer, mesh] of [cavity, teeth].entries()) {
      const positions = mesh.geometry.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i <= slices; i++) {
        const u = (i * 2) / slices - 1
        const x = anchor.x + u * (layer ? 0.06 : 0.069)
        const arch = 1 - u * u
        const lip = anchor.y + 0.024 + 0.012 * u * u
        const top = layer ? lip - 0.002 : lip
        const bottom = layer ? lip - (0.013 + 0.004 * jaw) * arch : lip - open * arch
        for (const [j, y] of [top, bottom].entries()) {
          from.set(x, y, anchor.z + 0.85)
          head.localToWorld(from)
          ray.set(from, direction)
          const surface = skin && ray.intersectObject(skin, true)[0]
          const z = surface ? head.worldToLocal(holdPoint.copy(surface.point)).z : anchor.z + 0.019
          positions.setXYZ(i * 2 + j, x, y, z + 0.004 + layer * 0.002)
        }
      }
      positions.needsUpdate = true
    }
  }
}
