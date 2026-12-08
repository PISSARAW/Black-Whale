import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makeWitness } from '../models/heroes'
import { makePark } from './tokyoland-set'
import {
  cameraView,
  character,
  ease,
  label,
  lerp,
  outfit,
  pose,
  rail,
  ride,
  targetHand,
  ticket,
  type Voice,
  violet,
} from './graffino-v4-plot'

export function parkSet(feed: T.Texture) {
  const world = new T.Scene()
  const animate = makePark(world)
  const kiosk = group('entrée du prochain tour', world, [0, 0, -0.6])
  box(kiosk, 'linteau des buses', { size: [3.4, 0.18, 0.24], at: [0, 2.13, 0], color: 0x406d72 })
  box(kiosk, 'support vidéo', {
    size: [2.26, 1.49, 0.15],
    at: [-0.48, 3.08, -0.04],
    color: 0x302a3b,
  })
  const screen = new T.Mesh(
    new T.PlaneGeometry(2.12, 1.19),
    new T.MeshBasicMaterial({ map: feed, toneMapped: false }),
  )
  screen.position.set(-0.48, 3.1, 0.055)
  kiosk.add(screen)
  const billboard = label(kiosk, 'NEXT RIDE', [-0.48, 3.1, 0.067])
  billboard.scale.set(1.46, 1.68, 1)
  const nozzles = [-0.67, 0.18, 1.04].map((x) => {
    tube(kiosk, 'buse', {
      a: [x, 2.16, 0.37],
      b: [x, 1.88, 0.37],
      ra: 0.064,
      rb: 0.045,
      color: 0x5b5868,
      sides: 11,
    })
    return oval(kiosk, 'goutte de peinture', {
      radii: [0.055, 0.123, 0.054],
      at: [x, 1.79, 0.37],
      color: violet,
    })
  })
  const gate = box(kiosk, 'portillon', {
    size: [1.32, 0.075, 0.07],
    at: [0.45, 0.9, 0.15],
    color: 0xd3865c,
  })
  rail(world, [-1.77, 0.98, 1.14], [-0.22, 0.98, 1.14])
  const child = character(world, makeWitness('visiteur-au-ciré-jaune', 0xf4bf3a, 0xf0bd9b).root)
  child.root.scale.setScalar(0.68)
  const adults = [0x447979, 0x975d84].map((color, i) =>
    character(world, makeWitness('famille-' + i, color, 0xd29372).root),
  )
  const trio = ['purple', 'yellow', 'pink', 'orange'].map((name) => character(world, outfit(name)))
  const third = ticket(world)
  const sparePasses = [ticket(world), ticket(world)]
  sparePasses.forEach((pass) => {
    pass.visible = false
  })
  return {
    world,
    animate,
    child,
    adults,
    trio,
    third,
    billboard,
    screen,
    nozzles,
    gate,
    sparePasses,
    ride: ride(world),
  }
}

export function putPark(
  set: ReturnType<typeof parkSet>,
  camera: T.PerspectiveCamera,
  take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean },
) {
  const { t, voices, finish, actual } = take
  const firstMeeting = actual !== undefined && actual < 10
  set.animate(t)
  const early = t < 27
  const safe = t >= 235.9
  const alreadyWaiting = ease(t, 87.6, 91.8)
  const boarding = ease(t, 235.9, 238.0)
  const advance = early ? ease(t, 9.0, 12.0) * 0.34 : alreadyWaiting * 2.06 + boarding * 1.07
  set.screen.visible = !early && !safe
  set.billboard.visible = !set.screen.visible
  const threat =
    (ease(t, 90.1, 95.35) * (1 - ease(t, 129.5, 131.5)) +
      ease(t, 200.1, 206.1) * (1 - ease(t, 235.9, 236.36))) *
    0.91
  for (const [i, drop] of set.nozzles.entries()) {
    drop.visible = threat > 0.02
    drop.scale.set(0.055 * threat, 0.124 * threat, 0.056 * threat)
    drop.position.y = 1.892 - 0.13 * threat
    drop.rotation.z = Math.sin(t * 5 + i) * 0.08
  }
  set.gate.rotation.z = boarding * 1.47
  pose(set.child, t, {
    at: [
      firstMeeting ? 0.6 : early ? 1.17 : 0.22,
      0,
      firstMeeting ? 1.74 - advance : 2.18 - advance,
    ],
    yaw: early ? -0.56 : Math.PI,
    gaze: -0.25 - 0.15 * threat,
    walk: 0.27 * ((advance > 0.03 && early) || (boarding > 0 && boarding < 1) ? 1 : 0),
  })
  set.adults.forEach((person, i) => {
    pose(person, t, {
      at: [
        firstMeeting ? 2.62 + i * 0.41 : early ? i * 0.67 + 0.27 : 1.48 + i * 0.51,
        0,
        (early ? 2.78 : 3.4) + i * 0.24 - advance,
      ],
      yaw: Math.PI,
      gaze: -0.19,
    })
  })
  set.trio.forEach((person, i) => {
    person.root.visible = early
    if (!early) return
    const name = ['purple', 'yellow', 'pink', 'orange'][i]
    const exits = i === 2 ? ease(t, 24.7, 27) : 0
    pose(person, t, {
      at: [-1.37 + i * 0.59 + 1.39 * exits, 0, 1.22 + (i % 2) * 0.19 + 0.56 * exits],
      yaw: [0.48, -0.04, -0.46, -0.19][i] + 0.98 * exits,
      touch: name === 'pink' ? ease(t, 16.8, 19.2) : 0,
      walk: 0.55 * exits,
      jaw: voices(name),
    })
  })
  set.third.visible = early && t >= 20.25
  set.third.position.set(-0.23, 0.991, 1.14)
  if (firstMeeting) {
    cameraView(camera, { from: [2.3, 1.39, 3.4], focus: [0.22, 1.0, 1.36], fov: 40 })
    if (actual >= 6.31) targetHand(set.trio[2], [0.17, 1.04, 1.48])
  } else if (finish && t >= 18.2 && t < 21.1) {
    cameraView(camera, { from: [-1.22, 1.46, 2.73], focus: [-0.25, 1.33, 1.43], fov: 34 })
  } else if (finish && t >= 21.1 && t < 22.1) {
    set.third.visible = true
    cameraView(camera, { from: [-0.48, 1.56, 0.25], focus: [-0.23, 1.02, 1.14], fov: 27 })
  } else if (finish && t >= 24.0 && t < 26.4) {
    cameraView(camera, { from: [-2.26, 1.39, 2.79], focus: [-1.08, 1.35, 1.24], fov: 35 })
  } else if (early) {
    const clock = actual ?? t
    const down = actual === undefined ? 12 : 19.8
    const taps = Math.max(
      0,
      1 - Math.abs(clock - down) * 11,
      1 - Math.abs(clock - down - 0.255) * 11,
    )
    if (t >= 11.6 && t < 12.55) targetHand(set.trio[0], [-1.48, 1.0 + 0.018 * (1 - taps), 1.14])
    if (finish && t >= 11.7 && t < 12.55) {
      cameraView(camera, { from: [-2.28, 1.2, 2.25], focus: [-1.48, 1.012, 1.14], fov: 26 })
    } else if (t < 12.6)
      cameraView(camera, { from: [-1.26, 1.51, 4.77], focus: [0.08, 0.89, 1.28], fov: 40 })
    else
      cameraView(camera, {
        from: [lerp(-0.89, -0.43, ease(t, 13, 26)), 1.47, 3.62],
        focus: [-0.64 + 0.71 * ease(t, 24.7, 27), 1.23, 1.36],
        fov: 42,
      })
  } else if (t >= 234.15) {
    cameraView(camera, { from: [-1.62, 1.43, 1.8], focus: [0.18, 1.38, -0.03], fov: 40 })
  } else if (finish && t >= 90.75 && t < 94.25) {
    cameraView(camera, { from: [-1.62, 1.43, 1.8], focus: [0.18, 1.38, -0.03], fov: 40 })
  } else if (t >= 199.5) {
    cameraView(camera, { from: [-1.62, 1.43, 1.8], focus: [0.18, 1.38, -0.03], fov: 40 })
  } else {
    cameraView(camera, {
      from: [-1.72, 1.82, 4.89 - 0.58 * ease(t, 85.4, 94.2)],
      focus: [-0.06, 1.94, -0.28],
      fov: 43,
    })
  }
}
