import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makePossessedPink } from '../models/manga-villains'
import { makeTrapSet } from './tokyoland-trap-set'
import { makePark } from './tokyoland-set'
import {
  act,
  accent,
  board,
  cast,
  cleaner,
  ease,
  grip,
  lerp,
  mix,
  sight,
  ticket,
  visitor,
  type Voices,
} from './graffino-rework-stage'

function buildGate(parent: T.Object3D) {
  const door = group('portillon', parent, [0.75, 0.86, -0.46])
  box(door, 'barre à pivot', { size: [1.32, 0.076, 0.075], at: [0.63, 0, 0], color: 0xe7a558 })
  box(parent, 'montant du portillon', {
    size: [0.11, 0.97, 0.11],
    at: [0.75, 0.49, -0.46],
    color: 0x3f606a,
  })
  const rail = tube(parent, 'rambarde du trio', {
    a: [-1.2, 1.03, 0.76],
    b: [0.31, 1.03, 0.76],
    ra: 0.031,
    rb: 0.031,
    color: 0x746169,
  })
  const pod = group('nacelle des trois sièges', parent, [2.67, -0.09, -0.78])
  box(pod, 'plancher orange', { size: [2.02, 0.16, 1.12], at: [0, 0.16, 0], color: 0xa9644b })
  for (const x of [-0.61, 0, 0.61]) {
    box(pod, 'dossier de nacelle', {
      size: [0.53, 0.54, 0.11],
      at: [x, 0.64, -0.42],
      color: 0xe1aa5f,
    })
    box(pod, 'assise de nacelle', {
      size: [0.53, 0.13, 0.46],
      at: [x, 0.4, -0.19],
      color: 0xd19255,
    })
  }
  for (const x of [-0.96, 0.96])
    tube(pod, 'arceau', {
      a: [x, 0.09, 0.04],
      b: [x, 2.38, 0.04],
      ra: 0.047,
      rb: 0.047,
      color: 0x4a727b,
    })
  tube(pod, 'suspension', {
    a: [-0.96, 2.38, 0.04],
    b: [0.96, 2.38, 0.04],
    ra: 0.047,
    rb: 0.047,
    color: 0x4a727b,
  })
  const cross = box(pod, 'porte de nacelle', {
    size: [1.91, 0.068, 0.07],
    at: [0, 0.86, 0.54],
    color: 0x7d514d,
  })
  return { door, rail, pod, cross }
}

function makeOpening() {
  const scene = new T.Scene()
  const animate = makePark(scene)
  const gate = buildGate(scene)
  const gallery = makeTrapSet(scene)
  gallery.root.position.set(3.21, 0, 3.03)
  gallery.root.rotation.y = -Math.PI * 0.5
  gallery.floor.paint.visible = false
  const pink = cleaner(scene, 'pink')
  const purple = cleaner(scene, 'purple')
  const yellow = cleaner(scene, 'yellow')
  const orange = cleaner(scene, 'orange')
  const child = visitor(scene, { id: 'ciré jaune', color: 0xf3b731, skin: 0xf2bc9e, scale: 0.65 })
  const adult = visitor(scene, { id: 'parent', color: 0x4b8284, skin: 0xdca486, scale: 1.1 })
  const passes = [ticket(scene), ticket(scene, 0xebbf67), ticket(scene, 0xf3d08f)]
  board(scene, { at: [1.75, 2.95, -0.89], text: 'NEXT RIDE', size: [1.61, 0.5] })
  return { scene, animate, gate, pink, purple, yellow, orange, child, adult, passes }
}

function openingCamera(camera: T.PerspectiveCamera, t: number) {
  if (t < 4.9) {
    sight(
      camera,
      { from: [-5.9, 5.25, 8.35], look: [-1.55, 1.75, -1.2], fov: 51, track: [3.6, -2.0, -2.19] },
      ease(t, 0, 4.9),
    )
  } else if (t < 9.81) {
    sight(
      camera,
      { from: [1.71, 1.25, 2.97], look: [0.73, 1.02, 1.14], fov: 36, track: [-0.39, 0.06, -0.13] },
      ease(t, 4.9, 9.81),
    )
  } else if (t < 13.45) {
    sight(
      camera,
      { from: [-3.02, 1.51, 3.54], look: [-1.02, 1.21, 1.19], fov: 38, track: [0.31, 0, -0.17] },
      ease(t, 9.81, 13.43),
    )
  } else if (t < 19.33) {
    sight(
      camera,
      { from: [2.22, 1.48, 3.28], look: [0.45, 1.24, 1.19], fov: 39, track: [-0.42, 0.03, -0.16] },
      ease(t, 13.45, 19.33),
    )
  } else if (t < 20.48) {
    sight(camera, { from: [-1.19, 1.44, 0.17], look: [-0.59, 1.05, 0.77], fov: 32 })
  } else if (t < 25.25) {
    sight(
      camera,
      { from: [-0.88, 1.52, 2.83], look: [-1.02, 1.36, 1.15], fov: 38, track: [0.13, 0.02, -0.31] },
      ease(t, 20.48, 25.25),
    )
  } else if (t < 28.95) {
    sight(
      camera,
      { from: [0.62, 1.56, 4.07], look: [0.14, 1.2, 1.1], fov: 42, track: [1.55, 0, -0.47] },
      ease(t, 25.25, 28.95),
    )
  } else {
    sight(
      camera,
      { from: [1.55, 1.64, 3.89], look: [4.55, 1.29, 3.04], fov: 36, track: [0.69, 0.06, -0.33] },
      ease(t, 28.95, 31),
    )
  }
}

function playOpening(
  set: ReturnType<typeof makeOpening>,
  camera: T.PerspectiveCamera,
  cue: { t: number; voice: Voices },
) {
  const { t, voice } = cue
  set.animate(t)
  const arrives = ease(t, 8.0, 10.02)
  const exitAt = mix(
    mix([0.33, 0, 1.3], [2.12, 0, 2.5], ease(t, 25.08, 28.74)),
    [3.56, 0, 3.06],
    ease(t, 28.12, 31.42),
  )
  const wave = accent(t, [5.8, 6.75, 7.88])
  const insist = accent(t, [14.8, 16.3, 18.6])
  const childAdvance = ease(t, 6.52, 9.1)
  const greenGate = ease(t, 6.76, 7.68)
  set.gate.door.rotation.y = 1.48 * greenGate
  set.gate.cross.rotation.z = 1.12 * accent(t, [10.7, 13.9, 24.7])
  set.gate.pod.position.z = -0.78 - 0.38 * ease(t, 24.85, 27.18)
  act(set.child, {
    at: [lerp(1.34, 1.14, childAdvance), 0, lerp(1.38, -0.88, childAdvance)],
    yaw: Math.PI - 0.28 * (1 - childAdvance),
    t,
    speed: 0.44 * Math.sin(childAdvance * Math.PI),
    hand: wave,
  })
  act(set.adult, {
    at: [2.62, 0, 2.19 - 1.22 * ease(t, 7.8, 12.7)],
    yaw: 2.95,
    t,
    speed: 0.27 * accent(t, [7.8, 9.5, 12.7]),
  })
  act(set.pink, {
    at: exitAt,
    yaw: lerp(lerp(0.6, -1.45, ease(t, 11, 15)), 1.57, ease(t, 25.08, 27.56)),
    t,
    hand: Math.max(wave, 0.59 * insist),
    gaze: 0.37 * insist - 0.29 * ease(t, 18.25, 19.55),
    jaw: voice('pink'),
    speed: 0.57 * accent(t, [25.1, 28, 31.6]),
  })
  act(set.purple, {
    at: [-0.63, 0, 1.03],
    yaw: 0.31,
    t,
    hand: 0.26 * accent(t, [17.25, 18.9, 21.39]),
    gaze: 0.3 * ease(t, 15.2, 18.44) - 0.42 * ease(t, 20.0, 22.72),
  })
  act(set.yellow, {
    at: mix([-2.79, 0, 1.73], [-1.53, 0, 1.24], arrives),
    yaw: lerp(0.76, 0.44, arrives),
    t,
    speed: 0.52 * Math.sin(Math.PI * arrives),
    hand: Math.max(accent(t, [9.7, 10.74, 13.03]), accent(t, [21.9, 23.2, 24.43])),
    jaw: voice('yellow'),
  })
  act(set.orange, {
    at: [-1.11 + 1.91 * ease(t, 24.9, 30), 0, 2.73],
    yaw: -0.14 + 0.68 * ease(t, 25.2, 28.9),
    t,
    speed: 0.47 * accent(t, [25, 27.15, 30]),
    hand: 0.42 * voice('orange'),
    jaw: voice('orange'),
  })
  const down = Math.max(0, 1 - Math.abs(t - 19.8) * 10, 1 - Math.abs(t - 20.055) * 10)
  if (t >= 19.36 && t <= 20.44) grip(set.purple, [-0.65, 1.09 - 0.048 * down, 0.76])
  const offering = accent(t, [9.4, 10.93, 13.3]) + accent(t, [21.6, 23.2, 25.1])
  if (offering > 0.03) grip(set.yellow, [-1.28, 1.07 + offering * 0.1, 1.58])
  if (t >= 6.37 && t < 7.72) grip(set.pink, [0.86, 1.04, 1.01])
  const hand = set.yellow.root.getObjectByName('hand-right')!.getWorldPosition(new T.Vector3())
  set.passes.forEach((pass, i) => {
    pass.visible = t > 9.91 && t < 26.31
    pass.position.copy(hand).add(new T.Vector3(-0.052 + i * 0.044, 0.032 + i * 0.003, 0.056))
    pass.rotation.y = -0.3 + i * 0.27
  })
  openingCamera(camera, t)
}

function makeWarning(texture: T.Texture) {
  const scene = new T.Scene()
  const animate = makePark(scene)
  const gate = buildGate(scene)
  gate.pod.visible = false
  const support = group('cabine de contrôle', scene, [0.68, 0, -1.74])
  box(support, 'châssis de l’écran', {
    size: [2.91, 1.65, 0.17],
    at: [0, 2.94, 0],
    color: 0x384353,
  })
  const screen = new T.Mesh(
    new T.PlaneGeometry(2.74, 1.49),
    new T.MeshBasicMaterial({ map: texture, toneMapped: false }),
  )
  support.add(screen)
  screen.position.set(0, 2.94, 0.101)
  box(support, 'rampe', { size: [3.65, 0.12, 0.19], at: [0, 1.98, 0.49], color: 0x416e75 })
  const drops = [-1.09, -0.24, 0.61].map((x) => {
    tube(support, 'buse', {
      a: [x, 1.99, 0.53],
      b: [x, 1.72, 0.53],
      ra: 0.054,
      rb: 0.042,
      color: 0x4a4659,
    })
    return oval(support, 'goutte mauve', {
      radii: [0.04, 0.085, 0.04],
      at: [x, 1.66, 0.53],
      color: 0xaa52bd,
    })
  })
  const girl = visitor(scene, { id: 'ciré jaune', color: 0xf3b731, skin: 0xf2bc9e, scale: 0.65 })
  const family = [
    visitor(scene, { id: 'parent', color: 0x4b8284, skin: 0xdca486, scale: 1.1 }),
    visitor(scene, { id: 'parent 2', color: 0xa36c98, skin: 0xd3a084, scale: 0.98 }),
  ]
  return { scene, animate, gate, girl, family, drops }
}

function playWarning(set: ReturnType<typeof makeWarning>, camera: T.PerspectiveCamera, t: number) {
  set.animate(t)
  const walk = ease(t, 79.18, 84.67)
  const near = ease(t, 81.05, 83.83)
  set.gate.door.rotation.y = 1.48 * ease(t, 78.9, 80.14)
  act(set.girl, {
    at: [0.72, 0, lerp(1.69, -0.99, walk)],
    yaw: Math.PI - 0.29,
    t,
    speed: 0.82 * Math.sin(walk * Math.PI),
    gaze: -0.22 * near,
    hand: 0.23 * accent(t, [79.82, 80.57, 82.01]),
  })
  set.family.forEach((person, i) =>
    act(person, {
      at: [1.36 + i * 0.7, 0, 1.82 + i * 0.47 - 1.67 * ease(t, 80.57 + i * 0.39, 84.96)],
      yaw: Math.PI,
      t,
      speed: 0.56 * accent(t, [80.57 + i * 0.39, 82.36, 84.98]),
    }),
  )
  set.drops.forEach((drop, i) => {
    const grow = ease(t, 80.7 + i * 0.26, 84.5 + i * 0.1)
    drop.visible = grow > 0.02
    drop.scale.set(0.04 * grow, 0.1 * grow, 0.04 * grow)
    drop.position.y = 1.735 - 0.107 * grow
  })
  if (t < 77.95)
    sight(
      camera,
      { from: [-0.68, 1.32, 3.37], look: [0.72, 2.31, -0.76], fov: 44, track: [0.23, 0.23, -0.81] },
      ease(t, 75, 78),
    )
  else if (t < 80.04) sight(camera, { from: [1.82, 2.35, 1.25], look: [0.68, 2.9, -1.63], fov: 37 })
  else if (t < 82.75)
    sight(
      camera,
      {
        from: [-1.22, 1.58, 2.09],
        look: [0.68, 0.93, lerp(0.58, -0.41, walk)],
        fov: 40,
        track: [0.4, -0.21, -0.37],
      },
      near,
    )
  else
    sight(
      camera,
      { from: [-1.12, 1.37, 1.84], look: [0.35, 1.34, -0.79], fov: 41, track: [0.29, 0.08, -0.24] },
      ease(t, 82.75, 85),
    )
}

export function prepareReworkPark(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer) {
  const image = new T.WebGLRenderTarget(480, 270)
  const opening = makeOpening()
  const warning = makeWarning(image.texture)
  const feed = new T.Scene()
  feed.background = new T.Color(0x51304f)
  feed.add(new T.HemisphereLight(0xffdfd4, 0x655060, 3.19))
  const pink = cast(feed, makePossessedPink())
  const studio = new T.PerspectiveCamera(29, 16 / 9, 0.06, 40)
  sight(studio, { from: [-0.18, 1.52, 2.17], look: [0.01, 1.32, 0], fov: 29 })
  return (t: number, voice: Voices) => {
    if (t < 31) {
      playOpening(opening, camera, { t, voice })
      renderer.render(opening.scene, camera)
    } else {
      playWarning(warning, camera, t)
      act(pink, { at: [0, 0, 0], yaw: 0.03, t, hand: 0.38 * voice('pink'), jaw: voice('pink') })
      renderer.setRenderTarget(image)
      renderer.render(feed, studio)
      renderer.setRenderTarget(null)
      renderer.render(warning.scene, camera)
    }
  }
}
