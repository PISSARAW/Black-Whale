import * as T from 'three'
import { buildCrowd } from '../hundredCrowd'
import { makeFilmFigure } from '../filmCast'
import { block, flat, makeSet } from '../../../src/lib/scenery/arena/set'
import type { Point } from '../../../src/lib/scenery/arena/types'
import { cityBackdrop, lightPool, paintedTexture } from './setDecor'
import type { Shot357 } from './types'
import { armToward } from './v6Motion'
import { closingMark, emblem } from './v6Emblems'

export const ease = T.MathUtils.smoothstep

export interface FilmRoom357 {
  root: T.Group
  move: (shot: Shot357, t: number) => void
}

function road() {
  const root = new T.Group()
  root.add(block([43, 0.17, 53], [0, -0.102, -16], 0x302f3c))
  for (let i = 0; i < 13; i++) {
    const z = i * 3.7 - 35.3
    root.add(block([0.066, 0.009, 1.62], [3.6, -0.012, z], 0x756978))
  }
  for (const x of [-9.8, 9.8]) root.add(block([2.3, 0.21, 52], [x, -0.035, -15], 0x50515c))
  for (let i = 0; i < 9; i++)
    root.add(block([0.28, 0.016, 3.45], [-7.1 + 0.42 * i, 0.003, 2.9], 0x7c737a))
  return root
}

function building(x: number, z: number, index: number) {
  const height = 3.0 + (index % 7) * 1.06,
    width = 2.05 + 0.3 * (index % 3)
  const root = new T.Group()
  root.position.set(x, 0, z)
  root.add(
    block(
      [width, height, 2.84],
      [0, height / 2, -0.83],
      [0x394450, 0x273047, 0x45505c, 0x323448][index % 4],
    ),
  )
  root.add(
    block([width + 0.18, 0.12, 2.94], [0, height, -0.82], 0x515465),
    block([width * 0.88, 0.22, 0.16], [0, 1.98, 0.66], index % 2 ? 0x666074 : 0x566773),
  )
  for (let y = 2.7; y < height - 0.37; y += 0.84)
    for (let c = 0; c < 3; c++) {
      const lit = (c + index + Math.floor(y * 2)) % 4 === 1
      root.add(
        block([0.31, 0.49, 0.048], [(c - 1) * width * 0.29, y, 0.61], lit ? 0xada083 : 0x252939),
      )
    }
  return root
}

function tower() {
  const body = new T.Group()
  body.position.set(0, 0, -15)
  for (let i = 0; i < 21; i++) {
    const r = 2.2 - (1.63 * i) / 21 + (i > 10 && i < 15 ? 0.19 : 0)
    const y = i * 1.13 + 0.53
    const tier = new T.Mesh(
      new T.CylinderGeometry(r * 0.94, r, 1.15, 18),
      flat(i % 2 ? 0x6e7584 : 0x828893),
    )
    tier.position.y = y
    const band = new T.Mesh(new T.CylinderGeometry(r + 0.025, r + 0.025, 0.21, 18), flat(0x3e5369))
    band.position.y = y + 0.33
    body.add(tier, band)
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5
      const port = block(
        [0.09, 0.11, 0.024],
        [Math.sin(a) * (r + 0.035), y + 0.35, Math.cos(a) * (r + 0.035)],
        k % 4 ? 0x9395a0 : 0xf3cca1,
      )
      port.rotation.y = a
      body.add(port)
    }
  }
  body.add(
    block([0.13, 2.8, 0.13], [0, 24.55, 0], 0x536070),
    block([0.16, 0.12, 0.16], [0, 25.93, 0], 0xb66f60),
  )
  return body
}

let vapourMap: T.CanvasTexture

export function makeVapour(count: number, tint = 0x7b737c) {
  vapourMap ??= paintedTexture([160, 160], (ctx) => {
    for (let i = 0; i < 18; i++) {
      const x = 80 + Math.sin(i * 12.8) * (i % 5) * 6
      const y = 80 + Math.cos(i * 62) * (i % 5) * 7
      const r = 25 + (i % 6) * 7,
        grad = ctx.createRadialGradient(x, y, 2, x, y, r)
      grad.addColorStop(0, 'rgba(255,255,255,.24)')
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 160, 160)
    }
  })
  const root = new T.Group()
  const cloud = Array.from(
    { length: count },
    () =>
      new T.Sprite(
        new T.SpriteMaterial({
          map: vapourMap,
          color: tint,
          transparent: true,
          depthWrite: false,
        }),
      ),
  )
  root.add(...cloud)
  return { root, cloud }
}

function wheel(x: number, z: number) {
  const tire = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.19, 24), flat(0x21202a))
  tire.position.set(x, 0.31, z)
  tire.rotation.z = Math.PI / 2
  const hub = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.2, 17), flat(0x7a7781))
  hub.position.copy(tire.position)
  hub.rotation.copy(tire.rotation)
  return [tire, hub]
}

function ambulance(x: number, z: number, turn: number) {
  const root = new T.Group()
  root.position.set(x, 0, z)
  root.rotation.y = turn
  root.add(
    block([1.78, 1.3, 2.65], [0, 1.07, -0.42], 0xbab5ab),
    block([1.68, 0.96, 1.25], [0, 0.91, 1.35], 0xbbb8b4),
    block([1.38, 0.4, 0.036], [0, 1.45, 1.92], 0x425366),
    block([1.64, 0.12, 0.08], [0, 0.46, 1.97], 0x60616c),
    block([1.82, 0.18, 2.61], [0, 0.89, -0.42], 0x96566a),
    block([1.38, 0.94, 0.03], [0, 1.07, -1.75], 0x393447),
  )
  const lights = new T.Group()
  lights.add(
    block([0.29, 0.13, 0.15], [-0.4, 1.81, 0.3], 0x5da5e8),
    block([0.29, 0.13, 0.15], [0.4, 1.81, 0.3], 0xc86671),
  )
  root.add(lights)
  const doors = [-1, 1].map((sign) => {
    const g = new T.Group()
    g.position.set(sign * 0.86, 1.07, -1.78)
    g.add(
      block([0.84, 1.23, 0.09], [-sign * 0.41, 0, 0], 0xc7bcb5),
      block([0.6, 0.33, 0.11], [-sign * 0.42, 0.3, -0.035], 0x556572),
      block([0.85, 0.134, 0.1], [-sign * 0.42, -0.18, -0.013], 0x9a4a60),
    )
    root.add(g)
    return g
  })
  for (const side of [-0.846, 0.846])
    for (const axle of [-1.17, 1.18]) root.add(...wheel(side, axle))
  return { root, lights, doors }
}

function responder(index: number) {
  const person = makeFilmFigure('civil', index)
  const rig = person.rig
  rig.torso.add(
    block([0.32, 0.035, 0.043], [0, 0.09, 0.14], 0xc9ae7b),
    block([0.235, 0.14, 0.035], [0, 0.19, 0.142], 0x8c603e),
  )
  const cap = new T.Mesh(
    new T.SphereGeometry(0.157, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.47),
    flat(0xd1c5a5),
  )
  cap.position.set(0, 0.061, 0)
  rig.head.add(cap)
  person.lod.near.visible = true
  return person
}

function news(): FilmRoom357 {
  const root = new T.Group()
  const approximateTower = tower()
  const paintedCity = cityBackdrop([0, 6.7, -43], [87, 25])
  const streetWalls = new T.Group()
  root.add(road(), approximateTower, paintedCity, streetWalls)
  for (let i = 0; i < 17; i++) {
    const x = i % 2 ? 6.1 + (i % 3) * 1.02 : -6.6 - (i % 3) * 0.93
    streetWalls.add(building(x, 4.1 - i * 2.42, i))
  }
  const first = ambulance(0.43, -0.28, Math.PI)
  const next = ambulance(3.5, -2.54, -1.49)
  const reflection = new T.Mesh(
    new T.PlaneGeometry(1.37, 0.3),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x9caabf }),
  )
  reflection.position.set(0, 1.498, 1.944)
  reflection.name = 'ambulance-windshield'
  next.root.add(reflection)
  const steam = makeVapour(14, 0x484651)
  steam.root.position.set(0, 24, -14.8)
  const staff = Array.from({ length: 5 }, (_, i) => responder(i + 7))
  root.add(
    first.root,
    next.root,
    steam.root,
    lightPool([-0.12, 0.017, 0.2], [7, 10], { colour: 0x8f6b8b, opacity: 0.33 }),
    ...staff.map((model) => model.root),
  )
  return {
    root,
    move(shot, t) {
      const windshield = shot.coverage?.kind === 'windshield'
      reflection.visible = windshield
      approximateTower.visible = !shot.backdropChapter
      paintedCity.visible = !shot.backdropChapter
      steam.root.visible = !shot.backdropChapter
      streetWalls.visible = !shot.backdropChapter
      const second = shot.beat === 'ambulance'
      if (windshield) t = 0
      first.root.position.z = -0.28 - 1.0 * ease(t, 0, 0.3)
      first.doors.forEach((door, i) => {
        door.rotation.y = (i ? 1 : -1) * (1.02 * ease(t, 0.19, 0.62))
      })
      first.lights.visible = Math.floor(t * 24) % 4 < 3
      next.lights.visible = Math.floor(t * 24 + 2) % 4 < 3
      next.root.position.x = 3.5 - 0.49 * t
      staff.forEach((person, i) => {
        if (shot.revision === 7) {
          const x = -1.24 - (i % 3) * 0.65
          const z = 2.28 - i * 1.14 + t * (i % 2 === 0 ? -1.38 : -0.79)
          person.root.position.set(x, 0, z)
          person.root.rotation.y = Math.PI
        } else {
          const z = 1.06 - i * 0.63 + t * (i % 2 ? 1.6 : -0.72)
          person.root.position.set(-0.45 + i * 0.83 + (second ? t * 0.48 : 0), 0, z)
          person.root.rotation.y = i % 2 ? -0.28 : 2.34
        }
        person.animate(t * 5.7 + i, 'walk', { transitionSeconds: 0 })
      })
      steam.cloud.forEach((smoke, i) => {
        const p = (i / 14 + t * 0.18) % 1
        smoke.position.set(
          0.23 + 6.1 * p,
          -0.05 + 3.8 * p + 0.44 * Math.sin(i * 1.9),
          -0.25 + 1.9 * Math.sin(i * 0.72) * p,
        )
        smoke.scale.setScalar(1.1 + 5.1 * p)
        smoke.material.opacity = 0.72 * (1 - p)
      })
    },
  }
}

function cot() {
  const group = new T.Group()
  group.add(
    block([0.59, 0.075, 1.81], [0, 0.91, 0], 0xc1b6ac),
    block([0.49, 0.16, 1.55], [0, 1.02, 0], 0x84838b),
  )
  for (const x of [-0.24, 0.24]) {
    group.add(
      block([0.032, 0.79, 0.032], [x, 0.48, -0.59], 0x939a9e),
      block([0.032, 0.79, 0.032], [x, 0.48, 0.59], 0x939a9e),
    )
    for (const z of [-0.61, 0.61]) {
      const roll = new T.Mesh(new T.CylinderGeometry(0.092, 0.092, 0.048, 15), flat(0x33313b))
      roll.position.set(x, 0.104, z)
      roll.rotation.z = Math.PI / 2
      group.add(roll)
    }
  }
  return group
}

function triage(): FilmRoom357 {
  const root = new T.Group(),
    stretcher = cot()
  root.add(
    block([13, 0.3, 17], [0, -0.17, -1], 0x746e77),
    block([0.15, 4.9, 15], [3.75, 2.45, -1.2], 0x65636f),
  )
  for (let i = 0; i < 8; i++) {
    const z = 5.25 - i * 1.73
    root.add(
      block([0.12, 4.1, 0.42], [-3.7, 2.03, z], 0x74757c),
      block([7.6, 0.17, 0.42], [0, 3.61, z], 0x565666),
      block([3.8, 0.065, 0.18], [0.1, 3.52, z], 0xd3c7aa),
      lightPool([0.25, 0.007, z], [6.1, 2.0], { colour: 0xd1bd9b, opacity: 0.22 }),
    )
  }
  const staff = Array.from({ length: 5 }, (_, i) => responder(i))
  for (const x of [-2.63, 1.92]) {
    const staged = cot()
    staged.position.set(x, 0, -3.72)
    root.add(staged)
  }
  root.add(stretcher, ...staff.map((item) => item.root))
  return {
    root,
    move(shot, t) {
      const stairs = shot.coverage?.kind === 'stairwell'
      const z = stairs ? 1.12 + 2.42 * t : -2.73 + 3.85 * t
      stretcher.position.set(0.04, 0, z)
      staff.forEach((person, i) => {
        const waiting = shot.revision === 7 ? [-1.76, -0.81, 0.94] : [-2.6, -1.55, -0.5]
        const clearance = stairs ? 0.99 + 0.09 * ease(t, 0, 0.24) : 0.99
        person.root.position.set(
          i < 2 ? 0.07 : waiting[i - 2],
          0,
          i < 2 ? z + (i ? -clearance : clearance) : -3.3 + t + (stairs ? 1 : 0),
        )
        person.root.rotation.y =
          i < 2 ? (stairs && i === 0 ? Math.PI * ease(t, 0.02, 0.36) : 0) : 1.9
        person.animate(i + t * 5 + (stairs ? 5 : 0), 'walk', { transitionSeconds: 0 })
        if (stairs && i < 2) {
          const handle = z + (i ? -0.91 : 0.91)
          const rig = Object.assign(person.rig, { joints: person.joints })
          rig.figure.updateWorldMatrix(true, true)
          const take = i === 0 ? ease(t, 0.29, 0.45) : ease(t, 0, 0.13)
          for (const side of [0, 1]) {
            const lateral = (side === i ? 0.215 : -0.215) + 0.04
            const wrist = person.joints.hands[side].getWorldPosition(new T.Vector3())
            armToward(rig, side, wrist.lerp(new T.Vector3(lateral, 0.922, handle), take))
          }
        }
      })
    },
  }
}

export const arenaCentre: Point = [3.78, 0, 0.75]

export const rows = [12, 18, 23, 27, 32, 37, 42]

function arena(): FilmRoom357 {
  const { root } = makeSet(356)
  const crowd = buildCrowd(191),
    revisedCrowd = buildCrowd(191, closingMark)
  const steam = makeVapour(23, 0x8e8490)
  root.add(crowd.group, revisedCrowd.group, steam.root)
  const center: Point = [0, 0, -0.92]
  return {
    root,
    move(shot, t) {
      const revised = shot.revision === 7
      const focus = revised ? arenaCentre : center
      crowd.group.visible = !revised
      revisedCrowd.group.visible = revised
      const clock =
        shot.coverage?.kind === 'eyeToChest'
          ? 252
          : revised
            ? (shot.arenaFrame ?? 0) + t * (shot.frames - 1)
            : t * 118
      const camera = new T.Vector3(...shot.camera!.from).lerp(new T.Vector3(...shot.camera!.to), t)
      ;(revised ? revisedCrowd : crowd).update(Math.round(clock), focus, {
        camera,
        look: new T.Vector3(...focus),
      })
      const trigger = shot.beat === 'memoryBlast' ? 0.72 : 0.26
      const blooming = shot.beat === 'newsBlast' || shot.beat === 'memoryBlast'
      steam.cloud.forEach((smoke, i) => {
        const p = ease(t, trigger, trigger + 0.47)
        const a = i * 2.399
        const drift = revised ? 1.62 * p : 0
        smoke.position.set(
          focus[0] + drift + Math.sin(a) * ((i % 4) * 0.52 + 0.4) * p,
          (0.16 + 0.19 * i) * p,
          focus[2] - 0.51 * drift + Math.cos(a) * ((i % 7) * 0.33 + 0.62) * p,
        )
        smoke.scale.setScalar(0.25 + (2.0 + (i % 8) * 0.2) * p)
        smoke.material.opacity = blooming ? (0.6 - i * 0.014) * p : 0
      })
    },
  }
}

async function street(): Promise<FilmRoom357> {
  const root = new T.Group(),
    { whaleScreen } = await import('./shipScreen')
  const glass = await whaleScreen([2.36, 1.66, -2.027])
  const improvedGlass = await whaleScreen([2.36, 1.66, -2.024], true)
  root.add(
    road(),
    cityBackdrop([0, 5.5, -19], [48, 20]),
    block([15, 5, 0.38], [0, 2.5, -2.66], 0x454253),
    block([2.3, 1.2, 0.08], [2.36, 1.66, -2.085], 0x242938),
    glass,
    improvedGlass,
    block([3.04, 0.112, 0.19], [2.36, 2.27, -2.018], 0x7a7a85),
    block([3.04, 0.115, 0.19], [2.36, 1.04, -2.01], 0x605965),
    lightPool([2.72, 0.009, -0.83], [6.2, 3.4], { colour: 0xad8b73, opacity: 0.34 }),
  )
  for (let i = 0; i < 12; i++) root.add(building(-18 + 3.3 * i, -5.35, i + 13))
  const pedestrians = Array.from({ length: 9 }, (_, i) => makeFilmFigure('civil', i))
  root.add(...pedestrians.map((pedestrian) => pedestrian.root))
  return {
    root,
    move(shot, t) {
      glass.visible = shot.revision !== 7
      improvedGlass.visible = shot.revision === 7
      pedestrians.forEach((extra, i) => {
        const closeStreet = ['shipWindow', 'shipBriefing', 'shipAccess'].includes(shot.beat ?? '')
        const revised = shot.revision === 7
        const z = revised
          ? closeStreet
            ? 1.72 + (i % 2) * 0.81
            : i % 2
              ? -1.12
              : 1.37
          : -1.04 + (i % 3) * 0.91 + (closeStreet ? 1.55 : 0)
        const x = -7.2 + i * (revised ? 1.95 : 1.51) + t * (i % 2 ? -2.24 : 1.76)
        extra.root.visible = shot.coverage?.kind !== 'shipLayers' || x < 1.6 || x > 4.5 || z > 1.3
        extra.root.position.set(x, 0, z)
        extra.root.rotation.y = (Math.PI / 2) * (i % 2 ? -1 : 1)
        extra.lod.near.visible = i < 6
        extra.lod.far.visible = i >= 6
        extra.animate(t * 4.5 + i, 'walk', { transitionSeconds: 0 })
      })
    },
  }
}

export const filmSets = { news, triage, arena, street, emblem }
