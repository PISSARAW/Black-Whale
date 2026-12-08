import * as THREE from 'three'
import { ease, face, fitShoulders, type Performer } from '../cast'
import { playFlute } from '../concertOpening'
import { poseIntro } from '../concertIntro'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk } from '../passage'
import { floorShade, groundStride } from '../physicalContact'
import { doorway, lamp, portal, room } from './opticsBanquet'

type Hall = ReturnType<typeof setup>

function setup() {
  const { cast, scene } = room()
  const open = portal(scene)
  const { kacho, fugetsu } = cast.intro.banquet.twins
  const guard = cast.intro.guard
  const party = [cast.keeney, kacho, fugetsu, guard]
  party.forEach((who) => fitShoulders(who, 0.038))
  const shadows = party.map((who) => floorShade(scene, who))
  for (const actor of [cast.table.guest, cast.table.neighbor]) actor.root.visible = false
  cast.table.chairs.visible = cast.table.glass.visible = false
  const guests = cast.intro.banquet.guests
  const witness = guests.reduce((a, b) =>
    a.root.position.distanceToSquared(v(6, 0, -8)) < b.root.position.distanceToSquared(v(6, 0, -8))
      ? a
      : b,
  )
  lamp(scene, { at: v(7.86, 2.72, -15.75), target: doorway, tint: 0xffc48b, power: 12 })
  return { cast, scene, open, kacho, fugetsu, guard, guests, witness, shadows }
}

function listen(t: number, guest: Performer, order: number) {
  const { z, x } = guest.root.position
  const delay = (order % 7) * 0.17
  const front = z > 9
  const nearDoor = z < -4 && x > 2.5
  const takesIn = arc(t, [1.32 + delay, 2.36 + delay, 5.79 + delay, 8.29 + delay])
  const notices = nearDoor ? arc(t, [5.47 + delay, 6.37 + delay, 8.51, 9.91]) : 0
  guest.head.rotation.x += (front ? -0.095 : 0.065) * takesIn
  guest.head.rotation.y += (front ? 0.04 : -0.08) * takesIn + 0.49 * notices
  guest.rig.arms[order % 2].rotation.x += (front ? 0.24 : 0.13) * takesIn
  guest.rig.torso.rotation.y += 0.1 * notices
}

function waitForKeeney(t: number, { kacho, fugetsu, cast, guard }: Hall) {
  const sees = arc(t, [3.59, 4.35, 7.24, 8.56])
  const follows = arc(t, [6.6, 7.35, 9.83, 10.52])
  const signal = arc(t, [7.03, 7.53, 8.05, 8.65])
  cast.keeney.root.visible = true
  cast.keeney.root.position.set(8.99, 0, -15.52)
  cast.keeney.root.rotation.y = -1.32
  cast.keeney.head.rotation.y += 0.42 * signal
  cast.keeney.rig.arms[1].rotation.x -= 0.36 * signal
  cast.keeney.rig.arms[1].rotation.z -= 0.19 * signal
  kacho.root.position.set(7.9, 0, -15.86)
  fugetsu.root.position.set(7.27, 0, -15.57)
  kacho.head.rotation.y += 0.75 * sees
  fugetsu.head.rotation.y += 0.58 * follows
  fugetsu.head.rotation.x += 0.1 * follows
  guard.root.visible = true
  guard.root.position.set(6.41, 0, -16.76)
  guard.root.rotation.y = 0.27
  guard.head.rotation.y -= 0.35 * arc(t, [8.36, 9.27, 9.82, 10.56])
  for (const who of [cast.keeney, kacho, fugetsu, guard]) groundStride(who)
}

function geography(t: number, camera: THREE.PerspectiveCamera, stage: Hall) {
  if (t < 3.8) {
    const drift = ease(0, 3.8, t)
    frame(camera, { at: v(-7.23 + 1.2 * drift, 3.3, 17.9), look: v(-0.23, 1.62, 25.9), fov: 63 })
  } else if (t < 6.27) {
    const head = stage.witness.head.getWorldPosition(v())
    const notices = ease(4.79, 6.19, t)
    frame(camera, {
      at: head.clone().add(v(0.72 - 0.05 * notices, 0.14, 0.93)),
      look: head.add(v(0, -0.19, 0)),
      fov: 46,
    })
  } else {
    const drift = ease(6.27, 10.55, t)
    frame(camera, {
      at: v(1.97 + 0.87 * drift, 2.44 - 0.43 * drift, -14.03 - 0.69 * drift),
      look: v(8.36, 1.18, -15.7),
      fov: 62 - 9 * drift,
    })
  }
}

export const banquetRoute = {
  duration: 253 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = setup()
    return (t: number) => {
      const { cast, scene, guard } = stage
      // The first bars still hold the audience while Keeney prepares the side door.
      cast.intro.banquet.twins.kacho.root.position.set(8.08, 0, -15.9)
      cast.intro.banquet.twins.fugetsu.root.position.set(7.43, 0, -15.83)
      poseIntro(20 + t, cast.intro, () => undefined)
      // Use the existing concert performance and earpiece placement.
      stage.open(0.42 * ease(6.97, 10.43, t))
      for (const [i, who] of [stage.kacho, stage.fugetsu, cast.keeney, guard].entries())
        who.update(t + i * 1.27)
      playFlute(t + 2.89, cast.intro)
      stage.guests.forEach((guest, i) => {
        guest.update(31 + t * 0.57 + i * 0.38)
        listen(t, guest, i)
      })
      waitForKeeney(t, stage)
      stage.shadows.forEach((place) => place())
      geography(t, camera, stage)
      renderer.render(scene, camera)
    }
  },
}

const routes = [
  {
    from: v(9.43, 0, -15.63),
    to: v(11.93, 0, -15.63),
    starts: 0.77,
    ends: 6.73,
    lane: -0.03,
    tempo: 1.11,
  },
  {
    from: v(8.07, 0, -15.91),
    to: v(10.73, 0, -15.93),
    starts: 2.48,
    ends: 9.77,
    lane: -0.22,
    tempo: 1.13,
  },
  {
    from: v(7.39, 0, -15.56),
    to: v(9.99, 0, -15.53),
    starts: 3.93,
    ends: 11.4,
    lane: 0.18,
    tempo: 1.23,
  },
]

function crossTheDoor(t: number, stage: Hall) {
  for (const [i, who] of [stage.cast.keeney, stage.kacho, stage.fugetsu].entries()) {
    const mark = routes[i]!
    const beat = t + (i === 2 ? 0.14 * ease(6.2, 8.9, t) - 0.22 * arc(t, [5.3, 5.8, 6.1, 6.9]) : 0)
    const advance = progress(beat, [mark.starts, mark.ends, i ? 0.54 : 0.45])
    who.root.position.copy(mark.from).lerp(mark.to, advance)
    who.root.position.z = THREE.MathUtils.lerp(
      mark.from.z,
      doorway.z + mark.lane,
      ease(mark.starts, mark.starts + 1.26, beat),
    )
    who.root.rotation.y = THREE.MathUtils.lerp(
      i ? 0.49 : -1.34,
      Math.PI / 2,
      ease(mark.starts - 0.36, mark.starts + 0.58, beat),
    )
    const speed = arc(beat, [mark.starts, mark.starts + 0.49, mark.ends - 0.38, mark.ends + 0.11])
    walk(who, mark.tempo * mark.from.distanceTo(mark.to) * advance + 0.1 * i, speed)
    who.rig.figure.rotation.x += [0.093, 0.065, 0.044][i]! * speed
    groundStride(who)
  }
  const rear = arc(t, [3.19, 4.27, 5.76, 6.53])
  const checksDoor = arc(t, [4.34, 4.88, 5.27, 5.83])
  stage.kacho.head.rotation.y -= 0.88 * rear
  stage.kacho.rig.figure.rotation.y -= 0.12 * rear
  stage.fugetsu.head.rotation.y -= 0.28 * checksDoor
  stage.fugetsu.head.rotation.x += 0.18 * checksDoor
  stage.cast.keeney.head.rotation.y -= 0.27 * arc(t, [0.58, 1.11, 1.77, 2.52])
  face(stage.fugetsu, { t, details: { brow: 0.25 + 0.22 * checksDoor, mouthPress: 0.13 } })
}

export const throughTheDoor = {
  duration: 278 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = setup()
    return (t: number) => {
      const { cast, scene, guard, fugetsu } = stage
      poseIntro(30 + t, cast.intro, () => undefined)
      playFlute(t + 2.89, cast.intro)
      stage.open(1)
      for (const [i, who] of [cast.keeney, stage.kacho, fugetsu, guard].entries())
        who.update(t + i * 0.87)
      stage.guests.forEach((guest, i) => {
        guest.update(t * 0.45 + 23 + i * 0.27)
        listen(6 + t * 0.36, guest, i)
      })
      guard.root.visible = true
      guard.root.position.set(6.41, 0, -16.76)
      guard.root.rotation.y = 0.27
      guard.head.rotation.y -= 0.48 * arc(t, [6.51, 7.23, 8.94, 10.43])
      // The glass insert continues the crossing from the far side of the door.
      crossTheDoor(t * 0.27, stage)
      const listens = arc(t, [4.7, 5.51, 7.3, 8.53])
      const follows = arc(t, [6.43, 7.15, 9.91, 11.58])
      stage.kacho.head.rotation.y -= 0.58 * listens
      fugetsu.head.rotation.y += 0.41 * follows
      fugetsu.head.rotation.x += 0.15 * follows
      stage.shadows.forEach((place) => place())
      const drift = ease(0, 11.58, t)
      if (t < 5.13) {
        frame(camera, {
          at: v(5.24 + 0.5 * drift, 1.85, -15.08),
          look: v(8.92, 1.05, -15.81),
          fov: 59,
        })
      } else {
        frame(camera, {
          at: v(5.58 + 0.17 * drift, 1.63, -15.06 - 0.1 * drift),
          look: v(8.7, 1.13, -15.74),
          fov: 53,
        })
      }
      renderer.render(scene, camera)
    }
  },
}
