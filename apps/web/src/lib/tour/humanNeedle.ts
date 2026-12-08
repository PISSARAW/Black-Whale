import type { MeshBasicMaterial } from 'three'
import type { AnimatedHuman, HumanJointSlots } from './humanAnimation'

type NeedleRig = AnimatedHuman & { joints: HumanJointSlots }

interface NeedleFigure {
  THREE: typeof import('three')
  glow: (colour: number, opacity: number) => MeshBasicMaterial
  rig: NeedleRig
}

function executeNeedleOrder(rig: NeedleRig, elapsed: number) {
  const progress = Math.min(1, Math.max(0, (elapsed - 0.78) / 0.72))
  const lift = progress * progress * (3 - 2 * progress)
  rig.arms[1].rotation.z += 1.02 * lift
  rig.arms[1].rotation.x -= 0.28 * lift
  rig.joints.elbows[1].rotation.z += 1.74 * lift
}

/** Present the existing Needle People hold on its target's rig. */
export function animateHumanNeedle({ THREE, glow, rig }: NeedleFigure) {
  const needle = new THREE.Group()
  needle.name = 'tour-implanted-needle'
  needle.rotation.z = Math.PI / 2.8
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.18, 8), glow(0xdcd9f1, 1))
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 8), glow(0xeeb74e, 1))
  pin.position.y = -0.097
  needle.add(shaft, pin)
  rig.head.add(needle)

  let firstFrame: number | undefined
  return (seconds: number) => {
    firstFrame ??= seconds
    const elapsed = Math.max(0, seconds - firstFrame)
    const approach = Math.max(0, 1 - elapsed / 0.24)
    const recoil = Math.sin(Math.PI * Math.min(1, Math.max(0, elapsed - 0.2) / 0.31))
    needle.position.set(0.217 + approach * 0.68, 0.08 + approach * 0.22, 0.035)
    rig.head.rotation.z += recoil * 0.26
    rig.head.rotation.x += 0.16 * (1 - approach) + recoil * 0.12
    executeNeedleOrder(rig, elapsed)
  }
}
