import * as T from 'three'
import { part } from './tour-pose'

export function stageGrafino(monster: T.Object3D) {
  const head = part(monster, 'head')!
  const shoulder = part(monster, 'shoulder-left')!
  const elbow = part(shoulder, 'elbow-left')!
  const claw = part(elbow, 'claw-left')!
  const origin = monster.position.clone()
  const bodyYaw = monster.rotation.y
  const armor = new T.MeshStandardMaterial({ color: 0x3d2928, metalness: 0.65, roughness: 0.64 })
  const steel = new T.MeshStandardMaterial({ color: 0x7d5140, metalness: 0.71, roughness: 0.51 })
  const lit = new T.MeshStandardMaterial({
    color: 0xff9a42,
    emissive: 0xff6224,
    emissiveIntensity: 2.4,
    roughness: 0.58,
  })
  head.traverse((node) => {
    if (node.name.startsWith('filament-lamp')) node.visible = false
  })
  for (const side of [-1, 1]) {
    const eye = new T.Mesh(new T.BoxGeometry(0.3, 0.035, 0.032), lit)
    eye.position.set(side * 0.167, 0.072, 0.46)
    eye.rotation.z = side * 0.36
    head.add(eye)
    const brow = new T.Mesh(new T.BoxGeometry(0.34, 0.077, 0.075), armor)
    brow.position.set(side * 0.159, 0.129, 0.474)
    brow.rotation.z = side * 0.35
    head.add(brow)
  }
  for (let i = 1; i <= 3; i++) {
    const joint = part(claw, 'finger-' + i)!
    const blade = new T.Mesh(new T.ConeGeometry(0.076, 0.29, 4), steel)
    blade.position.set(0, -0.377, 0.234)
    blade.rotation.x = 2.49
    blade.rotation.z = (i - 2) * 0.09
    joint.add(blade)
  }
  const fingers = [1, 2, 3].map((i) => part(claw, 'finger-' + i)!)
  for (const finger of fingers) finger.scale.setScalar(1.13)
  return (p: number) => {
    const windup = T.MathUtils.smoothstep(p, 0.04, 0.47)
    const strike = T.MathUtils.smoothstep(p, 0.43, 0.84)
    const recoil = T.MathUtils.smoothstep(p, 0.84, 1)
    monster.position.copy(origin)
    monster.position.y += windup * 0.11 - strike * 0.2
    monster.position.z += strike * 0.56 - recoil * 0.075
    monster.rotation.y = bodyYaw + windup * 0.19 - strike * 0.12
    head.rotation.set(
      0.12 - windup * 0.28 + strike * 0.19,
      0.03 - windup * 0.18,
      0.03 - strike * 0.12,
    )
    shoulder.rotation.set(
      -0.83 + windup * 0.3 - strike * 0.96,
      -0.1 + strike * 0.29,
      -0.39 - windup * 0.26 + strike * 0.23,
    )
    elbow.rotation.x = -0.35 - windup * 0.89 + strike * 1.15
    claw.rotation.x = -0.21 - windup * 0.16 + strike * 0.53
    claw.scale.setScalar(1.31 + strike * 0.09)
    for (const [i, finger] of fingers.entries()) {
      finger.rotation.x = 0.18 - windup * 0.76 + strike * 1.09
      finger.rotation.z = (i - 1) * (0.13 + windup * 0.2 - strike * 0.13)
    }
    lit.emissiveIntensity = 1.6 + windup * 1.3 + strike * 0.95
  }
}
