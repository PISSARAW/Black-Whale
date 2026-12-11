import { AdditiveBlending, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three'
import type { Object3D, Scene } from 'three'
import { attackData, attackPhase } from '../../../../../web/src/lib/fighting/frameData'
import type { ArcadeFighter } from '../../../../../web/src/lib/fighting/types'
import type { HatsuShot } from './sequences'

export const gonPaperWindup = 49

function chargeSize(fighter: ArcadeFighter, paperFrames: number) {
  const attack = fighter.attack
  if (paperFrames > 0) return paperFrames / (gonPaperWindup - 16)
  if (attack && attackPhase(fighter) === 'startup')
    return attack.frame / attackData(attack.kind, fighter).startup
  return 1
}

function scissorsAnchor(hand: Object3D, position: Vector3, other: Vector3) {
  const index = hand.getObjectByName('hand-right-finger-0-distal')
  const middle = hand.getObjectByName('hand-right-finger-1-distal')
  if (!index || !middle) return
  index.getWorldPosition(position).lerp(middle.getWorldPosition(other), 0.5)
}

export function createGonAccent(scene: Scene, shot: HatsuShot) {
  const geometry = new SphereGeometry(1, 16, 10)
  const material = new MeshBasicMaterial({
    color: shot.colour,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  const aura = new Mesh(geometry, material)
  aura.name = 'gon-jajanken-aura'
  scene.add(aura)
  const axis = new Vector3(1, 0, 0)
  const tip = new Vector3()
  const finger = new Vector3()

  return {
    sync(fighter: ArcadeFighter, context: { hand?: Object3D; frame: number }) {
      const { hand, frame } = context
      const phase = attackPhase(fighter)
      const paperFrames = shot.effect === 'shot' && frame < gonPaperWindup ? frame - 16 : 0
      aura.visible = paperFrames > 0 || phase === 'startup' || phase === 'active'
      if (!aura.visible || !hand) {
        aura.visible = false
        return
      }

      const charge = chargeSize(fighter, paperFrames)
      hand.getWorldPosition(aura.position)
      material.opacity = 0.13 + charge * 0.52
      aura.scale.setScalar(0.06 + charge * 0.16)
      aura.quaternion.identity()
      if (shot.effect === 'blade' && phase === 'active') {
        scissorsAnchor(hand, aura.position, finger)
        tip.set(fighter.facing, 0.03, 0.13).normalize()
        aura.quaternion.setFromUnitVectors(axis, tip)
        aura.scale.set(0.47, 0.045, 0.025)
        aura.position.addScaledVector(tip, 0.43)
      }
    },
    dispose() {
      aura.removeFromParent()
      geometry.dispose()
      material.dispose()
    },
  }
}
