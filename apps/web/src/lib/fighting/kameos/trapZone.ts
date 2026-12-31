import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry } from 'three'
import { kameoDefinition } from '@black-whale/clash/kameos/catalogue'
import type { KameoId, KameoSlot } from '@black-whale/clash/kameos/types'
import type { ProjectionSceneOptions } from '../hanzoProjectionScene'
import type { FightSide, FightState } from '@black-whale/clash/types'

/** A growing outline is preparation. Only an armed trap occupies its full radius. */
function zone(slot?: KameoSlot) {
  if (!slot) return
  const { delivery, timing } = kameoDefinition(slot.fighter.id as KameoId)
  if (delivery.kind !== 'trap') return
  if (slot.trap) return { x: slot.trap.x, radius: delivery.radius, armed: true }
  if (slot.phase !== 'acting' || slot.phaseFrames >= timing.startup || slot.fighter.hitStun) return
  return {
    x: slot.fighter.x,
    radius: delivery.radius * (0.2 + (0.65 * slot.phaseFrames) / timing.startup),
    armed: false,
  }
}
export function createTrapZone(options: ProjectionSceneOptions) {
  const shape = new RingGeometry(0.91, 1, 36)
  const markers = new Map<FightSide, Mesh<RingGeometry, MeshBasicMaterial>>()
  function marker(side: FightSide) {
    const held = markers.get(side)
    if (held) return held
    const mesh = new Mesh(
      shape,
      new MeshBasicMaterial({
        color: side === 'player' ? 0x70deff : 0xffae6a,
        transparent: true,
        side: DoubleSide,
        depthWrite: false,
      }),
    )
    mesh.name = 'support-zone:' + side
    mesh.rotation.x = -Math.PI / 2
    options.scene.add(mesh)
    markers.set(side, mesh)
    return mesh
  }
  return {
    sync(state: FightState) {
      markers.forEach((mesh) => (mesh.visible = false))
      for (const side of ['player', 'opponent'] as const) {
        const target = zone(state.kameos?.[side])
        if (!target) continue
        const mesh = marker(side)
        mesh.visible = true
        mesh.material.opacity = target.armed ? 0.83 : 0.36
        mesh.position.set(options.worldX(target.x), 0.025, 0)
        mesh.scale.setScalar(Math.abs(options.worldX(target.x + target.radius) - mesh.position.x))
      }
    },
    dispose() {
      markers.forEach((mesh) => {
        options.scene.remove(mesh)
        mesh.material.dispose()
      })
      markers.clear()
      shape.dispose()
    },
  }
}
