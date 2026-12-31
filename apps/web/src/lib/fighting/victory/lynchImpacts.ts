import { Group, Mesh, MeshBasicMaterial, OctahedronGeometry, Vector3 } from 'three'
import type { VictoryContext } from './types'
import type { LynchPose } from './lynchPose'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import { LYNCH_CONTACTS } from './lynchTiming'

export function createLynchImpacts() {
  const root = new Group()
  const geometry = new OctahedronGeometry(1)
  const material = new MeshBasicMaterial({
    color: 0xffc694,
    transparent: true,
    depthWrite: false,
  })
  const fragments = Array.from({ length: 14 }, (_, i) => {
    const angle = i * 2.39996
    const direction = new Vector3(-0.28 + (i % 5) * 0.21, Math.sin(angle), Math.cos(angle))
    const mesh = new Mesh(geometry, material)
    root.add(mesh)
    return { mesh, direction }
  })
  root.name = 'lynch-fist-pressure'
  return {
    sync(context: VictoryContext, pose: LynchPose) {
      const delta = context.age - pose.beat.contact
      const final = pose.beat.index === LYNCH_CONTACTS.length - 1
      const life = final ? 18 : 8
      const t = ease(delta / life)
      root.visible =
        delta >= 0 && delta < life && pose.scene.kind === 'present' && context.comfort.flashes
      root.position.copy(pose.pose.contact).z += 0.04
      material.opacity = 0.95 * (1 - t)
      fragments.forEach(({ mesh, direction }, i) => {
        const travel = (0.055 + t * (0.24 + (i % 3) * 0.11)) * (final ? 1.6 : 1)
        mesh.position.copy(direction).multiplyScalar(travel)
        mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize())
        mesh.scale.set(0.009, (0.021 + t * 0.07) * (final ? 1.3 : 1), 0.009)
        mesh.visible = final || i < 8
      })
      context.add(root)
      return { impacts: LYNCH_CONTACTS.filter((frame) => context.age >= frame).length }
    },
    dispose: () => disposeVictoryObject(root),
  }
}
