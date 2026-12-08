import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { yellowShape } from './tour-revision-action'

const ease = T.MathUtils.smoothstep
const colors = [0xff68b0, 0x68f5bd, 0xffc745, 0xff5151, 0xffa64c, 0xb47cff, 0x68bfff]

export function releasePink(scene: T.Scene) {
  const spirals: T.Object3D[] = []
  const eyes: T.Object3D[] = []
  const stains: T.Object3D[] = []
  scene.traverse((node) => {
    if (node.name.startsWith('spirale-d-emprise')) spirals.push(node)
    if (node.name.startsWith('oeil-sous-emprise')) eyes.push(node)
    if (node.name.startsWith('maquillage-souillé')) stains.push(node)
  })
  const pink = part(scene, 'clean-pink-civil')
  const normalEyes: T.Object3D[] = []
  pink?.traverse((node) => {
    if (/^(eye-pupil|eye-sclera|clash-iris|clash-pupil|face-eye)/.test(node.name))
      normalEyes.push(node)
  })
  const halo = part(scene, 'halo-maquillage')!
  const rest = spirals.map((spiral) => spiral.position.clone())
  const arm = pink ? reachJoint(pink, 'arm', 'right') : undefined
  return (_: number, time: number) => {
    const escaped = ease(time, 1.16, scene.userData.v9 ? 1.48 : 1.57)
    for (const [i, eye] of spirals.entries()) {
      eye.position.copy(rest[i])
      eye.position.y += escaped * 0.1
      eye.position.z += escaped * 0.032
      eye.scale.setScalar(1 - 0.93 * escaped)
      eye.visible = escaped < 0.9
    }
    for (const eye of [...eyes, ...stains]) eye.visible = escaped < 0.9
    for (const eye of normalEyes) eye.visible = escaped >= 0.9
    halo.visible = escaped < 0.92
    halo.scale.multiplyScalar(1 + 0.38 * escaped)
    const wrist = new T.Vector3(0.47, 1.21 - 0.3 * escaped, 0.79)
    if (escaped > 0) arm?.aim(wrist, new T.Vector3(0.58, 0.89, 0.59))
  }
}

export function courtOrder(scene: T.Scene) {
  const ridge = part(scene, 'crête-makuro')!
  const court = ridge.children.find((child) => child.name.includes('clean-makuro'))
  const shoulder = court ? part(court, 'shoulder-right') : undefined
  const rest = shoulder?.quaternion.clone()
  const back = new T.PointLight(0xad65ff, 8, 8)
  back.position.set(-2.2, 2.85, -0.5)
  scene.add(back)
  const crowd = ridge.children.filter((child) => child.name.startsWith('bouseux'))
  const center = part(scene, 'grafino-manga')!
  return (_: number, time: number) => {
    const order = ease(time, 0.04, 0.4)
    if (shoulder && rest) {
      shoulder.quaternion.copy(rest)
      shoulder.rotateX(-1.3 * order)
      shoulder.rotateZ(-0.25 * order)
    }
    center.position.x = 0.07 + order * 0.19
    crowd.forEach((actor, i) => {
      if (actor !== center)
        actor.rotation.z += 0.12 * Math.sin(ease(time, 0.36 + i * 0.02, 0.68 + i * 0.03) * Math.PI)
    })
  }
}

export function blueJet(scene: T.Scene) {
  const blue = part(scene, 'clean-blue-armor')!
  const hand = part(blue, 'hand-left')!
  const nozzle = part(blue, 'shoulder-left')!
  const drops = Array.from({ length: 28 }, () => {
    const drop = new T.Mesh(
      new T.IcosahedronGeometry(0.036, 0),
      new T.MeshBasicMaterial({ color: 0xa2e6ff }),
    )
    scene.add(drop)
    return drop
  })
  const grime = new T.Mesh(
    new T.DodecahedronGeometry(0.15, 0),
    new T.MeshStandardMaterial({ color: 0x514838, roughness: 0.88 }),
  )
  scene.add(grime)
  const target = new T.Vector3(-0.73, 1.22, 0.17)
  const origin = new T.Vector3()
  return (_: number, time: number) => {
    const load = ease(time, 0.06, 0.34)
    const blast = ease(time, 0.36, 0.63)
    const through = ease(time, 0.64, 1.23)
    nozzle.rotateX((1 - load) * 0.39)
    blue.position.y -= (1 - load) * 0.23 + 0.16 * ease(time, 1.28, 1.67)
    hand.getWorldPosition(origin)
    grime.position.copy(target)
    grime.position.x -= 0.86 * through
    grime.position.y -= 0.58 * through ** 2
    grime.rotation.z = 3.2 * through
    grime.scale.setScalar(1 - 0.95 * through)
    drops.forEach((drop, i) => {
      const travel = (time * 2.94 + i * 0.618) % 1
      drop.visible = blast > 0.04 && travel < blast && through < 0.98
      drop.position.copy(origin).lerp(target, travel)
      const spread = travel ** 2 * 0.1
      drop.position.y += Math.sin(i * 2.1) * spread + 0.12 * Math.sin(travel * Math.PI)
      drop.position.z += Math.cos(i * 2.1) * spread
      drop.scale.setScalar(1 - 0.55 * travel)
    })
  }
}

export function orangeHook(scene: T.Scene) {
  const hero = part(scene, 'clean-orange-armor')!
  const hand = part(hero, 'hand-left')!
  const hook = new T.Group()
  const gold = new T.MeshStandardMaterial({ color: 0xe89948, metalness: 0.61, roughness: 0.28 })
  const shaft = new T.Mesh(new T.CylinderGeometry(0.03, 0.045, 0.33, 12), gold)
  const claw = new T.Mesh(new T.TorusGeometry(0.095, 0.026, 8, 20, Math.PI * 1.48), gold)
  shaft.position.y = -0.15
  claw.position.y = -0.345
  claw.rotation.z = 0.22
  hook.add(shaft, claw)
  hand.add(hook)
  hook.position.set(0, -0.04, 0.025)
  const scrap = new T.Mesh(
    new T.BoxGeometry(0.36, 0.07, 0.23),
    new T.MeshStandardMaterial({ color: 0x91694c, metalness: 0.5, roughness: 0.4 }),
  )
  scene.add(scrap)
  const target = new T.Vector3()
  const rest = new T.Vector3(0.42, 0.16, 1.34)
  return (_: number, time: number) => {
    const lock = ease(time, 0.93, 1.28)
    hook.rotation.set(0.81 - lock * 0.47, -0.24, 0.29 - lock)
    claw.getWorldPosition(target)
    target.y = Math.max(0.15, target.y - 0.11)
    scrap.position.copy(rest).lerp(target, lock)
    scrap.rotation.z = lock * 0.37
  }
}

export function rotorCoupling(scene: T.Scene) {
  const wheel = part(scene, 'rotor-mobile')!
  const center = wheel.getWorldPosition(new T.Vector3())
  const hub = new T.Group()
  hub.position.copy(center).add(new T.Vector3(0, 0, 0.86))
  scene.add(hub)
  const housing = new T.MeshStandardMaterial({ color: 0x406362, metalness: 0.62, roughness: 0.37 })
  const bronze = new T.MeshStandardMaterial({ color: 0xc98a4e, metalness: 0.7, roughness: 0.33 })
  const collar = new T.Mesh(new T.TorusGeometry(0.74, 0.081, 10, 56), bronze)
  hub.add(collar)
  const jaws = [-1, 1].map((side) => {
    const shoe = new T.Group()
    const block = new T.Mesh(new T.BoxGeometry(0.68, 0.48, 0.23), housing)
    const tooth = new T.Mesh(new T.BoxGeometry(0.21, 0.24, 0.29), bronze)
    tooth.position.x = -side * 0.35
    shoe.add(block, tooth)
    hub.add(shoe)
    return { side, shoe }
  })
  const contacts = colors.map((color, i) => {
    const angle = (i * Math.PI * 2) / colors.length
    const light = new T.Mesh(new T.SphereGeometry(0.077, 9, 8), new T.MeshBasicMaterial({ color }))
    light.position.set(Math.sin(angle) * 0.85, Math.cos(angle) * 0.85, 0.12)
    hub.add(light)
    return light
  })
  return (_: number, time: number) => {
    const close = ease(time, 0.1, 0.75)
    for (const { side, shoe } of jaws) shoe.position.x = side * (1.96 - 0.91 * close)
    for (const [i, lamp] of contacts.entries())
      lamp.scale.setScalar(0.06 + 0.94 * ease(time, 0.62 + i * 0.072, 0.76 + i * 0.072))
    collar.rotation.z = -5.2 * Math.max(0, time - 0.76) ** 1.33
  }
}

export function cityPower(scene: T.Scene) {
  const district = part(scene, 'quartier-industriel-en-gradins')!
  const fog = scene.fog as T.FogExp2
  const shade = fog.color.clone()
  const sunlight = new T.Color(0xb78b88)
  const bands = colors.map((color, i) => {
    const light = new T.PointLight(color, 0, 14)
    light.position.set((i - 3) * 4.1, 2.6, -8.1 - Math.abs(i - 3) * 0.4)
    scene.add(light)
    return { light, windows: [] as T.BufferGeometry[] }
  })
  const world = new T.Vector3()
  district.traverse((node) => {
    if (!(node instanceof T.Mesh) || !(node.material instanceof T.MeshStandardMaterial)) return
    if (!/^(surface-de-fa|vitrage)/.test(node.name) || node.material.emissive.r < 0.9) return
    node.getWorldPosition(world)
    if (world.z < -35 || Math.abs(world.x) > 25) return
    const i = T.MathUtils.clamp(Math.round(world.x / 7) + 3, 0, bands.length - 1)
    const copy = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone()
    copy.applyMatrix4(node.matrixWorld)
    bands[i].windows.push(copy)
  })
  const sequence = bands.map(({ light, windows }) => {
    const material = new T.MeshBasicMaterial({
      color: 0xffc478,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    if (windows.length) {
      const facade = mergeGeometries(windows)
      for (const window of windows) window.dispose()
      if (facade) {
        const mesh = new T.Mesh(facade, material)
        mesh.position.z = 0.019
        scene.add(mesh)
      }
    }
    return { light, material }
  })
  return (_: number, time: number) => {
    const clear = ease(time, 0.11, 1.34)
    fog.color.copy(shade).lerp(sunlight, clear)
    fog.density = 0.049 - 0.027 * clear
    for (const [i, { light, material }] of sequence.entries()) {
      const start = 0.11 + Math.abs(i - 3) * 0.16
      const power = ease(time, start, start + 0.27)
      light.intensity = power * (13 + 19 * Math.exp(-((time - start - 0.25) ** 2) / 0.03))
      material.opacity = 0.89 * power
    }
  }
}

export function yellowBody(scene: T.Scene) {
  const rider = part(scene, 'clean-yellow-armor')!
  yellowShape(rider)
  const head = part(rider, 'head')!
  return (_: number, time: number) => {
    const release = ease(time, 0.56, 1)
    head.rotateY(-0.17 * release)
    head.rotateZ(0.09 * release)
  }
}

export function greenGrip(scene: T.Scene) {
  const hero = part(scene, 'clean-green-armor')!
  const lever = part(scene, 'levier-articule')!
  const knob = part(lever, 'poignee-levier')!
  const arm = reachJoint(hero, 'arm', 'right')
  const grip = new T.Vector3()
  const pole = new T.Vector3(-0.07, 0.9, 0.47)
  return (_: number, time: number) => {
    const pull = ease(time, 0.15, 0.58)
    knob.localToWorld(grip.set(-0.004, 0.023, -0.035))
    arm.aim(grip, pole)
    arm.end.rotation.x = -0.17 - pull * 0.32
  }
}

export function purpleRelease(scene: T.Scene) {
  const purple = part(scene, 'clean-purple-armor')!
  const knees = ['left', 'right'].map((side) => part(purple, 'knee-' + side)!)
  const elbow = part(purple, 'elbow-right')!
  return (_: number, time: number) => {
    const tuck = ease(time, 0.26, 0.51) * (1 - ease(time, 0.65, 0.95))
    for (const knee of knees) knee.rotateX(0.45 * tuck)
    elbow.rotateX(-0.28 * ease(time, 0.72, 0.98))
  }
}

export function bridgeMark(scene: T.Scene) {
  const metal = new T.MeshStandardMaterial({ color: 0xb27b44, metalness: 0.56, roughness: 0.42 })
  const beam = new T.Mesh(new T.BoxGeometry(1.02, 0.12, 0.13), metal)
  scene.add(beam)
  return (_: number, time: number) => {
    const slip = ease(time, 0.12, 0.65)
    beam.position.set(0.42 + 0.25 * slip, 2.92 - 0.54 * slip, 0.62)
    beam.rotation.z = -0.14 - 0.3 * slip
  }
}
