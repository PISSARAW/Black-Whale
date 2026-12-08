import * as T from 'three'
import { part, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep

export function greenRoof(scene: T.Scene) {
  const cabin = part(scene, 'cabine-grue-portes-et-commandes')!
  cabin.visible = false
  const city = part(scene, 'quartier-industriel-en-gradins')!
  city.position.y -= 2.7
  const green = part(scene, 'clean-green-civil')!
  green.position.set(-0.37, -0.03, 0.2)
  green.rotation.set(0.15, 0.16, -0.02, 'YXZ')
  const restore = preserveRig(green)
  const head = part(green, 'head')!
  const arms = [reachJoint(green, 'arm', 'left'), reachJoint(green, 'arm', 'right')]
  const deck = new T.Mesh(
    new T.BoxGeometry(8, 0.2, 5),
    new T.MeshStandardMaterial({ color: 0x626980, roughness: 0.74 }),
  )
  deck.position.set(0, -0.12, -0.49)
  scene.add(deck)
  const railMaterial = new T.MeshStandardMaterial({
    color: 0x5c7583,
    roughness: 0.5,
    metalness: 0.26,
  })
  for (let i = 0; i < 9; i++) {
    const post = new T.Mesh(new T.BoxGeometry(0.045, 1.1, 0.058), railMaterial)
    post.position.set(-4 + i, 0.52, -1.47)
    scene.add(post)
  }
  const rail = new T.Mesh(new T.BoxGeometry(8, 0.061, 0.1), railMaterial)
  rail.position.set(0, 1.03, -1.48)
  scene.add(rail)
  const crateMap = new T.MeshStandardMaterial({ color: 0x54756e, roughness: 0.51, metalness: 0.27 })
  const frames = new T.MeshStandardMaterial({ color: 0xe9a954, roughness: 0.4, metalness: 0.25 })
  function crate() {
    const shell = new T.Group()
    shell.add(new T.Mesh(new T.BoxGeometry(0.64, 0.36, 0.38), crateMap))
    for (const x of [-0.25, 0.25]) {
      const strip = new T.Mesh(new T.BoxGeometry(0.054, 0.375, 0.396), frames)
      strip.position.x = x
      shell.add(strip)
    }
    const label = new T.Mesh(new T.BoxGeometry(0.16, 0.095, 0.006), frames)
    label.position.set(0.03, 0.03, 0.195)
    shell.add(label)
    return shell
  }
  const loads = [crate(), crate(), crate()]
  loads[0].position.set(0.89, 0.19, 0.22)
  loads[1].position.set(0.92, 0.56, 0.25)
  loads[2].position.set(-0.25, 0.85, 0.66)
  scene.add(...loads)
  const carried = loads[2]
  carried.name = 'caisse-portee'
  const lower = new T.Vector3(-0.25, 0.82, 0.59)
  const raised = new T.Vector3(-0.29, 1.18, 0.54)
  const hand = new T.Vector3()
  const elbow = new T.Vector3()
  return (p: number) => {
    restore()
    const lift = ease(p, 0.04, 0.62)
    const look = ease(p, 0.52, 0.86)
    green.rotation.x = 0.27 - lift * 0.24
    green.rotation.y = 0.17 - lift * 0.34
    carried.position.copy(lower).lerp(raised, lift)
    carried.rotation.z = 0.045 - lift * 0.035
    head.rotation.set(0.25 - lift * 0.16, -0.12 + look * 0.43, -0.06)
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      carried.localToWorld(hand.set(side * 0.295, 0.035, 0.035))
      arm.aim(hand, elbow.set(-0.28 + side * 0.49, 0.88 + lift * 0.19, 0.39))
    }
  }
}

export function greenCab(scene: T.Scene) {
  const green = part(scene, 'clean-green-armor')!
  const cab = part(scene, 'cabine-grue-portes-et-commandes')!
  const lever = part(cab, 'levier-articule')!
  const handle = part(lever, 'poignee-levier')!
  const city = part(scene, 'quartier-industriel-en-gradins')!
  green.position.z += 0.14
  const restore = preserveRig(green)
  const head = part(green, 'head')!
  const arm = reachJoint(green, 'arm', 'right')
  const greenKey = new T.PointLight(0x71ffd6, 0, 4)
  greenKey.position.set(0.36, 1.1, 0.69)
  const panel = new T.PointLight(0xff9a5c, 0, 4)
  panel.position.set(-0.75, 1.52, 0.4)
  scene.add(greenKey, panel)
  const restYaw = city.rotation.y
  const leverPitch = lever.rotation.x
  const control = new T.Vector3()
  const hand = new T.Vector3()
  const pole = new T.Vector3(0.05, 0.81, 0.65)
  const indicators: T.MeshStandardMaterial[] = []
  cab.traverse((node) => {
    if (
      node instanceof T.Mesh &&
      node.name.startsWith('voyant-commandes') &&
      node.material instanceof T.MeshStandardMaterial
    ) {
      node.material = node.material.clone()
      indicators.push(node.material)
    }
  })
  return (_: number, time: number) => {
    const brace = ease(time, 0.02, 0.22)
    const pull = ease(time, 0.19, 0.47)
    const locked = ease(time, 0.47, 0.77)
    const recoil =
      Math.sin(Math.max(0, time - 0.41) * 24) * Math.exp(-Math.max(0, time - 0.41) * 7) * pull
    restore()
    green.rotation.x += 0.23 * brace - 0.35 * pull + recoil * 0.09
    green.rotation.z -= pull * 0.1
    lever.rotation.x = leverPitch - 0.16 * brace + 0.84 * pull + recoil * 0.065
    handle.getWorldPosition(control)
    hand.copy(control).add(new T.Vector3(-0.022, 0.0, -0.017))
    arm.aim(hand, pole)
    head.rotation.set(0.2 * brace - 0.22 * locked, -0.26 * locked, 0.05 * recoil)
    city.rotation.y = restYaw + 0.19 * locked + recoil * 0.023
    greenKey.intensity = 0.55 + 4.3 * locked
    panel.intensity = 0.4 + Math.max(0, recoil) * 4.3
    for (const [i, led] of indicators.entries())
      led.emissiveIntensity = 0.31 + 2.0 * ease(time, 0.31 + i * 0.022, 0.43 + i * 0.022)
  }
}
