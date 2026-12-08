import * as T from 'three'
import { contactPatch, settleOn } from './onirique/contact'
import { founderWardrobe } from './foundingWardrobe'
import { hand } from './onirique/sets'
import { createExpressionFace, drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '$lib/tour/humanHandRig'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { kurapikaLock } from '$lib/tour/kurapikaGeometry'
import { box, cameraTrack, child, flat, interior, pointLight, receiveLight, stage } from './stage'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import type { Point } from '../kakin-princes/shots'

const gold = 0xcaa042
const cloth = 0x214f7c

function piping(parent: T.Object3D, points: Point[], colour = gold) {
  const shape = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  parent.add(new T.Mesh(new T.TubeGeometry(shape, 20, 0.011, 7, false), flat(colour)))
}

function kurtaTunic(model: ReturnType<typeof child>, fabric: number, sleeveColor: number) {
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
    const cover = (pivot: T.Object3D, length: number, width: number, cuff: number) => {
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
    cover(arm, -elbow.position.y, 0.074, 0.06)
    cover(elbow, -wrist.position.y - 0.048, 0.058, 0.043)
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

function curtainHair(head: T.Object3D, youth: boolean) {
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

function hideEarrings(head: T.Object3D) {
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

function forest(scene: T.Scene) {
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

function reachChild(
  model: ReturnType<typeof child>,
  side: 'left' | 'right',
  target: T.Vector3,
  pose: HumanHandPose,
) {
  const end = model.root.getObjectByName('hand-' + side)!
  const hinge = model.root.getObjectByName('elbow-' + side)!
  const arm = model.rig.arms[side === 'right' ? 1 : 0]
  const pole = target.clone().add(new T.Vector3(side === 'right' ? -0.22 : 0.22, -0.19, 0.03))
  reachHumanLimb({ root: arm, hinge, end }, target, { pole })
  humanHandRig(end)?.pose(pose)
  return end.getWorldPosition(new T.Vector3())
}

function bookPage(title: boolean) {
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

function pairoHair(head: T.Object3D) {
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

export function kurtaMemory() {
  const scene = new T.Scene()
  forest(scene)
  const sun = new T.DirectionalLight(0xfde5b7, 1.8)
  sun.position.set(-2.1, 2.4, 2.4)
  const edge = new T.DirectionalLight(0xbde2c4, 1.22)
  edge.position.set(0.95, 1.4, -2.2)
  const bounce = new T.DirectionalLight(0xceccd5, 0.63)
  bounce.position.set(1.7, 0.2, 3.3)
  scene.add(sun, edge, bounce, new T.HemisphereLight(0xb8cfc2, 0x675349, 0.61))
  const canopy = new T.SpotLight(0xffd699, 12, 8, 0.4, 0.85, 1.5)
  canopy.position.set(-1.65, 3.7, -0.62)
  canopy.target.position.set(0, 0.48, 0.16)
  scene.add(canopy, canopy.target)

  const kurapika = child(scene, 'kurapika', 'seated')
  const pairo = child(scene, 'pairo', 'seated')
  kurapika.root.position.set(-0.39, 0, -0.125)
  pairo.root.position.set(0.415, 0, -0.13)
  kurapika.root.rotation.y = 0.31
  pairo.root.rotation.y = -0.32
  pairo.root.scale.multiplyScalar(0.95)
  kurtaTunic(kurapika, cloth, 0xdcd3bc)
  const kurapikaHeadHeight = kurapika.head.position.y + 0.051
  const neck = kurapika.root.getObjectByName('kurapika-neck')
  if (neck) {
    neck.scale.y *= 1.36
    neck.position.y += 0.022
  }
  kurtaTunic(pairo, 0x944e41, 0xcbb08f)
  pairoHair(pairo.head)
  receiveLight(kurapika.root)
  receiveLight(pairo.root)

  const book = new T.Group()
  const leftPage = bookPage(true)
  leftPage.position.set(-0.067, 0.012, 0)
  const rightPage = bookPage(false)
  rightPage.position.set(0.067, 0.012, 0)
  const cover = box([0.284, 0.021, 0.205], [0, -0.003, 0], 0x744838)
  const crease = box([0.005, 0.006, 0.194], [0, 0.012, 0], 0xb69b77)
  book.add(cover, leftPage, rightPage, crease)
  for (const side of [-1, 1]) {
    book.add(box([0.128, 0.012, 0.183], [side * 0.068, 0.004, 0], 0xc4af83))
  }
  book.scale.setScalar(1.34)
  book.position.set(0.03, 0.675, 0.229)
  scene.add(book)
  const sunset = new T.PointLight(0xd67d56, 0, 1.4, 1.8)
  sunset.position.set(-0.17, 0.855, 0.38)
  scene.add(sunset)

  const track = cameraTrack(
    [
      [-1.56, 1.21, 2.27],
      [-0.86, 1.12, 1.87],
      [-0.45, 1.16, 1.85],
    ],
    [
      [0.08, 0.68, -0.19],
      [0.025, 0.76, 0.071],
      [0.04, 0.85, 0.13],
    ],
  )
  return stage(
    scene,
    { camera: [-1.42, 1.26, 2.18], target: [0.08, 0.66, -0.19], lens: 35, track },
    (t) => {
      const turn = T.MathUtils.smoothstep(t, 0.17, 0.84)
      const notice = T.MathUtils.smoothstep(t, 0.94, 1.45)
      kurapika.update(t)
      pairo.update(t)
      for (const model of [kurapika, pairo]) {
        model.root.position.y = 0
        model.rig.figure.rotation.x += 0.11
        model.rig.arms.forEach((arm, index) => {
          arm.position.set(index === 0 ? -0.211 : 0.211, 1.345, 0.001)
        })
        const feet = ['foot-left', 'foot-right'].map((name) => model.root.getObjectByName(name)!)
        settleOn(model.root, feet, -0.019)
      }
      kurapika.head.position.y = kurapikaHeadHeight
      kurapika.head.rotation.x += 0.21 - 0.07 * turn
      const recall = T.MathUtils.smoothstep(t, 1.13, 1.64)
      kurapika.head.rotation.y += 0.072 * turn + 0.12 * recall
      kurapika.head.rotation.x -= 0.084 * recall
      sunset.intensity = 0.46 * recall
      pairo.head.rotation.x += 0.37 - 0.33 * notice
      pairo.head.rotation.y -= 0.28 * notice
      pairo.head.rotation.z += 0.049 * turn
      book.rotation.set(0.044, -0.085 - 0.14 * turn, 0)
      const leftEdge = book.localToWorld(new T.Vector3(-0.1 + 0.055 * turn, 0.055, -0.023))
      const rightEdge = book.localToWorld(new T.Vector3(0.139, 0.047, -0.034))
      rightEdge.x += 0.053 - 0.045 * turn
      rightEdge.y -= 0.019 + 0.013 * notice
      rightEdge.z -= 0.028
      reachChild(kurapika, 'right', leftEdge, 'point')
      reachChild(pairo, 'left', rightEdge, 'relaxed')
      const restOnThigh = (model: typeof kurapika, side: 'left' | 'right') => {
        const knee = model.rig.knees[side === 'left' ? 0 : 1]
        const target = knee.getWorldPosition(new T.Vector3())
        target.y += 0.082
        target.z -= 0.06
        reachChild(model, side, target, 'relaxed')
      }
      restOnThigh(kurapika, 'left')
      restOnThigh(pairo, 'right')
    },
  )
}

function graffinoProjection() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ink = canvas.getContext('2d')!
  ink.translate(256, 150)
  ink.fillStyle = '#1c202b'
  ink.beginPath()
  ink.moveTo(-143, 28)
  ink.lineTo(-103, -8)
  ink.lineTo(-105, -64)
  ink.quadraticCurveTo(-75, -121, 0, -123)
  ink.quadraticCurveTo(100, -118, 102, -69)
  ink.lineTo(112, -15)
  ink.lineTo(167, 30)
  ink.lineTo(155, 95)
  ink.lineTo(106, 57)
  ink.quadraticCurveTo(48, 192, 0, 164)
  ink.quadraticCurveTo(-62, 177, -106, 64)
  ink.lineTo(-163, 109)
  ink.closePath()
  ink.fill()
  ink.strokeStyle = '#d2a96e'
  ink.lineWidth = 6
  ink.beginPath()
  ink.ellipse(0, -56, 32, 20, 0, 0, Math.PI * 2)
  ink.moveTo(-64, 11)
  ink.quadraticCurveTo(0, 45, 70, 4)
  ink.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.Mesh(
    new T.PlaneGeometry(0.88, 0.66),
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false }),
  )
}

export function meteorPerformance() {
  const scene = interior({ color: 0xefb877, darkness: 0.29 })
  scene.background = new T.Color(0x221b1d)
  const model = child(scene, 'chrollo-lucilfer')
  model.root.traverse((part) => {
    if (
      part.name === 'chrollo-high-collar' ||
      /^chrollo-coat-cross|chrollo-sleeve-crosses/.test(part.name)
    )
      part.visible = false
    if (part instanceof T.Mesh && part.material instanceof T.MeshBasicMaterial) {
      if ([0x766957, 0xcfbfa3, 0x83745e].includes(part.material.color.getHex())) {
        part.material = flat(0xc3b29c)
      }
    }
  })
  const fabric = new T.MeshLambertMaterial({ color: 0xc3b29c })
  for (const [index, arm] of model.rig.arms.entries()) {
    const elbow = arm.getObjectByName(index === 0 ? 'elbow-left' : 'elbow-right')!
    for (const part of arm.children) part.visible = part === elbow
    const sleeve = new T.Mesh(
      new T.LatheGeometry(
        [
          [0, -0.307],
          [0.063, -0.292],
          [0.078, -0.16],
          [0.075, -0.029],
          [0.051, 0.028],
          [0, 0.051],
        ].map(([r, y]) => new T.Vector2(r, y)),
        24,
      ),
      fabric,
    )
    arm.add(sleeve)
  }
  curtainHair(model.head, true)
  hideEarrings(model.head)
  const face = createExpressionFace({
    THREE: T,
    head: model.head,
    mouth: model.head.getObjectByName('face-mouth') as T.Mesh,
    skin: 0xcaa88d,
  })
  receiveLight(model.root)
  const y = model.head.getWorldPosition(new T.Vector3()).y
  scene.add(box([3.95, 2.22, 0.046], [0, 0.99, -0.72], 0x8c6b59))
  const projection = graffinoProjection()
  projection.position.set(0.39, y + 0.062, -0.684)
  scene.add(projection)
  const microphone = new T.Group()
  const capsule = new T.Mesh(new T.SphereGeometry(0.021, 16, 12), flat(0x665c56))
  capsule.scale.y = 0.79
  capsule.position.y = 0.049
  const grip = new T.Mesh(new T.CylinderGeometry(0.012, 0.009, 0.08, 14), flat(0x292527))
  grip.position.y = 0.008
  microphone.add(grip, capsule)
  scene.add(microphone)
  pointLight(scene, { color: 0xffd49d, power: 4.1, at: [-0.33, y + 0.22, 0.53] })
  const contact = new T.Vector3()
  return stage(
    scene,
    {
      camera: [0.065, y + 0.042, 0.97],
      target: [0.048, y - 0.067, 0.04],
      lens: 33,
      move: [-0.064, 0.012, -0.08],
    },
    (t) => {
      model.update(t)
      const cry = T.MathUtils.smoothstep(t, 0.1, 0.37)
      model.head.rotation.set(-0.045 + 0.14 * cry, 0.02, -0.045 * (1 - cry))
      model.root.rotation.y = -0.08 + 0.08 * cry
      drawExpressionFace(
        face,
        {
          ...EXPRESSION_REST,
          eye: 0.83 + 0.66 * cry,
          brow: -0.22 * cry,
          jaw: 0.16 + 0.95 * cry,
          smile: 0.24 + 0.37 * cry,
          mouthWidth: 0.34 * cry,
          effort: 0.16 * cry,
        },
        t,
      )
      contact.set(0.027, y - 0.165 + 0.025 * cry, 0.132 + 0.025 * cry)
      microphone.position.copy(reachChild(model, 'left', contact, 'fist'))
      microphone.position.z += 0.021
      microphone.rotation.z = -0.12
      contact.set(-0.096, y - 0.244 + 0.068 * cry, 0.148)
      reachChild(model, 'right', contact, 'guard')
      projection.material.opacity = 0.07 + 0.81 * cry
    },
  )
}

export function adolescentChrollo() {
  const scene = interior({ color: 0xb6afb5, darkness: 0.24 })
  scene.background = new T.Color(0x211d22)
  const model = filmActor('chrollo-lucilfer', scene, { room: 'meteor-city-founding' })
  for (const name of [
    'chrollo-white-headband',
    'signature-forehead-cross',
    'chrollo-high-collar',
  ]) {
    const part = model.root.getObjectByName(name)
    if (part) part.visible = false
  }
  curtainHair(model.rig.head, false)
  hideEarrings(model.rig.head)
  receiveLight(model.root)
  model.play(0)
  const position = model.rig.head.getWorldPosition(new T.Vector3())
  scene.add(
    box([0.043, 2.42, 0.09], [-0.48, 1.09, -0.27], 0x3f343d),
    box([0.043, 2.42, 0.09], [0.49, 1.09, -0.27], 0x3f343d),
  )
  return stage(
    scene,
    { camera: [0, position.y, 0.94], target: [0, position.y - 0.032, 0], lens: 26 },
    (t) => model.face(t, { eye: 0.75, brow: 0.08, mouthPress: 0.32 }),
  )
}

const founders = [
  { id: 'pakunoda', at: [-2.62, 0.49, -1.55], yaw: 0.15, width: 0.9 },
  { id: 'shalnark', at: [-1.73, 0.036, -0.5], yaw: 0.16, width: 0.89 },
  { id: 'machi-komacine', at: [-1.04, 0.37, -1.74], yaw: 0.11, width: 0.9 },
  { id: 'feitan-portor', at: [-0.71, 0.007, -0.59], yaw: 0.19, width: 0.93, seat: 0.33 },
  { id: 'franklin-bordeau', at: [0.63, 0.22, -1.39], yaw: -0.11, width: 1.07, seat: 0.52 },
  { id: 'uvogin', at: [1.53, 0.075, -0.51], yaw: -0.13, width: 1.08 },
  { id: 'nobunaga-hazama', at: [2.56, 0.44, -1.72], yaw: -0.22, width: 0.96, seat: 0.78 },
] satisfies { id: string; at: Point; yaw: number; width: number; seat?: number }[]

function scrapTimber(scene: T.Scene) {
  const tones = [0x5d4b42, 0x867261, 0x726053, 0x59483f]
  const floor = box([12, 0.09, 12], [0, -0.056, -2.7], 0x382e2c)
  floor.material.roughness = 0.97
  scene.add(floor)
  for (let i = 0; i < 10; i++) {
    const debris = box(
      [0.83 + (i % 3) * 0.32, 1.14 + (i % 5) * 0.27, 0.23],
      [-5.5 + 1.19 * i, 0.46 + 0.18 * Math.sin(i), -4.59 - 0.46 * Math.cos(i)],
      i % 2 ? 0x50443e : 0x413b38,
    )
    debris.rotation.z = Math.sin(i * 3.9) * 0.23
    debris.material.roughness = 0.93
    scene.add(debris)
  }
  for (let i = 0; i < 38; i++) {
    const far = i < 22
    const slab = box(
      far ? [0.35 + (i % 5) * 0.24, 1 + (i % 6) * 0.28, 0.12] : [0.29, 0.076, 0.47 + (i % 4) * 0.4],
      [
        far ? (i % 2 ? 1 : -1) * (0.25 + (i % 11) * 0.35) : Math.sin(i * 18.7) * 3.85,
        far ? 0.6 + (i % 7) * 0.19 : -0.035,
        far ? -2.44 - (i % 5) * 0.21 : 0.9 - (i % 9) * 0.28,
      ],
      tones[i % tones.length],
    )
    slab.rotation.set(
      far ? 0.26 * Math.sin(i) : 0.07 * Math.cos(i * 1.2),
      0.6 * Math.cos(i),
      far ? 0.59 * Math.sin(i * 7.2) : 0.04 * Math.sin(i),
    )
    slab.material.roughness = far ? 0.9 : 0.97
    if (far && i % 3 === 0) {
      const scuff = box([0.025, 0.59, 0.002], [0.091, 0.1, 0.061], 0x856a50)
      scuff.rotation.z = 0.13
      slab.add(scuff)
    }
    scene.add(slab)
  }
}

export function founding() {
  const scene = interior({ color: 0xd9c4a4, darkness: 0.36 })
  scene.background = new T.Color(0x252023)
  scene.fog = new T.FogExp2(0x443630, 0.055)
  scrapTimber(scene)
  const members = founders.map(({ id, at: [x, level, z], yaw, width, seat }) => {
    const model = filmActor(id, scene, {
      room: 'meteor-city-founding',
      pose: seat ? 'seated' : 'idle',
    })
    model.root.position.set(x, level, z)
    model.root.rotation.y = yaw
    model.rig.figure.scale.x *= width
    model.rig.figure.scale.y *= id === 'uvogin' ? 1.06 : 0.95
    model.rig.head.scale.multiplyScalar(id === 'franklin-bordeau' || id === 'uvogin' ? 1.02 : 1.15)
    founderWardrobe(model, id)
    if (seat || level > 0.12) {
      const height = seat ?? level
      const crate = box([0.78, height, 0.63], [x, height / 2, z - 0.09], 0x5b483c)
      crate.rotation.y = yaw * 0.75
      const lid = box([0.84, 0.048, 0.69], [x, height - 0.024, z - 0.09], 0x8e7560)
      lid.rotation.y = crate.rotation.y
      scene.add(crate, lid)
    }
    if (level > 0.025 && !seat) {
      const plank = box([0.75, level, 0.52], [x, level / 2, z + 0.07], 0x746052)
      plank.rotation.y = yaw * 0.4
      scene.add(plank)
    }
    if (seat && level > 0.08) {
      const step = box([0.61, level, 0.37], [x, level / 2, z + 0.36], 0x6f5849)
      scene.add(step)
    }
    const contact = contactPatch(scene, { width: 0.65, depth: 0.54 })
    contact.position.set(x, level + 0.007, z + (seat ? 0.27 : 0))
    receiveLight(model.root)
    const shoes = ['foot-left', 'foot-right'].map((name) => model.root.getObjectByName(name)!)
    return { id, model, shoes, level, x, z }
  })
  const leader = filmActor('chrollo-lucilfer', scene, { room: 'meteor-city-founding' })
  leader.root.position.set(0, 0.007, 0.47)
  leader.root.rotation.y = Math.PI
  founderWardrobe(leader, 'chrollo-lucilfer')
  const leaderContact = contactPatch(scene, { width: 0.65, depth: 0.57 })
  leaderContact.position.set(0, 0.01, 0.47)
  const key = new T.SpotLight(0xffceac, 52, 12, 0.61, 0.88)
  key.position.set(0.13, 3.78, 1.2)
  key.target.position.set(0, 1.1, -1.02)
  const backdrop = new T.DirectionalLight(0xc8abb0, 0.61)
  backdrop.position.set(1.3, 2.5, -2.4)
  const foreground = new T.SpotLight(0xe4aa74, 5, 6, 0.68, 0.74, 1.7)
  foreground.position.set(-2.6, 2.3, -1.9)
  foreground.target.position.set(0, 0.8, 0.32)
  scene.add(key, key.target, backdrop, foreground, foreground.target)
  const openingCamera: Point = [-0.11, 1.53, 5.38]
  const groupAim: Point = [0, 1.23, -0.57]
  return stage(
    scene,
    {
      camera: openingCamera,
      target: groupAim,
      lens: 31,
      track: cameraTrack(
        [openingCamera, [-0.06, 1.55, 5.36], [0.04, 1.61, 5.26]],
        [groupAim, [0.014, 1.24, -0.54], [0.05, 1.24, -0.48]],
      ),
    },
    (t) => {
      const together = T.MathUtils.smoothstep(t, 0.04, 0.7)
      key.intensity = 46 + 8.5 * together
      leader.play(t)
      leader.rig.head.rotation.x += 0.075 * (1 - together)
      members.forEach(({ id, model, shoes, x, level, z }) => {
        const responds = T.MathUtils.smoothstep(t, 0.12 + Math.abs(x) * 0.05, 0.67)
        model.play(t * 0.59 + Math.abs(x) * 0.73)
        if (id === 'franklin-bordeau' || id === 'feitan-portor') {
          model.rig.figure.rotation.x = id === 'franklin-bordeau' ? 0.18 : 0.21
          model.rig.head.rotation.x -= 0.14
        }
        if (id === 'nobunaga-hazama' || id === 'feitan-portor') {
          for (const [index, leg] of model.rig.legs.entries()) {
            const side = index ? 1 : -1
            leg.rotation.y += side * 0.14
            leg.rotation.z += side * 0.17
          }
        }
        settleOn(model.root, shoes, level + 0.008)
        model.rig.head.rotation.y += x * -0.052 * responds
        model.face(t, {
          eye: id === 'feitan-portor' || id === 'franklin-bordeau' ? 0.72 : 0.88,
          brow: id === 'machi-komacine' ? -0.025 : 0.07 * responds,
        })
        if (id === 'uvogin') {
          hand(model, 0, { to: [x + 0.18, 1.48, z + 0.18], pose: 'fist' })
          hand(model, 1, { to: [x - 0.19, 1.38, z + 0.21], pose: 'fist' })
        }
        if (id === 'pakunoda') {
          hand(model, 0, { to: [x + 0.07, level + 0.97, z + 0.17], pose: 'relaxed' })
          hand(model, 1, { to: [x - 0.1, level + 0.93, z + 0.18], pose: 'relaxed' })
        }
        if (id === 'franklin-bordeau') {
          hand(model, 0, { to: [x - 0.15, level + 0.41, z + 0.4], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.18, level + 0.42, z + 0.4], pose: 'relaxed' })
        }
        if (id === 'feitan-portor') {
          hand(model, 0, { to: [x - 0.14, 0.48, z + 0.22], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.12, 0.49, z + 0.22], pose: 'relaxed' })
        }
        if (id === 'nobunaga-hazama') {
          hand(model, 0, { to: [x + 0.1, level + 0.83, z + 0.19], pose: 'relaxed' })
          hand(model, 1, { to: [x - 0.1, level + 0.86, z + 0.22], pose: 'relaxed' })
        }
        if (id === 'shalnark' || id === 'machi-komacine') {
          hand(model, 0, { to: [x - 0.17, level + 0.79, z + 0.13], pose: 'relaxed' })
          hand(model, 1, { to: [x + 0.17, level + 0.79, z + 0.13], pose: 'relaxed' })
        }
      })
    },
  )
}
