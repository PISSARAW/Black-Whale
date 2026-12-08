import * as T from 'three'
import { eyeTarget } from '../../fighting-tserriednich-hisoka/actors'
import { openingLens } from '../../fighting-tserriednich-hisoka/cameras'
import {
  casinoExchange,
  casinoOpening,
  casinoStage,
  type Casino,
} from '../../fighting-tserriednich-hisoka/casino'
import { point } from '../../fighting-tserriednich-hisoka/stage'
import { addTserriednichPin } from '../scarletCollection'
import { receiveLight, stage } from '../stage'
import { ease, mix } from './sets'
import { casinoBlocking } from './casinoBlocking'
import type { MusicFrame } from './trioLines'

const closeEyes = 28 / 24
const preview = 36 / 24
const openEyes = 67 / 24
const replay = 76 / 24

function exchangeView(set: Casino, age: number, replayed: boolean) {
  const follow = ease(age, 0.54, 1.45)
  const turn = replayed ? ease(age, 1.12, 1.8) : 0
  const at = point(-0.74 - 0.96 * follow, 3.85 - 0.17 * follow, 3.04 - 0.49 * follow)
  const to = point(-3.52 + 0.2 * follow + 0.37 * turn, at.y, 0.39)
  const horizontal = to.clone().sub(at)
  const distance = horizontal.length()
  horizontal.normalize()

  // Frame the shared leap and its two outcomes on the same rail. Both soles and the
  // head must remain in the aperture even while they are on different levels.
  const markers = [set.hisoka, set.prince].flatMap((actor) => [
    eyeTarget(actor, 0.24),
    ...actor.joints.feet.map((foot) => foot.getWorldPosition(point()).add(point(0, -0.07, 0))),
  ])
  const elevations = markers.map((marker) => {
    marker.sub(at)
    return Math.atan2(marker.y, marker.dot(horizontal))
  })
  const low = Math.min(...elevations)
  const high = Math.max(...elevations)
  to.y += distance * Math.tan((low + high) / 2)
  const fov = Math.max(mix(53, 47, follow), T.MathUtils.radToDeg(high - low) + 7.5)
  return { at, to, fov }
}

export function casinoPremonition() {
  const set = casinoStage({ unmaskedPrince: true })
  for (const actor of [set.prince, set.hisoka]) receiveLight(actor.root)
  addTserriednichPin(set.prince.root)
  const forecast = new T.HemisphereLight(0x909cef, 0x392745, 0.68)
  set.scene.add(forecast)
  const wash = set.key.color.clone()
  const fill = set.scene.children.find(
    (part): part is T.HemisphereLight => part instanceof T.HemisphereLight && part !== forecast,
  )
  if (fill) fill.intensity = 0.43
  const portrait = new T.PointLight(0xffcd9c, 2.2, 9.5, 1.5)
  portrait.position.set(-2.3, 4.1, 1.27)
  const rim = new T.PointLight(0x987cc6, 6.3, 8, 1.6)
  rim.position.set(-4.05, 3.35, -0.72)
  const arcade = new T.PointLight(0x71dddb, 0, 5, 1.65)
  const cabinetGlow = new T.PointLight(0xc893ed, 0, 4.7, 1.6)
  set.scene.add(portrait, rim, arcade, cabinetGlow)
  for (const guard of set.patrol) guard.root.visible = false
  const block = casinoBlocking(set.hisoka, set.prince)
  cabinetGlow.position.set(-4.48, 3.16, 0.63)
  arcade.position.set(-2.87, 2.85, 1.34)
  let camera = openingLens(set, 4.65)

  const shot = stage(
    set.scene,
    {
      camera: [0, 0, 0],
      target: [0, 0, 1],
      lens: camera.fov,
      track: () => ({ at: camera.at, aim: camera.to }),
    },
    (time, music?: MusicFrame) => {
      let rhythm = 0
      const imagined = time >= preview && time < openEyes
      forecast.visible = imagined
      set.key.color.copy(wash)
      if (time < closeEyes) {
        const age = 4.65 + time * 1.45
        casinoOpening(set, age)
        block.perch()
        camera = openingLens(set, age)
        set.key.intensity = 0.62
      } else if (time < preview || (time >= openEyes && time < replay)) {
        const closing = time < preview
        const eyelid = closing
          ? 1 - ease(time, closeEyes, preview - 0.11)
          : ease(time, openEyes, replay - 0.08)
        casinoOpening(set, 6.7)
        block.perch()
        set.prince.face(0, { eye: 0.12 + 0.79 * eyelid, brow: 0.31, mouthPress: 0.43 })
        const eyes = eyeTarget(set.prince, -0.034)
        const attitude = set.prince.rig.head.getWorldQuaternion(new T.Quaternion())
        const offset = point(0.02, 0.016, 0.89).applyQuaternion(attitude)
        camera = { at: eyes.clone().add(offset), to: eyes, fov: 23 }
        set.key.intensity = 1.05
      } else {
        const elapsed = time - (imagined ? preview : replay)
        const age = elapsed * 1.18
        const diverged = !imagined && age >= 0.77
        casinoExchange(set, age, diverged)
        set.player.root.visible = false
        set.image.root.visible = false
        set.hisoka.root.visible = true
        set.prince.root.visible = true
        set.ball.visible = false
        block.play(age, diverged)
        camera = exchangeView(set, age, diverged)
        rhythm = ease(age, 0.68, 0.99) * (1 - ease(age, 1.12, 1.5))
        set.key.intensity += 0.76
        if (imagined) {
          set.key.color.set(0xb7b9ff)
          set.key.intensity *= 0.82
        }
      }
      const pressure = music?.pressure ?? 0
      const accents = music?.ringing ?? 0
      const roomVisible = time < closeEyes || imagined || time >= replay
      arcade.intensity = roomVisible ? 0.24 + 0.64 * pressure + 0.64 * rhythm : 0
      cabinetGlow.intensity = roomVisible ? 0.32 + 0.72 * accents : 0.08
      shot.lens = camera.fov
    },
  )
  return shot
}
