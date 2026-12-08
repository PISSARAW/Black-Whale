import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { kachoRoom } from './kachoArrival'
import { arc } from './passage'
import { flutePhrase } from './rehearsalPerformanceScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const melodyHeading = 0.96

function sheetGraphic() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 192
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#d8cbb4'
  ink.fillRect(0, 0, 256, 192)
  ink.fillStyle = '#52494a'
  ink.fillRect(12, 17, 94, 12)
  ink.fillStyle = '#9b626b'
  ink.fillRect(12, 43, 102, 88)
  for (let k = 0; k < 7; k++) {
    ink.fillStyle = '#877966'
    ink.fillRect(132, 33 + 15 * k, 105 - 11 * (k % 3), 2)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function magazine() {
  const root = new THREE.Group()
  const page = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({
    map: sheetGraphic(),
    side: THREE.DoubleSide,
    roughness: 0.85,
  })
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.163, 0.229), material)
    leaf.position.set(side * 0.081, 0, -0.003)
    root.add(leaf)
  }
  const flipping = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.226), material)
  flipping.position.x = 0.08
  flipping.position.z = 0.003
  page.add(flipping)
  root.add(page)
  return { root, page }
}

function earbuds(who: Performer) {
  const plastic = new THREE.MeshBasicMaterial({ color: 0xe5dfd0 })
  for (const side of [-1, 1]) {
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 7), plastic)
    bud.position.set(side * 0.237, -0.048, 0.032)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 8), plastic)
    stem.position.set(side * 0.238, -0.075, 0.037)
    stem.rotation.z = -0.14 * side
    who.head.add(bud, stem)
  }
}

function reading(t: number, who: Performer, book: ReturnType<typeof magazine>) {
  const openingPage = ease(17.16, 17.66, t)
  const closingPage = ease(39.14, 39.8, t)
  const wrists = arc(t, [17.0, 17.27, 17.57, 17.84]) + arc(t, [39, 39.25, 39.69, 39.99])
  const looksUp = arc(t, [37.22, 37.86, 38.39, 39.03])
  const nod = arc(t, [37.8, 38.0, 38.07, 38.37])
  who.update(t + 3.22)
  who.rig.figure.rotation.x += 0.101
  who.head.rotation.x += 0.42 + 0.047 * wrists - 0.345 * looksUp + 0.074 * nod
  who.head.rotation.y -= 0.3 * looksUp
  face(who, {
    t: t + 2.1,
    details: { brow: 0.08, mouthPress: 0.06, gazeY: -0.009 + 0.014 * looksUp },
  })
  book.root.position.copy(who.root.localToWorld(v(0, 0.61, 0.37)))
  book.root.rotation.set(-1.02, who.root.rotation.y + Math.PI, -0.05, 'YXZ')
  book.page.rotation.y = -Math.PI * (openingPage - closingPage)
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    const at = book.root.localToWorld(
      v(side * (0.145 - 0.06 * wrists * i), -0.075, 0.047 * wrists * i - 0.015),
    )
    touch(who, i, {
      point: at,
      amount: 0.98,
      fingers: v(0, 0.95, -0.15).applyQuaternion(book.root.quaternion),
      palm: v(-side * 0.38, 0.19, 0.89).applyQuaternion(book.root.quaternion),
      pole: who.root.localToWorld(v(-side * 0.38, 0.51, 0.065)),
      pose: 'book',
    })
  }
}

function playingPosition(t: number, who: Performer, flute: THREE.Object3D) {
  const lift = ease(17.34, 19.38, t) * (1 - ease(26.2, 27.42, t))
  const playing = arc(t, [20.02, 20.35, 26.06, 26.2])
  const breath = arc(t, [19.26, 19.72, 19.9, 20.14]) + 0.32 * playing
  const glancesBack = arc(t, [36.4, 37.24, 38.59, 39.65])
  who.update(t + 5.1)
  who.rig.torso.position.y += 0.017 * breath
  who.rig.figure.rotation.y -= 0.65 * glancesBack
  who.head.rotation.x += 0.105 - 0.074 * lift
  who.head.rotation.y -= 0.082 * lift
  who.head.rotation.x -= 0.12 * arc(t, [35.9, 36.84, 38.53, 39.66])
  who.head.rotation.y -= 0.98 * glancesBack
  who.head.rotation.x += 0.087 * arc(t, [38.12, 38.34, 38.42, 38.73])
  face(who, { t: t + 0.6, look: -0.16, details: { brow: 0.05, mouthPress: 0.18 + 0.13 * lift } })
  holdFlute(who, flute, { lift, breath })
  fluteFingers(t - 20, flute)
}

export function holdFlute(
  who: Performer,
  flute: THREE.Object3D,
  {
    lift,
    breath,
  }: {
    lift: number
    breath: number
  },
) {
  flute.position.copy(v(-0.13, 0.97, 0.256)).lerp(v(-0.265, 1.58 + 0.01 * breath, 0.16), lift)
  flute.rotation.set(0.24 - 0.18 * lift, 0.075 * lift, 1.22 + 0.35 * lift)
  flute.scale.y = 2.35
  const lips = who.head.getObjectByName('melody-mouth')!
  const hole = flute.getObjectByName('signature-flute-embouchure')!
  const facing = who.root.getWorldQuaternion(new THREE.Quaternion())
  const lipWorld = lips.getWorldPosition(v()).add(v(0, -0.006, 0.018).applyQuaternion(facing))
  const parent = flute.parent!
  const align = parent.worldToLocal(lipWorld).sub(parent.worldToLocal(hole.getWorldPosition(v())))
  flute.position.addScaledVector(align, lift)
  for (const i of [0, 1]) {
    const side = i ? 1 : -1
    touch(who, i, {
      point: flute.localToWorld(v(-0.034 * lift, i ? -0.077 : 0.075, -0.037 + i * 0.007)),
      amount: 1,
      fingers: v(-0.42 + 0.47 * lift, 0.33 + 0.06 * lift, 0.6 + 0.29 * lift).applyQuaternion(
        facing,
      ),
      palm: v(0.21 * side, 0.39 + 0.35 * lift, -0.74).applyQuaternion(facing),
      pole: who.root.localToWorld(v(side * (0.41 + 0.08 * lift), 0.75, 0.12)),
      pose: 'book',
    })
  }
}

function fluteFingers(t: number, flute: THREE.Object3D) {
  if (t < 0) return
  for (let index = 0; index < 6; index++) {
    const key = flute.getObjectByName(`signature-flute-key-${index}`)!
    const pressed = flutePhrase.reduce((amount, note) => {
      if (!note.keys.includes(index)) return amount
      return Math.max(
        amount,
        arc(t, [note.at - 0.052, note.at + 0.01, note.stop - 0.08, note.stop]),
      )
    }, 0)
    key.position.z = 0.017 - 0.005 * pressed
  }
}

export function rehearsalStage() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x241c22)
  const melody = performer({ id: 'melody', position: [-7.59, 0, 7.65], heading: melodyHeading })
  const kacho = performer({
    id: 'prince-kacho',
    position: [-8.41, 0.49, 7.12],
    heading: 1.43,
    pose: 'seated',
  })
  const seiko = performer({ id: 'seiko-hui-guo-rou', position: [-6.27, 0, 8.79], heading: -2.25 })
  const kaiser = performer({ id: 'kaiser', position: [-6.78, 0, 9.16], heading: -2.68 })
  const flute = melody.root.getObjectByName('signature-flute')!
  const book = magazine()
  earbuds(kacho)
  const fill = new THREE.HemisphereLight(0xe8dccb, 0x635d77, 1.31)
  const lamps = new THREE.PointLight(0xffdbac, 12, 9, 1.63)
  lamps.position.set(-7.49, 2.65, 6.65)
  const bedLight = new THREE.PointLight(0xbccbea, 7.7, 7, 1.72)
  bedLight.position.set(-9.53, 2.02, 8.5)
  scene.add(
    kachoRoom(false),
    melody.root,
    kacho.root,
    seiko.root,
    kaiser.root,
    book.root,
    fill,
    lamps,
    bedLight,
  )
  return { scene, melody, kacho, seiko, kaiser, book, flute }
}

export type RehearsalStage = ReturnType<typeof rehearsalStage>

export function poseRehearsal(t: number, stage: RehearsalStage) {
  const { melody, kacho, seiko, kaiser, book, flute } = stage
  playingPosition(t, melody, flute)
  reading(t, kacho, book)
  seiko.update(t + 1)
  kaiser.update(t + 2)
  face(seiko, { t: t + 1.44, details: { brow: 0.14, mouthPress: 0.07 } })
  face(kaiser, { t: t + 1.02, details: { brow: 0.12, mouthPress: 0.08 } })
}

export function rehearsalFrame(t: number, camera: THREE.PerspectiveCamera) {
  const drifts = ease(16.75, 20, t)
  camera.up.set(0, 1, 0)
  camera.position.set(-4.85 - 0.12 * drifts, 1.48, 6.12 + 0.065 * drifts)
  camera.lookAt(v(-7.47 - 0.1 * drifts, 1.03 + 0.04 * drifts, 8.14))
  camera.fov = 48
  camera.updateProjectionMatrix()
}

export function rehearsal(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = rehearsalStage()
  return (t: number) => {
    poseRehearsal(t, stage)
    rehearsalFrame(t, camera)
    renderer.render(stage.scene, camera)
  }
}
