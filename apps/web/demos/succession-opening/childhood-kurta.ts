import * as T from 'three'
import { contactPatch } from './onirique/contact'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { kurapikaLock } from '@black-whale/scene-kit/tour/kurapikaGeometry'
import { child, flat } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { gold } from './childhoodMontage'

function piping(parent: T.Object3D, points: Point[], colour = gold) {
  const shape = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  parent.add(new T.Mesh(new T.TubeGeometry(shape, 20, 0.011, 7, false), flat(colour)))
}

export function kurtaTunic(model: ReturnType<typeof child>, fabric: number, sleeveColor: number) {
  const { figure, torso, arms, pelvis } = model.rig
  const bodyInk = new T.MeshLambertMaterial({ color: fabric })
  const sleeves = new T.MeshLambertMaterial({ color: sleeveColor })
  torso.visible = false
  for (const part of figure.children) {
    if (part instanceof T.Mesh && part.geometry.type === 'PlaneGeometry' && part.position.y > 1)
      part.visible = false
    if (/kurapika-(shirt|collar|tie|lapel)|garment-seams/.test(part.name)) part.visible = false
  }
  for (const part of pelvis.children) part.visible = false
  const outfit = new T.Group()
  figure.add(outfit)
  const tunic = new T.Mesh(
    new T.LatheGeometry(
      [
        [0.09, 0.855],
        [0.216, 0.861],
        [0.206, 0.929],
        [0.169, 1.048],
        [0.179, 1.196],
        [0.223, 1.311],
        [0.228, 1.363],
        [0.199, 1.404],
        [0.091, 1.444],
        [0.062, 1.445],
      ].map(([radius, y]) => new T.Vector2(radius, y)),
      36,
    ).scale(1, 1, 0.76),
    bodyInk,
  )
  outfit.add(tunic)

  for (const [index, arm] of arms.entries()) {
    const side = index ? 'right' : 'left'
    const elbow = arm.getObjectByName('elbow-' + side)!
    const wrist = elbow.getObjectByName('hand-' + side)!
    for (const part of arm.children) part.visible = part === elbow
    for (const part of elbow.children) part.visible = part === wrist
    const cover = (
      pivot: T.Object3D,
      length: number,
      { width, cuff }: { width: number; cuff: number },
    ) => {
      const geometry = new T.LatheGeometry(
        [
          [0, -length - 0.026],
          [cuff, -length - 0.02],
          [cuff, -length + 0.022],
          [width * 0.88, -length * 0.6],
          [width, -length * 0.17],
          [width * 0.84, 0.026],
          [width * 0.58, 0.059],
          [0, 0.065],
        ].map(([r, y]) => new T.Vector2(r, y)),
        24,
      )
      pivot.add(new T.Mesh(geometry, sleeves))
    }
    cover(arm, -elbow.position.y, { width: 0.074, cuff: 0.06 })
    cover(elbow, -wrist.position.y - 0.048, { width: 0.058, cuff: 0.043 })
  }

  piping(outfit, [
    [-0.123, 1.419, 0.116],
    [-0.069, 1.365, 0.168],
    [0, 1.306, 0.172],
    [0.072, 1.374, 0.171],
    [0.123, 1.419, 0.116],
  ])
  piping(outfit, [
    [0, 1.302, 0.174],
    [0, 1.192, 0.144],
    [0, 1.054, 0.139],
    [0, 0.966, 0.153],
    [0, 0.871, 0.172],
  ])
  const collar = new T.Mesh(new T.CylinderGeometry(0.074, 0.092, 0.068, 24), bodyInk)
  collar.position.y = 1.445
  outfit.add(collar)
  model.head.getObjectByName('face-jaw-shadow')?.removeFromParent()
}

export function curtainHair(head: T.Object3D, youth: boolean) {
  for (const name of ['manga-layered-hair', 'manga-hair', 'kurapika-layered-bob']) {
    const hair = head.getObjectByName(name)
    if (hair) hair.visible = false
  }
  const cap = new T.Mesh(
    new T.SphereGeometry(1, 24, 14, 0, 2 * Math.PI, 0, Math.PI * 0.475),
    flat(0x282527),
  )
  cap.scale.set(0.188, 0.198, 0.199)
  cap.position.set(0, 0.07, 0.008)
  head.add(cap)
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.027
    const front = 0.174 - Math.abs(x) * 0.32
    const lock = new T.Mesh(new T.SphereGeometry(1, 10, 7), flat(i % 3 ? 0x302a2b : 0x3e3332))
    lock.scale.set(0.019, 0.065 + Math.abs(x) * 0.27, 0.024)
    lock.position.set(x, 0.137 - (youth ? Math.abs(x) * 0.53 : 0.026), front)
    lock.rotation.z = -(x > 0 ? 1 : -1) * (0.23 + Math.abs(x))
    head.add(lock)
  }
  for (const sign of [-1, 1]) {
    const side = new T.Mesh(new T.SphereGeometry(1, 15, 11), flat(0x292527))
    side.scale.set(0.042, 0.099, 0.092)
    side.position.set(sign * 0.145, 0.016, -0.059)
    head.add(side)
  }
}

export function hideEarrings(head: T.Object3D) {
  head.children.forEach((part) => {
    if (
      part instanceof T.Mesh &&
      part.geometry.type === 'SphereGeometry' &&
      Math.abs(Math.abs(part.position.x) - 0.19) < 0.014 &&
      Math.abs(part.position.y + 0.055) < 0.012
    )
      part.visible = false
  })
}

function barkGrain() {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 192
  const ink = canvas.getContext('2d')!
  const pixels = ink.createImageData(canvas.width, canvas.height)
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const groove = x * 0.43 + 0.81 * Math.sin(y * 0.063) + 0.32 * Math.sin(y * 0.19)
      const seam = (0.5 + 0.5 * Math.sin(groove * 2.0)) ** 5
      const grain = 166 + 13 * Math.sin(groove) - 25 * seam + 5 * Math.sin(x * 37 + y * 93)
      pixels.data.set([grain, grain * 0.91, grain * 0.8, 255], (x + canvas.width * y) * 4)
    }
  }
  ink.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(2, 2)
  return map
}

export function forest(scene: T.Scene) {
  scene.background = new T.Color(0x345754)
  scene.fog = new T.FogExp2(0x3c5a51, 0.093)
  const soil = new T.PlaneGeometry(34, 30, 45, 37)
  soil.rotateX(-Math.PI / 2)
  const vertices = soil.getAttribute('position')
  const colors = new Float32Array(vertices.count * 3)
  const lightFloor = new T.Color(0x68724a)
  const shadedFloor = new T.Color(0x3b4336)
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const z = vertices.getZ(i)
    const outside = T.MathUtils.smoothstep(Math.hypot(x, z), 1.1, 5)
    const clearing = Math.exp(-1.05 * ((x + 0.4) ** 2 + (z - 0.06) ** 2))
    const moss = 0.35 + 0.23 * Math.sin(x * 3.2 + z * 2.7) + 0.14 * Math.cos(x * 5.2 - z * 6.7)
    vertices.setY(i, -0.024 + Math.sin(x * 7.7) * Math.cos(z * 6.2) * 0.045 * outside)
    shadedFloor
      .clone()
      .lerp(lightFloor, T.MathUtils.clamp(moss + 0.53 * clearing, 0, 1))
      .toArray(colors, i * 3)
  }
  soil.setAttribute('color', new T.BufferAttribute(colors, 3))
  soil.computeVertexNormals()
  scene.add(new T.Mesh(soil, new T.MeshLambertMaterial({ vertexColors: true })))
  const leaves = new T.IcosahedronGeometry(1, 1)
  const barkMap = barkGrain()
  const bark = [0x6a5240, 0x5d503e, 0x4e4738].map(
    (color) => new T.MeshLambertMaterial({ color, map: barkMap }),
  )
  const greens = [0x253d33, 0x354c36, 0x53603b, 0x76764c].map(
    (color) => new T.MeshLambertMaterial({ color }),
  )
  for (let i = 0; i < 41; i++) {
    const x = Math.sin(i * 19.7) * (2.31 + (i % 7) * 0.86)
    const z = -0.7 - ((i * 43) % 29) * 0.56
    const radius = 0.088 + 0.087 * (i % 4)
    if (Math.abs(x) < 0.7 && z > -3.2) continue
    const branch = new T.Mesh(
      new T.CylinderGeometry(radius * (0.59 + (i % 5) * 0.045), radius, 5.9, 9),
      bark[i % bark.length],
    )
    branch.position.set(x, 2.55, z)
    branch.rotation.z = Math.sin(i * 8) * 0.1
    scene.add(branch)
    for (let j = 0; j < 3; j++) {
      const crown = new T.Mesh(leaves, greens[(i + 2 * j) % greens.length])
      crown.position.set(
        x - 0.52 + j * 0.56,
        2.84 + ((i + j) % 6) * 0.34,
        z + Math.sin(j * 3) * 0.5,
      )
      crown.scale.set(0.82 + 0.22 * (i % 3), 0.61, 0.85)
      scene.add(crown)
    }
  }
  const sprouts = new T.InstancedMesh(new T.ConeGeometry(0.04, 0.25, 4), greens[2], 100)
  const sprout = new T.Object3D()
  for (let i = 0; i < sprouts.count; i++) {
    sprout.position.set(Math.sin(i * 36.1) * (1.39 + i / 38), 0.026, 0.89 - (i % 30) * 0.23)
    sprout.rotation.set(0.36 * Math.sin(i), i, 0.28 * Math.cos(i * 2))
    sprout.scale.set(0.7 + 0.35 * Math.sin(i * 13.2), 0.28 + (i % 9) * 0.14, 0.85)
    sprout.updateMatrix()
    sprouts.setMatrixAt(i, sprout.matrix)
  }
  scene.add(sprouts)
  const litter = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ color: 0xab8453 }),
    96,
  )
  const leaf = new T.Object3D()
  for (let i = 0; i < litter.count; i++) {
    leaf.position.set(-2.2 + ((i * 13) % 97) * 0.047, -0.016, -1.65 + ((i * 41) % 89) * 0.035)
    leaf.rotation.y = i * 1.73
    leaf.scale.set(0.026 + 0.021 * Math.sin(i * 3.2) ** 2, 0.007, 0.018)
    leaf.updateMatrix()
    litter.setMatrixAt(i, leaf.matrix)
  }
  scene.add(litter)
  const endGrain = new T.MeshStandardMaterial({ color: 0xa57b50, roughness: 0.95 })
  const log = new T.Mesh(new T.CylinderGeometry(0.209, 0.217, 1.81, 13), [
    bark[0],
    endGrain,
    endGrain,
  ])
  log.rotation.z = Math.PI / 2
  log.position.set(0.035, 0.19, -0.22)
  scene.add(log)
  const stump = new T.Mesh(new T.CylinderGeometry(0.235, 0.265, 0.65, 12), [
    bark[0],
    new T.MeshLambertMaterial({ color: 0xab7b50 }),
    bark[0],
  ])
  stump.position.set(0.035, 0.325, 0.274)
  scene.add(stump)
  const grain = new T.MeshLambertMaterial({ color: 0x896040 })
  for (const r of [0.09, 0.137, 0.179]) {
    const ring = new T.Mesh(new T.RingGeometry(r, r + 0.005, 32), grain)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(0.035, 0.651, 0.274)
    scene.add(ring)
  }
  const cutting = new T.Mesh(new T.RingGeometry(0.146, 0.151, 28), grain)
  cutting.rotation.y = Math.PI / 2
  cutting.position.set(0.943, 0.19, -0.22)
  scene.add(cutting)
  const patch = contactPatch(scene, { width: 1.87, depth: 0.73 })
  patch.position.set(0.035, 0.006, -0.049)
}

export function reachChild(
  model: ReturnType<typeof child>,
  side: 'left' | 'right',
  { target, pose }: { target: T.Vector3; pose: HumanHandPose },
) {
  const end = model.root.getObjectByName('hand-' + side)!
  const hinge = model.root.getObjectByName('elbow-' + side)!
  const arm = model.rig.arms[side === 'right' ? 1 : 0]
  const pole = target.clone().add(new T.Vector3(side === 'right' ? -0.22 : 0.22, -0.19, 0.03))
  reachHumanLimb({ root: arm, hinge, end }, target, { pole })
  humanHandRig(end)?.pose(pose)
  return end.getWorldPosition(new T.Vector3())
}

export function bookPage(title: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 224
  canvas.height = 256
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#e9dcb6'
  ink.fillRect(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < 80; i++) {
    ink.fillStyle = i % 3 ? '#ad987421' : '#f7eed554'
    ink.fillRect((i * 43) % 224, (i * 67) % 256, 1 + (i % 6), 1)
  }
  ink.strokeStyle = '#a29171'
  ink.strokeRect(12, 12, 200, 232)
  ink.fillStyle = '#775749'
  if (title) {
    ink.font = 'bold 39px Georgia'
    ink.textAlign = 'center'
    ink.fillText('D HUNTER', 112, 62, 177)
    ink.beginPath()
    ink.moveTo(32, 180)
    ink.lineTo(99, 85)
    ink.lineTo(118, 120)
    ink.lineTo(143, 102)
    ink.lineTo(190, 180)
    ink.closePath()
    ink.fill()
  } else {
    for (let line = 0; line < 15; line++) {
      ink.fillRect(24, 28 + line * 14, line % 5 === 4 ? 102 : 173, 2)
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const page = new T.Mesh(
    new T.PlaneGeometry(0.13, 0.19),
    new T.MeshStandardMaterial({ map, roughness: 0.97, side: T.DoubleSide }),
  )
  page.rotation.x = -Math.PI / 2
  return page
}

export function pairoHair(head: T.Object3D) {
  const tones = [0x33231e, 0x48332a, 0x563d32].map((color) => new T.MeshLambertMaterial({ color }))
  const crown = new T.Mesh(
    new T.SphereGeometry(1, 26, 15, 0, Math.PI * 2, 0, Math.PI * 0.53),
    tones[0],
  )
  crown.position.set(0, 0.067, -0.02)
  crown.scale.set(0.172, 0.153, 0.165)
  head.add(crown)
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.024
    const front = 0.16 - Math.abs(x) * 0.32
    const lock = kurapikaLock(T, {
      points: [
        [0.018 + x * 0.38, 0.19 + (i % 3) * 0.005, 0.034],
        [0.008 + x * 0.82, 0.139, front - 0.018],
        [x, 0.097 + Math.sin(i * 3) * 0.014, front],
        [x - 0.014, 0.071 + 0.012 * Math.sin(i), front + 0.01],
      ],
      width: 0.017 + (i % 3) * 0.002,
      depth: 0.008,
      segments: 11,
      sides: 8,
    })
    head.add(new T.Mesh(lock, tones[i % tones.length]))
  }
}
