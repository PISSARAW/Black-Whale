import * as THREE from 'three'
import { aftermath } from '../aftermath'
import { ease, face, performer, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, passage, walk, type MouthAt, type PassageCast } from '../passage'
import { banquet, diners } from '../sets'
import { skinExposure } from '../twoHorizonsLight'
import { portal } from './opticsBanquet'

const start = 730 / 24
export const duration = 63 - start
const head = (person: Performer) => person.head.getWorldPosition(v())

function reset(t: number, { kacho, fugetsu }: PassageCast) {
  kacho.update(t)
  fugetsu.update(t + 0.34)
  kacho.root.visible = true
  kacho.root.position.set(6.65, 0, -15.4)
  fugetsu.root.position.set(5.36, 0, -15.36)
  kacho.root.rotation.y = 1.19
  fugetsu.root.rotation.y = 1.02
}

function trackPact(t: number, cast: PassageCast, mouth: MouthAt) {
  const { kacho, fugetsu } = cast
  const prompted = arc(t, [34.26, 34.66, 34.95, 35.58])
  const publicMask = arc(t, [34.76, 35.08, 37.22, 38.48])
  const answers = arc(t, [35.16, 35.71, 37.71, 38.82])
  const pivot = arc(t, [35.38, 35.96, 37.46, 38.5])
  kacho.root.rotation.y -= 0.55 * pivot
  fugetsu.root.rotation.y -= 0.56 * pivot
  kacho.head.rotation.y -= 0.28 * pivot + 0.22 * prompted
  fugetsu.head.rotation.y -= 0.47 * pivot + 0.1 * answers
  fugetsu.head.rotation.x += 0.11 * prompted - 0.14 * answers
  fugetsu.rig.torso.position.y += 0.019 * arc(t, [34.87, 35.28, 35.54, 36.1])
  face(kacho, {
    t: t + 1.75,
    smile: 0.14 + 0.48 * publicMask,
    mouth: mouth('kacho'),
    look: -0.57 * prompted + 0.34 * pivot,
    details: { brow: 0.14 + 0.1 * prompted },
  })
  face(fugetsu, {
    t: t + 2.42,
    smile: 0.06 + 0.46 * answers,
    look: -0.57 * pivot,
    details: {
      brow: 0.25 - 0.12 * answers,
      mouthPress: 0.33 * prompted,
      eyeAsymmetry: 0.12 * answers,
    },
  })
}

function pactLens(
  t: number,
  camera: THREE.PerspectiveCamera,
  { kacho, fugetsu, melody }: PassageCast,
) {
  const k = head(kacho)
  const f = head(fugetsu)
  const mark = k.clone().lerp(f, 0.46)
  if (t < 38.6) {
    const closeness = ease(start, 34.0, t)
    const relax = ease(35.98, 38.57, t)
    const at = v(12.7 - 0.14 * closeness + 0.1 * relax, 1.7 + 0.04 * relax, -15.16 + 0.14 * relax)
    frame(camera, {
      at,
      look: mark.add(v(0.04, -0.1 - 0.07 * relax, -0.02)),
      fov: 53 - 5 * closeness + 5 * relax,
    })
  } else {
    const follows = ease(39.25, 41.5, t)
    frame(camera, {
      at: [11.31 + 0.2 * follows, 1.72, -15.04],
      look: k.lerp(head(melody), 0.35 + 0.51 * follows).add(v(0, -0.15, 0)),
      fov: 53 - 5 * follows,
    })
  }
}

function reads(t: number, { melody, kacho }: PassageCast) {
  const first = arc(t, [42.69, 43.28, 44.85, 45.55])
  const detail = arc(t, [45.2, 45.75, 46.77, 47.8])
  const doubt = arc(t, [48.42, 49.22, 53.88, 55.37])
  const releases = ease(54.05, 55.54, t)
  const wantsSeen = arc(t, [44.92, 45.31, 46.45, 46.9])
  kacho.head.rotation.y -= 0.19 * wantsSeen
  melody.head.rotation.y += 0.19 * detail - 0.3 * doubt + 0.16 * releases
  melody.head.rotation.x -= 0.09 * first - 0.045 * detail + 0.1 * doubt
  melody.rig.figure.rotation.z += 0.026 * first - 0.035 * doubt
  face(melody, {
    t: t + 3.08,
    look: -0.63 + 0.48 * first + 0.68 * detail - 0.42 * doubt,
    details: {
      brow: 0.12 + 0.47 * doubt,
      mouthPress: 0.12 + 0.26 * doubt,
      eyeAsymmetry: 0.17 * detail,
    },
  })
}

function listenerLens(t: number, camera: THREE.PerspectiveCamera, cast: PassageCast) {
  const { kacho, fugetsu, melody, guards } = cast
  const m = head(melody)
  if (t < 47.42) {
    const emphasis = ease(43.89, 46.59, t)
    frame(camera, {
      at: [12.03 - 0.07 * emphasis, 1.65, -15.09],
      look: head(kacho)
        .lerp(m, 0.34 + 0.18 * emphasis)
        .add(v(0, -0.11, 0)),
      fov: 59,
    })
  } else if (t < 55.75) {
    const closer = ease(49.1, 53.32, t)
    const guard = head(guards[1]!)
    const listen = 1 - ease(48.21, 49.2, t)
    frame(camera, {
      at: [11.25 + 0.37 * closer, 1.46 + 0.09 * listen, -14.99 - 0.08 * closer],
      look: m.lerp(guard, 0.46 * listen).add(v(0.031, -0.055 - 0.09 * listen, 0)),
      fov: 58 - 16 * closer,
    })
  } else {
    const letsGo = ease(58.68, 62.91, t)
    const f = head(fugetsu)
    frame(camera, {
      at: [6.82 - 0.8 * letsGo, 1.75, -16.08],
      look: f.add(v(-0.1, -0.16, 0.01)),
      fov: 41 + 7 * letsGo,
    })
  }
}

function finalExit(t: number, who: Performer) {
  const decides = ease(58.2, 59.77, t)
  const away = ease(60.2, 62.96, t)
  who.root.rotation.y = THREE.MathUtils.lerp(who.root.rotation.y, -1.75, decides)
  who.root.position.x -= 0.88 * away
  walk(who, 0.88 * away, arc(t, [60.2, 60.69, 62.43, 63.02]))
  who.head.rotation.y -= 0.46 * arc(t, [56.7, 57.82, 58.67, 59.77])
  who.head.rotation.x += 0.12 * decides
  face(who, {
    t: t + 0.27,
    look: 0.64 * (1 - decides),
    details: { brow: 0.18 + 0.25 * decides, mouthPress: 0.32 * decides },
  })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1416)
  const kacho = performer({ id: 'prince-kacho', position: [6.65, 0, -15.4] })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [5.36, 0, -15.36] })
  const crowd = diners()
  scene.add(banquet(true), kacho.root, fugetsu.root, ...crowd.map(({ root }) => root))
  const swing = portal(scene)
  const native = passage(scene, { kacho, fugetsu }, camera.clone())
  const next = aftermath(scene, native.cast, camera.clone())
  const key = new THREE.PointLight(0xffdfbe, 8.5, 7.5, 1.58)
  key.position.set(11.92, 2.66, -15.48)
  scene.add(key)
  const lightMelody = skinExposure(native.cast.melody.root, false)
  return (time: number, speechAt: (time: number) => MouthAt) => {
    const t = time + start
    const speech = speechAt(t)
    swing(-0.97)
    reset(t, native.cast)
    native.play(Math.min(t - 20, 20 - 1 / 24), speech)
    native.cast.guards[0]!.root.position.z = -16.24
    crowd.forEach(({ update }, i) => update(t * 0.5 + i * 0.49))
    if (t < 42) {
      trackPact(t, native.cast, speech)
      pactLens(t, camera, native.cast)
    } else {
      next(t - 40, speech)
      if (t > 47.45) kacho.root.position.z -= 0.96 * ease(47.45, 50.18, t)
      reads(t, native.cast)
      if (t > 55.75) finalExit(t, fugetsu)
      listenerLens(t, camera, native.cast)
    }
    lightMelody(key.position, 0.95 + 0.04 * ease(47.5, 53.7, t))
    renderer.render(scene, camera)
  }
}
