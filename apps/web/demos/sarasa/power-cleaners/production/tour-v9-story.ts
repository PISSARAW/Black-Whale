import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import { contactShadow, ease, grounded, litFloor, v } from './tour-v4-rig'

function solid(
  scene: T.Scene,
  size: T.Vector3Tuple,
  { position, color }: { position: T.Vector3Tuple; color: number },
) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(...size),
    new T.MeshStandardMaterial({ color, roughness: 0.78 }),
  )
  mesh.position.set(...position)
  scene.add(mesh)
  return mesh
}

function windowSet(scene: T.Scene) {
  litFloor(scene, 0x445265)
  solid(scene, [8, 4, 0.18], { position: [0, 1.65, -0.54], color: 0x6a677d })
  for (const [i, x] of [-2.46, 1.47, 2.86].entries()) {
    solid(scene, [0.09, 2.68, 0.12], {
      position: [x, 1.32, -0.46],
      color: i % 2 ? 0x7d7184 : 0x554f69,
    })
  }
  for (const y of [0.48, 0.84, 2.14, 2.49]) {
    solid(scene, [8, 0.028, 0.06], { position: [0, y, -0.439], color: 0x514b64 })
  }
  const frame = solid(scene, [1.32, 0.92, 0.11], { position: [-0.2, 1.54, -0.4], color: 0x26374a })
  const glass = solid(scene, [1.17, 0.76, 0.035], {
    position: [-0.2, 1.54, -0.33],
    color: 0x34304a,
  })
  glass.material.emissive.setHex(0xffa74d)
  for (const x of [-0.4, 0, 0.4]) {
    solid(scene, [0.038, 0.81, 0.055], {
      position: [frame.position.x + x, 1.54, -0.29],
      color: 0x524760,
    })
  }
  solid(scene, [1.17, 0.042, 0.056], { position: [-0.2, 1.54, -0.29], color: 0x524760 })
  solid(scene, [1.42, 0.08, 0.3], { position: [-0.2, 1.05, -0.33], color: 0x3e4659 })
  const warm = new T.PointLight(0xffbc75, 0, 4)
  warm.position.set(-0.15, 1.59, 0.06)
  const blue = new T.DirectionalLight(0xadceff, 1.12)
  blue.position.set(-2, 1.4, 3.2)
  scene.add(warm, blue)
  return (time: number) => {
    const light = ease(time, 0.03, 0.29)
    glass.material.emissiveIntensity = 2.4 * light
    warm.intensity = 10.1 * light
  }
}

export function windowWitnesses(scene: T.Scene) {
  const mother = part(scene, 'civile-abritee')!
  const child = part(scene, 'enfant-du-quartier-1')!
  scene.children[0].visible = false
  scene.add(mother, child)
  mother.position.set(-0.49, 0, 0.46)
  child.position.set(0.13, 0, 0.49)
  mother.rotation.set(0, 0.43, 0)
  child.rotation.set(0, -0.43, 0)
  child.scale.multiplyScalar(0.77)
  for (const actor of [mother, child]) {
    for (const side of ['left', 'right']) {
      part(actor, 'hip-' + side)!.rotation.set(0, 0, 0)
      part(actor, 'knee-' + side)!.rotation.set(0, 0, 0)
      part(actor, 'foot-' + side)!.rotation.set(0, 0, 0)
      part(actor, 'shoulder-' + side)!.rotation.set(-0.13, 0, side === 'left' ? -0.12 : 0.12)
      part(actor, 'elbow-' + side)!.rotation.set(-0.24, 0, 0)
    }
    const body = grounded(actor, 0)
    body.settle()
    const shade = contactShadow(scene)
    shade.position.set(actor.position.x, 0.005, actor.position.z)
  }
  const relight = windowSet(scene)
  const motherHead = part(mother, 'head')!
  const childHead = part(child, 'head')!
  const near = reachJoint(mother, 'arm', 'right')
  const shoulder = part(child, 'shoulder-left')!
  return (_: number, time: number) => {
    relight(time)
    const notice = ease(time, 0.04, 0.31)
    const reassure = ease(time, 0.25, 0.6)
    childHead.rotation.set(
      -0.02 - 0.48 * notice,
      -0.3 + 0.64 * notice - 0.43 * reassure,
      0.12 * reassure,
    )
    motherHead.rotation.set(
      -0.13 * notice + 0.28 * reassure,
      0.16 + 0.29 * reassure,
      -0.08 * reassure,
    )
    const target = shoulder.getWorldPosition(v(0, 0, 0)).add(v(0.018, 0.016, 0.056))
    const wrist = v(-0.21, 0.79, 0.59).lerp(target, reassure)
    near.aim(wrist, v(-0.17, 0.8, 0.81))
  }
}

export function pinkBreaksSpell(scene: T.Scene) {
  const pink = part(scene, 'clean-pink-civil')!
  const mask = part(scene, 'masque-au-sourire')!
  const maskedHead = mask.parent!
  const roll = maskedHead.rotation.z
  const head = part(pink, 'head')!
  const arm = reachJoint(pink, 'arm', 'right')
  const ribbon = new T.Mesh(
    new T.CylinderGeometry(0.015, 0.044, 1, 10),
    new T.MeshBasicMaterial({ color: 0xcb65ed, transparent: true, depthWrite: false }),
  )
  const ward = new T.Mesh(
    new T.TorusGeometry(0.24, 0.012, 8, 48),
    new T.MeshBasicMaterial({ color: 0xffc7e4, transparent: true, depthWrite: false }),
  )
  const source = v(0, 0, 0)
  const target = v(0, 0, 0)
  const direction = v(0, 0, 0)
  const up = v(0, 1, 0)
  scene.add(ribbon, ward)
  return (_: number, time: number) => {
    const intent = ease(time, 1.2, 1.49)
    const resist = ease(time, 1.41, 1.62)
    const pulse = ease(time, 1.36, 1.52)
    maskedHead.rotation.z = roll + 0.2 * resist
    mask.getWorldPosition(source).add(v(0.07, 0.02, 0.18))
    head.getWorldPosition(target).add(v(-0.08, -0.01, 0.19))
    direction.copy(target).sub(source)
    ribbon.position.copy(source).lerp(target, 0.5)
    ribbon.scale.y = direction.length()
    ribbon.quaternion.setFromUnitVectors(up, direction.normalize())
    ribbon.material.opacity = 0.36 * ease(time, 0.05, 0.29) * (1 - resist)
    ribbon.visible = ribbon.material.opacity > 0.01
    if (time < 1.2) {
      ward.visible = false
      return
    }
    arm.aim(v(0.53 - 0.14 * intent, 1.2 + 0.28 * intent, 0.76 + 0.19 * resist), v(0.67, 1.11, 0.68))
    arm.end.getWorldPosition(ward.position).add(v(0, 0, 0.045))
    ward.rotation.set(-0.09, -0.4, 0.28)
    ward.scale.setScalar(0.34 + 0.83 * pulse)
    ward.material.opacity = 0.88 * pulse
    ward.visible = true
    head.rotateY(-0.22 * intent)
  }
}
