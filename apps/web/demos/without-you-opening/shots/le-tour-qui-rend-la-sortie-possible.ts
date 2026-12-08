import * as THREE from 'three'
import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'
import { dressBanquetChair } from '../../../src/lib/tour/banquetFurniture'
import { floorShade, groundStride, plantSeatedShoes } from '../physicalContact'
import { ease, face, rising, type Performer } from '../cast'
import { arc, progress } from '../passage'
import { eyes, frame, hallStage, mix, playHall, stepTo, v, type Hall } from './banquetActingStage'

export const duration = 12
const marks = [v(2.44, 0, 19.71), v(1.82, 0, 19.93)]
const backstage = v(-0.38, 0.855, 26.79)

function sisters(t: number, { twins }: Hall) {
  for (const [i, who] of [twins.kacho, twins.fugetsu].entries()) {
    const stand = 6.58 + 0.29 * i
    stepTo(who, t, {
      from: marks[i]!,
      to: v(0.43 - 0.29 * i, 0, 16.74 - 0.28 * i),
      start: stand + 0.45,
      end: 9.79 + 0.24 * i,
      facing: 0.1 - 0.11 * i,
    })
    const getsUp = ease(stand - 0.26, stand + 0.44, t)
    rising(who, t, [stand - 0.18, stand + 0.44])
    if (getsUp < 1) plantSeatedShoes(who, 1 - getsUp)
    else groundStride(who)
    const checks = arc(t, [5.01 + i * 0.11, 5.51 + i * 0.17, 6.47, 7.16])
    who.head.rotation.y -= 0.72 * checks - 0.22 * ease(7.38, 8.1, t)
    face(who, {
      t: t + 5.5 - 0.64 * i,
      look: -0.51 * checks,
      details: {
        eye: 0.9 - 0.12 * checks,
        brow: 0.2 + 0.22 * checks,
        mouthPress: 0.12 + 0.11 * checks,
      },
    })
  }
}

function turnGuests(t: number, guests: Performer[]) {
  for (const [i, guest] of guests.entries()) {
    const z = guest.root.position.z
    const delay = (i % 8) * 0.21 + (20 - z) * 0.029
    const looks = ease(3.92 + delay, 4.52 + delay, t)
    guest.head.rotation.y += (i % 2 ? 0.38 : -0.43) * (1 - looks)
  }
}

function orbit(t: number, camera: PerspectiveCamera, stage: Hall) {
  const loop = progress(t, [0, 11.67, 0.73])
  const theta = 2.65 + 2 * Math.PI * loop
  const audience = arc(t, [1.81, 4.27, 8.74, 10.96])
  const fugitive = arc(t, [5.18, 6.57, 8.72, 10.57])
  const glance = eyes(stage.intro.melody).lerp(v(2.32, 1.12, 19.7), 0.36 * (1 - audience))
  const aim = glance.lerp(v(0.94, 1.46, 19.96 - 1.1 * ease(7.55, 8.74, t)), audience)
  aim.lerp(
    v(2.1 - 0.91 * ease(7.0, 8.5, t), 1.12, 19.55 - 1.45 * ease(7.05, 8.97, t)),
    0.61 * fugitive,
  )
  const longitude = Math.cos(theta)
  const forward = 24.4 + 3.21 * longitude - 4.4 * Math.max(0, -longitude) ** 1.05
  const body = v(-0.33 + 5.89 * Math.sin(theta), mix(2.36, 3.78, audience), forward)
  frame(camera, {
    at: body,
    aim: aim.add(v(0.01, -0.48 + 0.26 * audience, 0)),
    fov: 52 + 6 * audience,
  })
}

export function build(renderer: WebGLRenderer, source: PerspectiveCamera) {
  const stage = hallStage()
  const camera = source.clone()
  stage.keeney.root.visible = false
  stage.intro.banquet.piano.root.position.y = backstage.y
  stage.aisle.position.set(2.63, 3.3, 18.44)
  stage.aisle.color.setHex(0xa7bbc7)
  stage.spot.position.set(-1.64, 5.3, 23.75)
  stage.spot.target.position.set(2.2, 0.95, 19.66)
  stage.spot.intensity = 13.6
  const chairs = new BanquetDetailBuilder(THREE)
  const actors = [stage.twins.kacho, stage.twins.fugetsu]
  const shadows = actors.map((who) => floorShade(stage.scene, who))
  marks.forEach(({ x, z }, i) => {
    dressBanquetChair({
      into: chairs,
      centre: [x, z - 0.085],
      angle: -Math.PI / 2 - (0.1 - 0.11 * i),
      floor: 0,
      frontLegs: true,
    })
  })
  for (const guest of stage.guests) {
    if (
      marks.some(
        ({ x, z }) => Math.hypot(x - guest.root.position.x, z - guest.root.position.z) < 0.48,
      )
    ) {
      guest.root.visible = false
    }
  }
  stage.scene.add(chairs.finish('concert-princesses-seats'))
  return (t: number) => {
    playHall(t, stage)
    stage.intro.melody.root.position.copy(backstage)
    stage.intro.melody.root.rotation.y = Math.PI
    turnGuests(t, stage.guests)
    sisters(t, stage)
    shadows.forEach((place) => place())
    orbit(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
