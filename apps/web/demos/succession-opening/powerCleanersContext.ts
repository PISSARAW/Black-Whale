import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { box, cameraTrack, child, flat, interior, receiveLight, stage } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'

const warmWood = 0x56403b
const stageHeight = 0.24
const stageDepth = -1.32

function chapel(scene: T.Scene) {
  scene.add(
    box([5.8, 0.1, 8.8], [0, -0.06, 0], 0x503b38),
    box([5.8, 4.2, 0.17], [0, 2.1, -3.2], 0x795b54),
    box([4.5, stageHeight, 2.05], [0, stageHeight / 2, -1.76], warmWood),
    box([4.53, 0.025, 2.03], [0, stageHeight - 0.013, -1.76], 0x896957),
    box([2.85, 0.09, 0.29], [0, 0.044, -0.62], 0x725244),
  )
  const seam = new T.MeshStandardMaterial({ color: 0x684944, roughness: 0.92 })
  for (let i = 0; i < 13; i++) {
    const plankSeam = new T.Mesh(new T.BoxGeometry(0.007, 0.002, 2.013), seam)
    plankSeam.position.set(-2.16 + i * 0.36, stageHeight + 0.001, -1.76)
    scene.add(plankSeam)
  }
  const curtainMaterial = new T.MeshStandardMaterial({ color: 0x50313c, roughness: 0.98 })
  for (const sign of [-1, 1]) {
    const x = sign * 2.48
    scene.add(
      box([0.15, 3.8, 7.3], [sign * 2.87, 1.9, 0.14], 0x654b47),
      box([0.16, 3.55, 0.17], [x, 1.77, -2.97], warmWood),
    )
    const drapeGeometry = new T.PlaneGeometry(0.61, 2.47, 22, 6)
    const fabric = drapeGeometry.getAttribute('position')
    for (let i = 0; i < fabric.count; i++) {
      const localX = fabric.getX(i)
      const localY = fabric.getY(i)
      fabric.setZ(i, 0.027 * Math.cos(localX * 62.5) * (0.82 - 0.15 * localY))
    }
    drapeGeometry.computeVertexNormals()
    const drape = new T.Mesh(drapeGeometry, curtainMaterial)
    drape.position.set(sign * 1.67, 1.52, -2.75)
    scene.add(drape)
    for (const z of [-1.57, 0.16, 1.9, 3.64]) {
      scene.add(box([0.16, 3.32, 0.18], [sign * 2.77, 1.66, z], warmWood))
    }
    const lead = new T.Mesh(new T.CircleGeometry(0.39, 12), flat(0x9b6749))
    lead.position.set(sign * 1.85, 2.66, -3.1)
    scene.add(lead)
    for (let i = 0; i < 6; i++) {
      const petal = new T.Mesh(
        new T.CircleGeometry(0.111, 6),
        flat([0x966866, 0xb89158, 0x6b7896][i % 3]),
      )
      const angle = (i / 6) * Math.PI * 2
      petal.position.set(sign * 1.85 + Math.sin(angle) * 0.2, 2.66 + Math.cos(angle) * 0.2, -3.09)
      scene.add(petal)
    }
  }
}

function audience(scene: T.Scene) {
  const seatWood = 0x4a3533
  const hair = new T.SphereGeometry(1, 11, 8)
  const shoulders = new T.SphereGeometry(1, 8, 7)
  const children: { body: T.Group; index: number }[] = []
  for (let row = 0; row < 3; row++) {
    for (const sign of [-1, 1]) {
      const x = sign * 1.29
      const z = 0.09 + row * 0.82
      scene.add(
        box([1.62, 0.12, 0.31], [x, 0.31, z], seatWood),
        box([1.62, 0.29, 0.052], [x, 0.49, z + 0.19], 0x61463e),
      )
      for (const leg of [-0.71, 0.71]) {
        scene.add(box([0.065, 0.28, 0.24], [x + leg, 0.14, z], warmWood))
      }
      for (let seat = 0; seat < 4; seat++) {
        const index = row * 8 + seat + (sign > 0 ? 4 : 0)
        if (index % 9 === 3) continue
        const body = new T.Group()
        const top = new T.Mesh(shoulders, flat([0x403743, 0x5c4941, 0x414a53][index % 3]))
        top.scale.set(0.127, 0.17, 0.082)
        top.position.y = 0.137
        const head = new T.Mesh(hair, flat([0x302728, 0x564239, 0x62584f][index % 3]))
        head.scale.set(0.093, 0.106, 0.089)
        head.position.set(0, 0.302 + 0.018 * (index % 4), -0.028)
        body.position.set(x - 0.6 + seat * 0.4, 0.272, z - 0.041)
        body.add(top, head)
        scene.add(body)
        children.push({ body, index })
      }
    }
  }
  return (interrupt: number, recovered: number) => {
    children.forEach(({ body, index }) => {
      body.rotation.y = Math.sin(index * 2.9) * interrupt * 0.25
      body.rotation.x = -0.13 * recovered * (0.45 + (index % 4) * 0.18)
    })
  }
}

function pictureScreen(scene: T.Scene) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 254
  const ink = canvas.getContext('2d')!
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const screen = new T.Mesh(new T.PlaneGeometry(2.62, 1.3), new T.MeshBasicMaterial({ map }))
  screen.position.set(0, 1.86, -2.84)
  scene.add(box([2.7, 1.37, 0.035], [0, 1.86, -2.863], 0x44332e), screen)
  const beam = new T.Mesh(
    new T.ConeGeometry(1.0, 5.2, 4, 1, true),
    new T.MeshBasicMaterial({
      color: 0xe9c5a5,
      transparent: true,
      opacity: 0.036,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  beam.rotation.x = Math.PI / 2
  beam.position.set(0, 1.64, -0.26)
  scene.add(beam)
  const deck = box([0.43, 0.13, 0.29], [1.73, 0.67, -1.59], 0x383232)
  const red = new T.Mesh(new T.CircleGeometry(0.018, 10), flat(0xe5684e))
  red.position.set(1.86, 0.67, -1.439)
  scene.add(box([0.58, 0.62, 0.35], [1.73, 0.316, -1.59], warmWood), deck, red)
  return (t: number, interrupt: number, recovered: number) => {
    ink.fillStyle = '#ddcba6'
    ink.fillRect(0, 0, canvas.width, canvas.height)
    ink.fillStyle = '#bda88d'
    for (let i = 0; i < 8; i++) {
      const x = i * 76 - 21
      const y = 93 - ((i * 3) % 4) * 18
      ink.fillRect(x, y, 56, 160)
    }
    const rise = T.MathUtils.smoothstep(t, 0, 0.16) * 12 + recovered * 7
    for (const [i, colour] of ['#ad823e', '#506b7b', '#a35450'].entries()) {
      const x = 132 + i * 125
      const y = 140 + (i % 2) * 15 - rise
      ink.fillStyle = colour
      ink.beginPath()
      ink.arc(x, y - 70, 30, 0, Math.PI * 2)
      ink.moveTo(x - 29, y - 39)
      ink.lineTo(x + 29, y - 39)
      ink.lineTo(x + 56, y + 9)
      ink.lineTo(x + 45, y + 25)
      ink.lineTo(x + 25, y + 7)
      ink.lineTo(x + 32, y + 79)
      ink.lineTo(x + 6, y + 79)
      ink.lineTo(x - 4, y + 49)
      ink.lineTo(x - 12, y + 79)
      ink.lineTo(x - 37, y + 79)
      ink.lineTo(x - 25, y + 4)
      ink.lineTo(x - 50, y + 20)
      ink.lineTo(x - 60, y + 2)
      ink.closePath()
      ink.fill()
      ink.fillStyle = '#2c333b'
      ink.fillRect(x - 25, y - 72, 50, 11)
      ink.fillStyle = '#d9c7a6'
      ink.fillRect(x - 33, y + 16, 62, 9)
    }
    ink.fillStyle = '#362e32'
    ink.font = 'bold 25px sans-serif'
    ink.textAlign = 'center'
    ink.fillText('POWER CLEANERS', 256, 233)
    if (interrupt > 0.02) {
      ink.fillStyle = `rgba(30,28,34,${interrupt * 0.91})`
      ink.fillRect(0, 0, canvas.width, canvas.height)
      for (let line = 0; line < 6; line++) {
        const y = ((line * 61 + Math.floor(t * 34) * 28) % 225) + 10
        ink.fillStyle = `rgba(239,219,196,${interrupt * (0.21 + (line % 3) * 0.12)})`
        ink.fillRect(0, y, canvas.width, line === 3 ? 5 : 2)
      }
    }
    red.visible = interrupt > 0.38
    beam.material.opacity = 0.02 - interrupt * 0.014
    map.needsUpdate = true
  }
}

const youthCast = [
  { id: 'pakunoda', at: [-0.58, stageHeight, stageDepth - 0.08], hair: 0x907455, top: 0x777687 },
  { id: 'sheila', at: [0.63, stageHeight, stageDepth - 0.14], hair: 0x534539, top: 0xa57978 },
  { id: 'sarasa', at: [1.04, stageHeight, stageDepth - 0.23], hair: 0x3e3332, top: 0x936a55 },
] satisfies { id: string; at: Point; hair: number; top: number }[]

function youngPerformers(scene: T.Scene) {
  const children = youthCast.map(({ id, at, hair, top }, index) => {
    const seen: HumanLook = {
      kind: 'avatar',
      id: id === 'pakunoda' ? id : `meteor-city-${id}`,
      spaceId: 'opening-flashback',
      tierId: 'opening',
      at: [at[0], at[2]],
      y: at[1],
      size: 0.42,
      colour: top,
      stage: 0,
      hidden: false,
      human: { identity: id, role: 'witness', pose: 'idle', aura: 'none' },
    }
    const profile = {
      ...humanProfile(seen),
      frame: 'child' as const,
      height: index === 2 ? 0.73 : 0.86,
      clothing: 'civilian' as const,
      jacket: top,
      shirt: 0xd4c0a3,
      trousers: 0x65535b,
      hair,
      hairStyle: (['long', 'ponytail', 'bob'] as const)[index],
      signatures: [],
      likeness: null,
    }
    const model = buildHumanFigure({ THREE: T, seen, profile, glow: flat })
    model.root.position.set(...at)
    model.root.rotation.y = index === 0 ? 0.22 : -0.3
    receiveLight(model.root)
    scene.add(model.root)
    return model
  })
  return (t: number, interrupt: number, recovered: number) => {
    children.forEach((model, index) => {
      model.animate(t, 'idle', {
        motion(rig) {
          const towardsChrollo = index === 0 ? 1 : -1
          const notice = T.MathUtils.smoothstep(t, 0.22 + 0.07 * index, 0.51 + 0.04 * index)
          rig.head.rotation.y += towardsChrollo * (0.14 + 0.22 * notice)
          rig.head.rotation.x += (0.075 + 0.035 * index) * interrupt * (1 - 0.65 * notice)
          rig.torso.rotation.y += towardsChrollo * 0.09 * recovered * notice
          rig.arms[0].rotation.x -= (0.07 + 0.045 * index) * recovered
        },
      })
    })
  }
}

function performer(scene: T.Scene) {
  const chrollo = child(scene, 'chrollo-lucilfer')
  const x = -0.03
  const z = stageDepth + 0.14
  chrollo.root.position.set(x - 0.09, stageHeight, z - 0.09)
  chrollo.root.traverse((part) => {
    if (
      /^(chrollo-(high-collar|coat-cross|sleeve-crosses|long-cross-coat|lower-coat-crosses)|signature-forehead-cross)/.test(
        part.name,
      ) ||
      (part.parent === chrollo.head &&
        part instanceof T.Mesh &&
        part.geometry.type === 'SphereGeometry' &&
        Math.abs(Math.abs(part.position.x) - 0.19) < 0.014)
    )
      part.visible = false
    if (
      part instanceof T.Mesh &&
      part.material instanceof T.MeshBasicMaterial &&
      [0x766957, 0xcfbfa3, 0x83745e].includes(part.material.color.getHex())
    ) {
      if (part.geometry.type === 'ShapeGeometry' && !part.name) part.visible = false
      else part.material = flat(0xc3b29c)
    }
  })
  for (const name of ['manga-layered-hair', 'manga-hair']) {
    const hair = chrollo.head.getObjectByName(name)
    if (hair) hair.visible = false
  }
  const hairCap = new T.Mesh(
    new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    flat(0x282527),
  )
  hairCap.scale.set(0.184, 0.177, 0.183)
  hairCap.position.set(0, 0.057, -0.008)
  chrollo.head.add(hairCap)
  for (const sign of [-1, 1]) {
    const lock = new T.Mesh(new T.SphereGeometry(1, 14, 9), flat(0x332c2e))
    lock.scale.set(0.069, 0.112, 0.05)
    lock.position.set(sign * 0.104, 0.079, 0.133)
    lock.rotation.z = sign * 0.35
    chrollo.head.add(lock)
  }
  receiveLight(chrollo.root)
  const hand = chrollo.root.getObjectByName('hand-left')!
  const elbow = chrollo.root.getObjectByName('elbow-left')!
  const stand = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.74, 9), flat(0x473b3c))
  stand.position.set(x - 0.022, stageHeight + 0.375, z + 0.211)
  const foot = new T.Mesh(new T.CylinderGeometry(0.075, 0.087, 0.022, 16), flat(0x514246))
  foot.position.set(stand.position.x, stageHeight + 0.012, stand.position.z)
  const microphone = new T.Group()
  const cap = new T.Mesh(new T.SphereGeometry(0.019, 13, 7), flat(0xa89888))
  cap.scale.y = 0.78
  cap.position.y = 0.048
  const grip = new T.Mesh(new T.CylinderGeometry(0.01, 0.008, 0.075, 11), flat(0x383033))
  grip.position.y = 0.007
  microphone.add(cap, grip)
  scene.add(stand, foot, microphone)
  const parked = new T.Vector3(stand.position.x, stageHeight + 0.75, stand.position.z)
  return (t: number, recovered: number) => {
    const step = T.MathUtils.smoothstep(t, 0.16, 0.51)
    chrollo.root.position.x = x - 0.09 * (1 - step)
    chrollo.root.position.z = z - 0.09 * (1 - step)
    chrollo.root.rotation.y = -0.27 * (1 - recovered)
    chrollo.update(t)
    chrollo.head.rotation.y += 0.14 * (1 - T.MathUtils.smoothstep(t, 0.26, 0.62))
    chrollo.head.rotation.x += 0.08 * (1 - recovered)
    const rise = T.MathUtils.smoothstep(t, 0.47, 0.72)
    const tip = chrollo.head.getWorldPosition(new T.Vector3())
    tip.add(new T.Vector3(0.027, -0.142, 0.13))
    const wrist = parked.clone().lerp(tip, rise)
    reachHumanLimb({ root: chrollo.rig.arms[0], hinge: elbow, end: hand }, wrist, {
      pole: wrist.clone().add(new T.Vector3(0.2, -0.15, 0.06)),
      weight: T.MathUtils.smoothstep(t, 0.2, 0.45),
    })
    humanHandRig(hand)?.pose('fist')
    microphone.position.copy(parked)
    if (rise > 0) microphone.position.lerp(hand.getWorldPosition(new T.Vector3()), rise)
    microphone.rotation.z = -0.58 + 0.45 * rise
  }
}

export function powerCleanersContext() {
  const scene = interior({ color: 0xffc7a0, darkness: 0.52 })
  scene.background = new T.Color(0x2f272b)
  scene.fog = new T.FogExp2(0x30252a, 0.055)
  const roomKey = scene.children.find((part) => part instanceof T.DirectionalLight)
  if (roomKey) roomKey.intensity = 1.52
  chapel(scene)
  const watch = audience(scene)
  const picture = pictureScreen(scene)
  const chrollo = performer(scene)
  const friends = youngPerformers(scene)
  const projector = new T.PointLight(0xc3b3d4, 4.7, 6, 1.7)
  projector.position.set(0.04, 1.81, -2.63)
  const footlight = new T.SpotLight(0xffcc92, 8.6, 7.5, 0.37, 0.77, 1.4)
  footlight.position.set(-0.88, 2.78, 0.27)
  footlight.target.position.set(-0.08, 0.89, -1.19)
  scene.add(projector, footlight, footlight.target)
  const camera: Point = [0.91, 1.47, 2.98]
  const target: Point = [0, 1.07, -1.86]
  return stage(
    scene,
    {
      camera,
      target,
      lens: 34,
      track: cameraTrack(
        [camera, [0.64, 1.38, 2.67], [0.31, 1.31, 2.37]],
        [target, [-0.04, 1.08, -1.68], [-0.13, 1.09, -1.57]],
      ),
    },
    (t) => {
      const interrupt =
        T.MathUtils.smoothstep(t, 0.12, 0.24) * (1 - T.MathUtils.smoothstep(t, 0.48, 0.72))
      const recovered = T.MathUtils.smoothstep(t, 0.48, 0.79)
      picture(t, interrupt, recovered)
      watch(interrupt, recovered)
      friends(t, interrupt, recovered)
      chrollo(t, recovered)
      projector.intensity = 4.7 - 3.75 * interrupt
      footlight.intensity = 7.6 + 3.4 * recovered
    },
  )
}
