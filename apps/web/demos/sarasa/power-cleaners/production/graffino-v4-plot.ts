import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval, tube } from '../models/geometry'
import { cleaners, makeCleaner, makeWitness } from '../models/heroes'
import { makeMangaGrafino, makeMaskedVillain, makePossessedPink } from '../models/manga-villains'
import { makeCliffSet, canyonX } from './cleaners-cliff-set'
import { makePark } from './tokyoland-set'
import { part, preserveRig, reachJoint } from './tour-pose'

const { lerp, smoothstep: ease } = T.MathUtils
const violet = 0x9445b7
const metal = 0x4c4555
type Point = T.Vector3Tuple

function label(parent: T.Object3D, words: string, at: Point) {
  const panel = document.createElement('canvas')
  panel.width = 512
  panel.height = 144
  const pen = panel.getContext('2d')!
  pen.fillStyle = '#292035'
  pen.fillRect(0, 0, 512, 144)
  pen.strokeStyle = '#e0b875'
  pen.lineWidth = 9
  pen.strokeRect(12, 12, 488, 120)
  pen.fillStyle = '#fff0cc'
  pen.font = 'bold 68px sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(words, 256, 75, 469)
  const map = new T.CanvasTexture(panel)
  map.colorSpace = T.SRGBColorSpace
  const front = new T.Mesh(new T.PlaneGeometry(1.43, .40), new T.MeshBasicMaterial({ map }))
  front.position.set(...at)
  parent.add(front)
  return front
}

function cameraView(camera: T.PerspectiveCamera, cue: { from: Point; focus: Point; fov: number }) {
  camera.up.set(0, 1, 0)
  camera.position.set(...cue.from)
  camera.lookAt(...cue.focus)
  camera.fov = cue.fov
  camera.updateProjectionMatrix()
}

function character(scene: T.Object3D, root: T.Group) {
  scene.add(root)
  return {
    root,
    reset: preserveRig(root),
    head: part(root, 'head') ?? root,
    mouth: part(root, 'face-mouth'),
    feet: [part(root, 'foot-left'), part(root, 'foot-right')].filter((foot): foot is T.Object3D => foot !== undefined),
    arms: [part(root, 'shoulder-left') ?? root, part(root, 'shoulder-right') ?? root],
    legs: [part(root, 'hip-left'), part(root, 'hip-right')],
    right: reachJoint(root, 'arm', 'right'),
  }
}

type Person = ReturnType<typeof character>
type Pose = { at: Point; yaw: number; walk?: number; touch?: number; gaze?: number; jaw?: number }

function pose(person: Person, time: number, cue: Pose) {
  const { root, head } = person
  person.reset()
  root.position.set(cue.at[0], 0, cue.at[2])
  root.rotation.y = cue.yaw
  const leg = Math.sin(time * 10) * (cue.walk ?? 0)
  person.arms[0].rotation.x += -.23 - leg * .45
  person.arms[1].rotation.x += -.23 + leg * .45 - .59 * (cue.touch ?? 0)
  if (person.legs[0]) person.legs[0].rotation.x += leg
  if (person.legs[1]) person.legs[1].rotation.x -= leg
  head.rotation.x += (cue.gaze ?? 0) + .035 * Math.sin(time * 3)
  head.rotation.y += .10 * Math.sin(time * 2)
  if (person.mouth) person.mouth.scale.y = .73 + 2.4 * (cue.jaw ?? 0)
  if (person.feet.length) settleOn(root, person.feet, cue.at[1])
  else root.position.y = cue.at[1]
}

function outfit(id: string) {
  return makeCleaner(cleaners.find((item) => item.id === id)!, false).root
}

function rail(parent: T.Object3D, from: Point, to: Point) {
  tube(parent, 'rambarde', from, to, .027, .027, 0x8e8380, 10)
  for (const point of [from, to]) {
    tube(parent, 'poteau', [point[0], point[1] - .91, point[2]], point, .033, .033, metal, 9)
  }
}

function ticket(root: T.Object3D) {
  const paper = group('billet', root)
  box(paper, 'bristol', [.142, .009, .080], [0, 0, 0], 0xf3cb73)
  box(paper, 'bande imprimée', [.08, .01, .012], [0, .007, .01], 0x994752)
  return paper
}

function targetHand(person: Person, at: Point) {
  const point = new T.Vector3(...at)
  person.right.aim(point, point.clone().add(new T.Vector3(.26, -.4, -.16)))
}

function ride(parent: T.Object3D) {
  const car = group('nacelle du prochain tour', parent, [1.71, .02, -.38])
  box(car, 'plateforme', [2.4, .18, 1.15], [0, .13, 0], 0x527f81)
  for (const x of [-.78, 0, .78]) {
    box(car, 'assise', [.60, .12, .48], [x, .48, -.20], 0xe9a456)
    box(car, 'dossier', [.60, .56, .09], [x, .68, -.41], 0xc36a4b)
  }
  for (const x of [-1.17, 1.17]) tube(car, 'arceau', [x, .10, 0], [x, 2.45, 0], .046, .046, 0x476c6f)
  tube(car, 'traverse', [-1.18, 2.43, 0], [1.18, 2.43, 0], .046, .046, 0x476c6f)
  const gate = box(car, 'porte de la nacelle', [2.03, .07, .08], [0, .88, .53], 0xd3865c)
  car.visible = false
  return { car, gate }
}

function parkSet(feed: T.Texture) {
  const world = new T.Scene()
  const animate = makePark(world)
  const kiosk = group('entrée du prochain tour', world, [0, 0, -.60])
  box(kiosk, 'linteau des buses', [3.4, .18, .24], [0, 2.13, 0], 0x406d72)
  box(kiosk, 'support vidéo', [2.26, 1.49, .15], [-.48, 3.08, -.04], 0x302a3b)
  const screen = new T.Mesh(new T.PlaneGeometry(2.12, 1.19), new T.MeshBasicMaterial({ map: feed, toneMapped: false }))
  screen.position.set(-.48, 3.10, .055)
  kiosk.add(screen)
  const billboard = label(kiosk, 'NEXT RIDE', [-.48, 3.10, .067])
  billboard.scale.set(1.46, 1.68, 1)
  const nozzles = [-.67, .18, 1.04].map((x) => {
    tube(kiosk, 'buse', [x, 2.16, .37], [x, 1.88, .37], .064, .045, 0x5b5868, 11)
    return oval(kiosk, 'goutte de peinture', [.055, .123, .054], [x, 1.79, .37], violet)
  })
  const gate = box(kiosk, 'portillon', [1.32, .075, .07], [.45, .90, .15], 0xd3865c)
  rail(world, [-1.77, .98, 1.14], [-.22, .98, 1.14])
  const child = character(world, makeWitness('visiteur-au-ciré-jaune', 0xf4bf3a, 0xf0bd9b).root)
  child.root.scale.setScalar(.68)
  const adults = [0x447979, 0x975d84].map((color, i) => character(world,
    makeWitness('famille-' + i, color, 0xd29372).root))
  const trio = ['purple', 'yellow', 'pink', 'orange'].map((name) => character(world, outfit(name)))
  const third = ticket(world)
  const sparePasses = [ticket(world), ticket(world)]
  sparePasses.forEach((pass) => { pass.visible = false })
  return { world, animate, child, adults, trio, third, billboard, screen, nozzles, gate, sparePasses, ride: ride(world) }
}

function putPark(set: ReturnType<typeof parkSet>, camera: T.PerspectiveCamera, take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean }) {
  const { t, voices, finish, actual } = take
  const firstMeeting = actual !== undefined && actual < 10
  set.animate(t)
  const early = t < 27
  const safe = t >= 235.90
  const alreadyWaiting = ease(t, 87.6, 91.8)
  const boarding = ease(t, 235.9, 238.0)
  const advance = early ? ease(t, 9.0, 12.0) * .34 : alreadyWaiting * 2.06 + boarding * 1.07
  set.screen.visible = !early && !safe
  set.billboard.visible = !set.screen.visible
  const threat = (ease(t, 90.10, 95.35) * (1 - ease(t, 129.5, 131.5))
    + ease(t, 200.1, 206.1) * (1 - ease(t, 235.9, 236.36))) * .91
  for (const [i, drop] of set.nozzles.entries()) {
    drop.visible = threat > .02
    drop.scale.set(.055 * threat, .124 * threat, .056 * threat)
    drop.position.y = 1.892 - .130 * threat
    drop.rotation.z = Math.sin(t * 5 + i) * .08
  }
  set.gate.rotation.z = boarding * 1.47
  pose(set.child, t, { at: [firstMeeting ? .60 : early ? 1.17 : .22, 0, firstMeeting ? 1.74 - advance : 2.18 - advance], yaw: early ? -.56 : Math.PI,
    gaze: -.25 - .15 * threat, walk: .27 * (advance > .03 && early || boarding > 0 && boarding < 1 ? 1 : 0) })
  set.adults.forEach((person, i) => {
    pose(person, t, { at: [firstMeeting ? 2.62 + i * .41 : early ? i * .67 + .27 : 1.48 + i * .51, 0, (early ? 2.78 : 3.40) + i * .24 - advance], yaw: Math.PI, gaze: -.19 })
  })
  set.trio.forEach((person, i) => {
    person.root.visible = early
    if (!early) return
    const name = ['purple', 'yellow', 'pink', 'orange'][i]
    const exits = i === 2 ? ease(t, 24.7, 27) : 0
    pose(person, t, { at: [-1.37 + i * .59 + 1.39 * exits, 0, 1.22 + (i % 2) * .19 + .56 * exits],
      yaw: [.48, -.04, -.46, -.19][i] + .98 * exits, touch: name === 'pink' ? ease(t, 16.8, 19.2) : 0,
      walk: .55 * exits, jaw: voices(name) })
  })
  set.third.visible = early && t >= 20.25
  set.third.position.set(-.23, .991, 1.14)
  if (firstMeeting) {
    cameraView(camera, { from: [2.30, 1.39, 3.40], focus: [.22, 1.00, 1.36], fov: 40 })
    if (actual >= 6.31) targetHand(set.trio[2], [.17, 1.04, 1.48])
  } else if (finish && t >= 18.20 && t < 21.1) {
    cameraView(camera, { from: [-1.22, 1.46, 2.73], focus: [-.25, 1.33, 1.43], fov: 34 })
  } else if (finish && t >= 21.1 && t < 22.10) {
    set.third.visible = true
    cameraView(camera, { from: [-.48, 1.56, .25], focus: [-.23, 1.02, 1.14], fov: 27 })
  } else if (finish && t >= 24.00 && t < 26.4) {
    cameraView(camera, { from: [-2.26, 1.39, 2.79], focus: [-1.08, 1.35, 1.24], fov: 35 })
  } else if (early) {
    const clock = actual ?? t
    const down = actual === undefined ? 12 : 19.80
    const taps = Math.max(0, 1 - Math.abs(clock - down) * 11, 1 - Math.abs(clock - down - .255) * 11)
    if (t >= 11.6 && t < 12.55) targetHand(set.trio[0], [-1.48, 1.00 + .018 * (1 - taps), 1.14])
    if (finish && t >= 11.7 && t < 12.55) {
      cameraView(camera, { from: [-2.28, 1.20, 2.25], focus: [-1.48, 1.012, 1.14], fov: 26 })
    } else if (t < 12.6) cameraView(camera, { from: [-1.26, 1.51, 4.77], focus: [.08, .89, 1.28], fov: 40 })
    else cameraView(camera, { from: [lerp(-.89, -.43, ease(t, 13, 26)), 1.47, 3.62],
      focus: [-.64 + .71 * ease(t, 24.7, 27), 1.23, 1.36], fov: 42 })
  } else if (t >= 234.15) {
    cameraView(camera, { from: [-1.62, 1.43, 1.80], focus: [.18, 1.38, -.03], fov: 40 })
  } else if (finish && t >= 90.75 && t < 94.25) {
    cameraView(camera, { from: [-1.62, 1.43, 1.80], focus: [.18, 1.38, -.03], fov: 40 })
  } else if (t >= 199.5) {
    cameraView(camera, { from: [-1.62, 1.43, 1.80], focus: [.18, 1.38, -.03], fov: 40 })
  } else {
    cameraView(camera, { from: [-1.72, 1.82, 4.89 - .58 * ease(t, 85.4, 94.2)], focus: [-.06, 1.94, -.28], fov: 43 })
  }
}

function cliffSet() {
  const world = new T.Scene()
  world.background = new T.Color(0xe4b698)
  world.fog = new T.Fog(0xe4b698, 15, 43)
  world.add(new T.HemisphereLight(0xffe6c6, 0x92778d, 2.64))
  const key = new T.DirectionalLight(0xffe9cf, 2.1)
  key.position.set(-3, 10, 4)
  world.add(key)
  const canyon = makeCliffSet(world)
  canyon.position.x -= canyonX
  canyon.position.y = -5.69
  canyon.visible = true
  return world
}

function valveSet(v5: boolean) {
  const world = cliffSet()
  const root = group('commande et passerelle', world)
  box(root, 'tablier suspendu', [6.8, .14, 3.5], [0, -.08, -.43], 0x7d6565)
  rail(root, [-3.34, .91, 1.18], [.18, .91, 1.18])
  rail(root, [-2.96, .91, -.55], [2.62, .91, -.55])
  const left: Point = [-1.62, .87, -.22]
  const joint: Point = [.11, .46, .10]
  const right: Point = [1.65, .87, -.22]
  tube(root, 'arrivée peinture', [.11, -.20, .10], joint, .10, .10, violet)
  const branches = [left, right].map((end) => tube(root, 'branche', joint, end, .105, .105, metal))
  label(root, 'PARK', [-1.5, 1.15, -.16])
  label(root, 'TANK', [1.58, 1.15, -.16])
  const handle = group('levier', root, [.11, .49, .17])
  tube(handle, 'tige', [0, 0, 0], [0, .63, 0], .034, .032, 0xd1bbb0)
  oval(handle, 'poignée', [.109, .058, .059], [0, .62, 0], 0x9f4e62)
  const pin = tube(root, 'goupille rouge', [.42, .69, .18], [.72, .69, .18], .023, .023, 0xd65b48, 10)
  const tank = box(root, 'bac de rétention', [2.51, .42, 1.43], [2.12, -.18, .61], 0x547378)
  const blockage = box(root, 'plaque coincée', [.94, .08, .67], [1.75, .08, .52], 0xa86847)
  const pool = oval(root, 'niveau derrière la plaque', [.69, .053, .39], [2.08, .06, .74], violet)
  const overflow = group('repères de trop-plein', root, [2.33, 1.08, -.12])
  label(overflow, v5 ? 'BACK TO PARK' : 'OVERFLOW', [.40, .40, .03]).scale.setScalar(.67)
  const levels = Array.from({ length: 4 }, (_, i) =>
    box(overflow, 'niveau', [.14, .16, .067], [i * .24, .12, 0], metal))
  const evil = character(world, makeMaskedVillain())
  const brush = group('pinceau de Ganguro', evil.right.end, [0, -.048, .066])
  tube(brush, 'manche peint', [0, -.11, 0], [0, .22, 0], .022, .021, 0x7d6145, 9)
  oval(brush, 'pointe mauve', [.032, .063, .029], [0, .278, 0], violet)
  brush.visible = false
  const purple = character(world, outfit('purple'))
  const pink = character(world, makePossessedPink())
  const foam = Array.from({ length: 10 }, (_, i) =>
    oval(root, 'mousse sur la goupille', [.083 + i * .013, .046, .075], [.51 + i * .021, .77 + i % 3 * .035, .29], 0xf3eee6))
  foam.forEach((value) => { value.visible = false })
  const monster = makeMangaGrafino()
  monster.root.position.set(.13, -.15, -.64)
  world.add(monster.root)
  monster.root.visible = false
  const bubble = oval(world, 'dernière bulle', [.08, .08, .08], [0, 0, 0], 0xb9dbeb)
  bubble.visible = false
  return { world, monster, bubble, foam, brush, handle, pin, branches, tank, blockage, pool, levels, evil, purple, pink }
}

type Voice = (name: string) => number

function valveProps(stage: ReturnType<typeof valveSet>, time: number) {
  const switched = ease(time, 128.95, 130.12)
  const relief = ease(time, 231.1, 232.38)
  const pressure = (ease(time, 131.1, 213.35) + .30 * ease(time, 197, 213.2)) * (1 - relief)
  stage.handle.rotation.z = lerp(.90, -.90, switched)
  stage.pin.position.x = lerp(.73, .56, ease(time, 129.62, 130.12))
  stage.pin.visible = time >= 127.65
  stage.blockage.position.x = 1.75 + 1.02 * relief
  stage.blockage.position.y = .08 + 1.23 * Math.sin(relief * Math.PI)
  stage.blockage.rotation.y = .11 + 1.9 * relief
  stage.pool.scale.set(.43 + .60 * pressure, .044 + .15 * pressure, .26 + .31 * pressure)
  stage.branches.forEach((item, index) => {
    item.material = (index === 0 ? switched < .5 || (pressure > 1 && relief < .45) : switched >= .5 && relief < .9)
      ? running : idle
  })
  stage.levels.forEach((item, index) => { item.material = pressure * 3.4 > index + .11 ? running : idle })
}

const running = new T.MeshStandardMaterial({ color: violet, emissive: 0x6e2b9f, emissiveIntensity: .65 })
const caution = new T.MeshStandardMaterial({ color: 0xffaa4b, emissive: 0xe67420, emissiveIntensity: .7 })
const idle = new T.MeshStandardMaterial({ color: metal })
const slide = (t: number) => ease(t, 133.72, 136.6)

function putValve(stage: ReturnType<typeof valveSet>, camera: T.PerspectiveCamera, take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean }) {
  const { t, voices } = take
  valveProps(stage, t)
  const together = slide(t)
  const reaching = ease(t, 124.5, 129.68) * (1 - ease(t, 130.6, 131.2))
  const beside = ease(t, 112.2, 114.9)
  const way = ease(t, 133.7, 136.6)
  stage.evil.root.visible = t >= 112 && t < 141.5 || t >= 198.5 && t < 202.02
  stage.pink.root.visible = t >= 112 && t < 147
  stage.purple.root.visible = stage.pink.root.visible
  pose(stage.pink, t, { at: [lerp(.82, -1.33, way), 0, lerp(.55, 1.0, way)],
    yaw: -.38 - .81 * reaching + together * .82, touch: .8 * reaching, walk: .34 * Math.sin(Math.PI * way), jaw: voices('pink') })
  pose(stage.purple, t, { at: [lerp(-2.66, -1.71, beside), 0, .99],
    yaw: 1.06, walk: .60 * Math.sin(Math.PI * beside),
    touch: .59 * together })
  const retaliation = ease(t, 198.4, 201.24)
  pose(stage.evil, t, { at: [1.36 + .23 * (1 - reaching) - .56 * retaliation, 0, .13],
    yaw: -.74, touch: .44 + .40 * reaching + .38 * retaliation })
  const tapStart = take.actual === undefined ? 115.10 : 113.1
  const tapTime = take.actual ?? t
  const tap = Math.max(0, 1 - Math.abs(tapTime - tapStart) * 9, 1 - Math.abs(tapTime - tapStart - .255) * 9)
  if (t >= 114.2 && t < 116.3) targetHand(stage.purple, [-1.50, .976 - .059 * tap, 1.17])
  if (t >= 125.8 && t < 130.55) {
    targetHand(stage.pink, [.11 - .61 * Math.sin(stage.handle.rotation.z), .49 + .61 * Math.cos(stage.handle.rotation.z), .17])
  }
  if (!take.polish && t >= 117.1 && t < 119.6) targetHand(stage.pink, [.86, 1.61 - .087 * ease(t, 117.4, 119.3), .66])
  const actual = take.actual ?? t
  stage.foam.forEach((value, i) => { value.visible = Boolean(take.polish && actual >= 202.86 && actual < 204.68 - i * .045) })
  const cleared = take.polish ? actual >= 131.69 && (actual < 198.8 || actual > 205) : t >= 119.22
  stage.brush.visible = Boolean(take.polish && stage.evil.root.visible)
  if (take.polish && actual >= 96.04 && actual < 100.92) stage.evil.head.rotation.y -= .23
  if (take.polish && actual >= 128.08 && actual < 130.42) stage.evil.head.rotation.x += .19
  if (take.polish && actual >= 199.08 && actual < 202.49) targetHand(stage.evil, [.66, .72, .18])
  const head = stage.pink.head
  head.traverse((node) => {
    if (/emprise|souillé/.test(node.name)) node.visible = !cleared
    if (/^face-eye|^eye-pupil|^eye-sclera/.test(node.name)) node.visible = cleared
  })
  if (take.polish && actual >= 198.8 && actual < 205)
    stage.levels[(Math.floor(actual) + 1) % stage.levels.length].material = caution
  if (take.finish && t >= 128.59 && t < 130.4) {
    cameraView(camera, { from: [1.01, 1.29, 1.89], focus: [.55, .91, .21], fov: 27 })
  } else valveCamera(camera, t)
}

function valveCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < 97 || time >= 212.5 && time < 214) {
    cameraView(camera, { from: [.65, 1.96, 3.24], focus: [.48, .85, .13], fov: 45 })
  } else if (time >= 231) {
    cameraView(camera, { from: [3.3, 1.60, 2.51], focus: [2.07, .19, .62], fov: 32 })
  } else if (time >= 130.2 && time < 134.65 || time >= 198.5) {
    cameraView(camera, { from: [2.74, 1.84, 2.85], focus: [1.56, .82, -.12], fov: 40 })
  } else if (time >= 114.2 && time < 116.55) {
    cameraView(camera, { from: [-2.27, 1.24, 2.54], focus: [-1.53, 1.05, 1.10], fov: 31 })
  } else if (time >= 116.55 && time < 121.40) {
    cameraView(camera, { from: [1.35, 1.67, 2.39], focus: [.80, 1.48, .52], fov: 34 })
  } else if (time >= 124 && time < 130.2) {
    cameraView(camera, { from: [.61, 1.72, 2.96], focus: [.50, 1.01, .18], fov: 40 })
  } else {
    cameraView(camera, { from: [-.41, 1.62, 3.80], focus: [-.33, 1.15, .55], fov: 45 })
  }
}

function codaSet(armored = false) {
  const world = cliffSet()
  const stone = box(world, 'socle au pied du canyon', [17, .15, 12], [0, -.08, 0], 0xb38b76)
  stone.rotation.y = .02
  rail(world, [-1.77, .93, .69], [.20, .93, .69])
  const friends = ['pink', 'purple', 'yellow'].map((name) => character(world,
    armored ? makeCleaner(cleaners.find((item) => item.id === name)!, true).root : outfit(name)))
  const passes = friends.slice(0, 2).map((person) => ticket(person.right.end))
  return { world, friends, passes }
}

function putCoda(stage: ReturnType<typeof codaSet>, camera: T.PerspectiveCamera, take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean }) {
  const { t, voices } = take
  const exit = ease(t, 248.22, 250)
  stage.friends.forEach((person, i) => {
    const name = ['pink', 'purple', 'yellow'][i]
    pose(person, t, { at: [-.64 + i * .67 + exit * 1.27, 0, .04 - .71 * exit + (i % 2) * .11],
      yaw: [.38, -.41, -.53][i] + .57 * exit, jaw: voices(name), walk: .61 * exit, touch: .63 - .38 * exit })
  })
  for (const pass of stage.passes) pass.position.set(0, -.03, .098)
  const tap = Math.max(0, 1 - Math.abs(t - 245.68) * 9, 1 - Math.abs(t - 245.935) * 9)
  if (t >= 245.4 && t <= 246.08) targetHand(stage.friends[0], [-.49, .995 - .047 * tap, .68])
  if (take.finish && t < 241.66) {
    cameraView(camera, { from: [-.23, 1.40, 1.45], focus: [-.27, .99, .28], fov: 32 })
  } else if (take.finish && t >= 248.38) {
    cameraView(camera, { from: [-2.9, 1.61, -2.44], focus: [.44, 1.25, -.36], fov: 43 })
  } else cameraView(camera, { from: [lerp(.53, .16, exit), 1.45, lerp(3.43, 4.46, exit)], focus: [.06 + .57 * exit, 1.21, .08], fov: 38 })
}

type PlotMode = { finish: boolean; v5: boolean; polish?: boolean }
function epilogue(park: ReturnType<typeof parkSet>, camera: T.PerspectiveCamera, cue: { t: number; voices: Voice }) {
  const { t, voices } = cue
  park.animate(t)
  park.child.root.visible = false
  park.screen.visible = false
  park.billboard.visible = true
  park.nozzles.forEach((drop) => { drop.visible = false })
  park.adults.forEach(({ root }) => { root.visible = false })
  park.ride.car.visible = true
  park.ride.gate.rotation.z = ease(t, 248.38, 249.98) * 1.47
  park.ride.car.position.set(1.2, ease(t, 248.30, 250) * -.05, -.62)
  const step = ease(t, 248.65, 250)
  const ids = ['purple', 'yellow', 'pink', 'orange']
  park.trio.forEach((person, i) => {
    person.root.visible = i < 3
    pose(person, t, { at: [-1.48 + i * .56 + .48 * step, 0, 1.22 - .52 * step],
      yaw: [.58, .12, -.46][i] - step * 2.1, jaw: voices(ids[i]), walk: .23 * step })
  })
  park.third.visible = t >= 243.0 && t < 246.15
  park.third.position.set(-.37, 1.035, 1.13)
  park.sparePasses.forEach((pass, i) => {
    pass.visible = t >= 244.70 && t < 246.15
    pass.position.set(-.53 + i * .32, 1.035, 1.13)
  })
  const tap = Math.max(0, 1 - Math.abs(t - 245.22) * 9, 1 - Math.abs(t - 245.475) * 9)
  if (t >= 244.91 && t < 245.68) targetHand(park.trio[2], [-.40, 1.019 - tap * .057, 1.12])
  if (t >= 244.88 && t < 245.75) {
    cameraView(camera, { from: [-.58, 1.59, .24], focus: [-.37, 1.04, 1.13], fov: 33 })
  } else {
    cameraView(camera, { from: [-.02 + .78 * step, 1.42, 3.88], focus: [-.72 + .89 * step, 1.23, .79], fov: 47 })
  }
}

function regroup(stage: ReturnType<typeof codaSet>, camera: T.PerspectiveCamera, t: number) {
  const reach = ease(t, 208.7, 210.14)
  stage.passes.forEach((pass) => { pass.visible = false })
  stage.friends.forEach((person, i) => {
    const enters = i === 2 ? ease(t, 210.70, 212.1) : 1
    pose(person, t, { at: [lerp(1.68, -.88 + i * .69, enters), 0, .25],
      yaw: [.80, -.13, -.63][i], touch: reach, walk: .71 * Math.sin(enters * Math.PI) })
    if (i !== 2 || enters >= .81) targetHand(person, [-.20 + i * .06, 1.00 + i * .052, .57])
  })
  cameraView(camera, { from: [-.52, 1.56, 2.47 - reach * .41], focus: [-.17, 1.17 - reach * .16, .40], fov: 36 })
}

export function prepareGraffinoPlot(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer, mode: PlotMode) {
  const { finish, v5, polish } = mode
  const feed = new T.WebGLRenderTarget(384, 216)
  const television = new T.Scene()
  television.background = new T.Color(0x51304f)
  television.add(new T.HemisphereLight(0xffe9dd, 0x513547, 3))
  const anchor = character(television, makePossessedPink())
  const broadcast = new T.PerspectiveCamera(26, 16 / 9, .06, 20)
  cameraView(broadcast, { from: [0, 1.54, 2.36], focus: [0, 1.30, 0], fov: 27 })
  const park = parkSet(feed.texture)
  const valve = valveSet(v5)
  const coda = codaSet()
  const allies = v5 ? codaSet(true) : null
  function drawPark(take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean }) {
    const { t, voices } = take
    pose(anchor, t, { at: [0, 0, 0], yaw: .02, touch: .4, jaw: voices('pink') })
    renderer.setRenderTarget(feed)
    renderer.render(television, broadcast)
    renderer.setRenderTarget(null)
    putPark(park, camera, take)
    renderer.render(park.world, camera)
  }
  return (t: number, voices: Voice, actual = t) => {
    const take = { t, voices, finish, actual: v5 ? actual : undefined, polish }
    valve.monster.root.visible = valve.bubble.visible = false
    park.ride.car.visible = v5 && actual >= 15 && actual < 30
    if (park.ride.car.visible) park.ride.gate.rotation.z = 1.4 * (1 - ease(actual, 23.7, 25.9))
    if (v5 && actual >= 240) {
      epilogue(park, camera, { t: actual, voices })
      renderer.render(park.world, camera)
    } else if (allies && actual >= 208.7 && actual < 214) {
      regroup(allies, camera, actual)
      renderer.render(allies.world, camera)
    } else if (v5 && actual >= 235.7 && actual < 238) {
      putValve(valve, camera, { t: 232.9, voices, finish })
      valve.monster.root.visible = true
      valve.monster.head.rotation.x = .18 * voices('graffino')
      const flight = ease(actual, 236.44, 237.8)
      valve.bubble.visible = flight > .01 && flight < .99
      valve.bubble.position.set(.18, 1.17 + .53 * flight, .01 + .45 * flight)
      valve.bubble.scale.setScalar(.06 + .21 * Math.sin(flight * Math.PI))
      cameraView(camera, { from: [.36, 1.79, 3.12], focus: [.20, 1.28, -.39], fov: 37 })
      renderer.render(valve.world, camera)
    } else if (t >= 238.1) {
      putCoda(coda, camera, take)
      renderer.render(coda.world, camera)
    } else if (t < 27 || t >= 85.4 && t < 94.25 || t >= 202.02 && t < 207 || t >= 233.5) {
      drawPark(take)
    } else {
      putValve(valve, camera, take)
      if (v5) valve.evil.head.rotation.x += .27 * voices('ganguro')
      renderer.render(valve.world, camera)
    }
  }
}
