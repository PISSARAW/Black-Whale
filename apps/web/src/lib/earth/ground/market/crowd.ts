import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshLambertMaterial, type Group } from 'three'
import { giveWay } from './personal'
import { figure } from './figure'
import { outfit } from './outfit'
import { routine } from './routine'
import { stride, pose } from './stride'
export function residents(root: Group, city: number) {
  const people = Array.from({ length: 6 }, (_, i) => {
    const o = outfit(city, i)
    return { parts: figure(o), scale: o.scale }
  })
  const mesh = new InstancedMesh(
    new BoxGeometry(),
    new MeshLambertMaterial(),
    people.reduce((n, p) => n + p.parts.length, 0),
  )
  mesh.name = 'market-residents'
  mesh.frustumCulled = false
  const origin = new Matrix4(),
    local = new Matrix4(),
    color = new Color()
  let slot = 0
  for (const p of people) for (const b of p.parts) mesh.setColorAt(slot++, color.setHex(b.color))
  root.add(mesh)
  function update(seconds: number, eye?: { x: number; z: number }, enabled = true) {
    mesh.visible = enabled
    if (!enabled) return
    let k = 0
    people.forEach(({ parts, scale }, i) => {
      const p = routine(seconds, i)
      if (eye && !giveWay(p, eye)) {
        origin.makeScale(0, 0, 0)
        for (let n = 0; n < parts.length; n++) mesh.setMatrixAt(k++, origin)
        return
      }
      const swing = stride(p.metres, p.pace)
      origin.makeRotationY(p.yaw).multiplyScalar(scale).setPosition(p.x, 0, p.z)
      origin.elements[15] = 1
      for (const b of parts) mesh.setMatrixAt(k++, pose(local, b, swing).premultiply(origin))
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  update(0)
  return {
    update,
    dispose() {
      root.remove(mesh)
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.dispose()
    },
  }
}
