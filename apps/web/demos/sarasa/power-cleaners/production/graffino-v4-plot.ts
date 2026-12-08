import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, tube } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { makePossessedPink } from '../models/manga-villains'
import { makeCliffSet, canyonX } from './cleaners-cliff-set'
import { part, preserveRig, reachJoint } from './tour-pose'
import { parkSet, putPark } from './graffino-v4-park'
import { putValve, valveSet } from './graffino-v4-valve'

export const { lerp, smoothstep: ease } = T.MathUtils

export const violet = 0x9445b7

export const metal = 0x4c4555

export type Point = T.Vector3Tuple

export function label(parent: T.Object3D, words: string, at: Point) {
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
  const front = new T.Mesh(new T.PlaneGeometry(1.43, 0.4), new T.MeshBasicMaterial({ map }))
  front.position.set(...at)
  parent.add(front)
  return front
}

export function cameraView(
  camera: T.PerspectiveCamera,
  cue: { from: Point; focus: Point; fov: number },
) {
  camera.up.set(0, 1, 0)
  camera.position.set(...cue.from)
  camera.lookAt(...cue.focus)
  camera.fov = cue.fov
  camera.updateProjectionMatrix()
}

export function character(scene: T.Object3D, root: T.Group) {
  scene.add(root)
  return {
    root,
    reset: preserveRig(root),
    head: part(root, 'head') ?? root,
    mouth: part(root, 'face-mouth'),
    feet: [part(root, 'foot-left'), part(root, 'foot-right')].filter(
      (foot): foot is T.Object3D => foot !== undefined,
    ),
    arms: [part(root, 'shoulder-left') ?? root, part(root, 'shoulder-right') ?? root],
    legs: [part(root, 'hip-left'), part(root, 'hip-right')],
    right: reachJoint(root, 'arm', 'right'),
  }
}

type Person = ReturnType<typeof character>

type Pose = { at: Point; yaw: number; walk?: number; touch?: number; gaze?: number; jaw?: number }

export function pose(person: Person, time: number, cue: Pose) {
  const { root, head } = person
  person.reset()
  root.position.set(cue.at[0], 0, cue.at[2])
  root.rotation.y = cue.yaw
  const leg = Math.sin(time * 10) * (cue.walk ?? 0)
  person.arms[0].rotation.x += -0.23 - leg * 0.45
  person.arms[1].rotation.x += -0.23 + leg * 0.45 - 0.59 * (cue.touch ?? 0)
  if (person.legs[0]) person.legs[0].rotation.x += leg
  if (person.legs[1]) person.legs[1].rotation.x -= leg
  head.rotation.x += (cue.gaze ?? 0) + 0.035 * Math.sin(time * 3)
  head.rotation.y += 0.1 * Math.sin(time * 2)
  if (person.mouth) person.mouth.scale.y = 0.73 + 2.4 * (cue.jaw ?? 0)
  if (person.feet.length) settleOn(root, person.feet, cue.at[1])
  else root.position.y = cue.at[1]
}

export function outfit(id: string) {
  return makeCleaner(
    cleaners.find((item) => item.id === id)!,
    false,
  ).root
}

export function rail(parent: T.Object3D, from: Point, to: Point) {
  tube(parent, 'rambarde', { a: from, b: to, ra: 0.027, rb: 0.027, color: 0x8e8380, sides: 10 })
  for (const point of [from, to]) {
    tube(parent, 'poteau', {
      a: [point[0], point[1] - 0.91, point[2]],
      b: point,
      ra: 0.033,
      rb: 0.033,
      color: metal,
      sides: 9,
    })
  }
}

export function ticket(root: T.Object3D) {
  const paper = group('billet', root)
  box(paper, 'bristol', { size: [0.142, 0.009, 0.08], at: [0, 0, 0], color: 0xf3cb73 })
  box(paper, 'bande imprimée', { size: [0.08, 0.01, 0.012], at: [0, 0.007, 0.01], color: 0x994752 })
  return paper
}

export function targetHand(person: Person, at: Point) {
  const point = new T.Vector3(...at)
  person.right.aim(point, point.clone().add(new T.Vector3(0.26, -0.4, -0.16)))
}

export function ride(parent: T.Object3D) {
  const car = group('nacelle du prochain tour', parent, [1.71, 0.02, -0.38])
  box(car, 'plateforme', { size: [2.4, 0.18, 1.15], at: [0, 0.13, 0], color: 0x527f81 })
  for (const x of [-0.78, 0, 0.78]) {
    box(car, 'assise', { size: [0.6, 0.12, 0.48], at: [x, 0.48, -0.2], color: 0xe9a456 })
    box(car, 'dossier', { size: [0.6, 0.56, 0.09], at: [x, 0.68, -0.41], color: 0xc36a4b })
  }
  for (const x of [-1.17, 1.17])
    tube(car, 'arceau', { a: [x, 0.1, 0], b: [x, 2.45, 0], ra: 0.046, rb: 0.046, color: 0x476c6f })
  tube(car, 'traverse', {
    a: [-1.18, 2.43, 0],
    b: [1.18, 2.43, 0],
    ra: 0.046,
    rb: 0.046,
    color: 0x476c6f,
  })
  const gate = box(car, 'porte de la nacelle', {
    size: [2.03, 0.07, 0.08],
    at: [0, 0.88, 0.53],
    color: 0xd3865c,
  })
  car.visible = false
  return { car, gate }
}

export function cliffSet() {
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

export type Voice = (name: string) => number

export const running = new T.MeshStandardMaterial({
  color: violet,
  emissive: 0x6e2b9f,
  emissiveIntensity: 0.65,
})

export const caution = new T.MeshStandardMaterial({
  color: 0xffaa4b,
  emissive: 0xe67420,
  emissiveIntensity: 0.7,
})

export const idle = new T.MeshStandardMaterial({ color: metal })

export const slide = (t: number) => ease(t, 133.72, 136.6)

function codaSet(armored = false) {
  const world = cliffSet()
  const stone = box(world, 'socle au pied du canyon', {
    size: [17, 0.15, 12],
    at: [0, -0.08, 0],
    color: 0xb38b76,
  })
  stone.rotation.y = 0.02
  rail(world, [-1.77, 0.93, 0.69], [0.2, 0.93, 0.69])
  const friends = ['pink', 'purple', 'yellow'].map((name) =>
    character(
      world,
      armored
        ? makeCleaner(
            cleaners.find((item) => item.id === name)!,
            true,
          ).root
        : outfit(name),
    ),
  )
  const passes = friends.slice(0, 2).map((person) => ticket(person.right.end))
  return { world, friends, passes }
}

function putCoda(
  stage: ReturnType<typeof codaSet>,
  camera: T.PerspectiveCamera,
  take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean },
) {
  const { t, voices } = take
  const exit = ease(t, 248.22, 250)
  stage.friends.forEach((person, i) => {
    const name = ['pink', 'purple', 'yellow'][i]
    pose(person, t, {
      at: [-0.64 + i * 0.67 + exit * 1.27, 0, 0.04 - 0.71 * exit + (i % 2) * 0.11],
      yaw: [0.38, -0.41, -0.53][i] + 0.57 * exit,
      jaw: voices(name),
      walk: 0.61 * exit,
      touch: 0.63 - 0.38 * exit,
    })
  })
  for (const pass of stage.passes) pass.position.set(0, -0.03, 0.098)
  const tap = Math.max(0, 1 - Math.abs(t - 245.68) * 9, 1 - Math.abs(t - 245.935) * 9)
  if (t >= 245.4 && t <= 246.08) targetHand(stage.friends[0], [-0.49, 0.995 - 0.047 * tap, 0.68])
  if (take.finish && t < 241.66) {
    cameraView(camera, { from: [-0.23, 1.4, 1.45], focus: [-0.27, 0.99, 0.28], fov: 32 })
  } else if (take.finish && t >= 248.38) {
    cameraView(camera, { from: [-2.9, 1.61, -2.44], focus: [0.44, 1.25, -0.36], fov: 43 })
  } else
    cameraView(camera, {
      from: [lerp(0.53, 0.16, exit), 1.45, lerp(3.43, 4.46, exit)],
      focus: [0.06 + 0.57 * exit, 1.21, 0.08],
      fov: 38,
    })
}

type PlotMode = { finish: boolean; v5: boolean; polish?: boolean }

function epilogue(
  park: ReturnType<typeof parkSet>,
  camera: T.PerspectiveCamera,
  cue: { t: number; voices: Voice },
) {
  const { t, voices } = cue
  park.animate(t)
  park.child.root.visible = false
  park.screen.visible = false
  park.billboard.visible = true
  park.nozzles.forEach((drop) => {
    drop.visible = false
  })
  park.adults.forEach(({ root }) => {
    root.visible = false
  })
  park.ride.car.visible = true
  park.ride.gate.rotation.z = ease(t, 248.38, 249.98) * 1.47
  park.ride.car.position.set(1.2, ease(t, 248.3, 250) * -0.05, -0.62)
  const step = ease(t, 248.65, 250)
  const ids = ['purple', 'yellow', 'pink', 'orange']
  park.trio.forEach((person, i) => {
    person.root.visible = i < 3
    pose(person, t, {
      at: [-1.48 + i * 0.56 + 0.48 * step, 0, 1.22 - 0.52 * step],
      yaw: [0.58, 0.12, -0.46][i] - step * 2.1,
      jaw: voices(ids[i]),
      walk: 0.23 * step,
    })
  })
  park.third.visible = t >= 243.0 && t < 246.15
  park.third.position.set(-0.37, 1.035, 1.13)
  park.sparePasses.forEach((pass, i) => {
    pass.visible = t >= 244.7 && t < 246.15
    pass.position.set(-0.53 + i * 0.32, 1.035, 1.13)
  })
  const tap = Math.max(0, 1 - Math.abs(t - 245.22) * 9, 1 - Math.abs(t - 245.475) * 9)
  if (t >= 244.91 && t < 245.68) targetHand(park.trio[2], [-0.4, 1.019 - tap * 0.057, 1.12])
  if (t >= 244.88 && t < 245.75) {
    cameraView(camera, { from: [-0.58, 1.59, 0.24], focus: [-0.37, 1.04, 1.13], fov: 33 })
  } else {
    cameraView(camera, {
      from: [-0.02 + 0.78 * step, 1.42, 3.88],
      focus: [-0.72 + 0.89 * step, 1.23, 0.79],
      fov: 47,
    })
  }
}

function regroup(stage: ReturnType<typeof codaSet>, camera: T.PerspectiveCamera, t: number) {
  const reach = ease(t, 208.7, 210.14)
  stage.passes.forEach((pass) => {
    pass.visible = false
  })
  stage.friends.forEach((person, i) => {
    const enters = i === 2 ? ease(t, 210.7, 212.1) : 1
    pose(person, t, {
      at: [lerp(1.68, -0.88 + i * 0.69, enters), 0, 0.25],
      yaw: [0.8, -0.13, -0.63][i],
      touch: reach,
      walk: 0.71 * Math.sin(enters * Math.PI),
    })
    if (i !== 2 || enters >= 0.81) targetHand(person, [-0.2 + i * 0.06, 1.0 + i * 0.052, 0.57])
  })
  cameraView(camera, {
    from: [-0.52, 1.56, 2.47 - reach * 0.41],
    focus: [-0.17, 1.17 - reach * 0.16, 0.4],
    fov: 36,
  })
}

export function prepareGraffinoPlot(
  camera: T.PerspectiveCamera,
  renderer: T.WebGLRenderer,
  mode: PlotMode,
) {
  const { finish, v5, polish } = mode
  const feed = new T.WebGLRenderTarget(384, 216)
  const television = new T.Scene()
  television.background = new T.Color(0x51304f)
  television.add(new T.HemisphereLight(0xffe9dd, 0x513547, 3))
  const anchor = character(television, makePossessedPink())
  const broadcast = new T.PerspectiveCamera(26, 16 / 9, 0.06, 20)
  cameraView(broadcast, { from: [0, 1.54, 2.36], focus: [0, 1.3, 0], fov: 27 })
  const park = parkSet(feed.texture)
  const valve = valveSet(v5)
  const coda = codaSet()
  const allies = v5 ? codaSet(true) : null
  function drawPark(take: {
    t: number
    voices: Voice
    finish?: boolean
    actual?: number
    polish?: boolean
  }) {
    const { t, voices } = take
    pose(anchor, t, { at: [0, 0, 0], yaw: 0.02, touch: 0.4, jaw: voices('pink') })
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
      valve.monster.head.rotation.x = 0.18 * voices('graffino')
      const flight = ease(actual, 236.44, 237.8)
      valve.bubble.visible = flight > 0.01 && flight < 0.99
      valve.bubble.position.set(0.18, 1.17 + 0.53 * flight, 0.01 + 0.45 * flight)
      valve.bubble.scale.setScalar(0.06 + 0.21 * Math.sin(flight * Math.PI))
      cameraView(camera, { from: [0.36, 1.79, 3.12], focus: [0.2, 1.28, -0.39], fov: 37 })
      renderer.render(valve.world, camera)
    } else if (t >= 238.1) {
      putCoda(coda, camera, take)
      renderer.render(coda.world, camera)
    } else if (t < 27 || (t >= 85.4 && t < 94.25) || (t >= 202.02 && t < 207) || t >= 233.5) {
      drawPark(take)
    } else {
      putValve(valve, camera, take)
      if (v5) valve.evil.head.rotation.x += 0.27 * voices('ganguro')
      renderer.render(valve.world, camera)
    }
  }
}
