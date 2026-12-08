import * as THREE from 'three'
import { ease, face, performer, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kachoStage, playKacho, playFugetsu } from '../kachoArrival'
import { arc, walk, type MouthAt } from '../passage'
import { touch } from '../wormMotion'

type SpeechAt = (time: number) => MouthAt
type Cast = ReturnType<typeof kachoStage> & { melody: Performer; keeney: Performer }

function sister(t: number, cast: Cast, mouthAt: MouthAt) {
  const { kacho, fugetsu, cover, book } = cast
  const panic = arc(t, [5.3, 7.55, 11.52, 11.94])
  const assurances = arc(t, [12.89, 14.19, 15.45, 16.43])
  const push = arc(t, [16.22, 17.02, 18.72, 19.36])
  const disbelief = arc(t, [23.3, 25.46, 27.21, 28.34])
  const challenge = arc(t, [27.88, 28.38, 30.45, 31.78])
  playKacho(23 + t, kacho, book)
  kacho.rig.arms.forEach((shoulder) => { shoulder.position.x *= .89 })
  kacho.rig.torso.position.y += .015 * panic + .029 * challenge
  kacho.head.rotation.x -= .19 * (push + challenge) + .08 * assurances
  kacho.head.rotation.y += .22 * panic - .16 * assurances + .12 * disbelief
  face(kacho, { t: t + .42, mouth: mouthAt('kacho'), look: .32 * assurances + .59 * challenge,
    details: { brow: .24 + .25 * push + .31 * challenge, eye: .91 + .16 * panic,
      mouthPress: .32 * disbelief + .18 * (1 - panic), tears: .14, gazeY: -.012 * disbelief } })
  playFugetsu(23 + t, fugetsu)
  fugetsu.root.visible = false
  const grip = .42 + .47 * panic + .22 * push + .29 * challenge
  cover.smooth(23 + t, grip)
  touch(kacho, 1, {
    point: v(-9.25, .655 + .086 * grip, 7.037), amount: .96,
    fingers: v(.83, -.35, -.22), palm: v(.31, -.92, -.16), pole: v(-9.61, .96, 6.83), pose: 'book',
  })
}

function guards(t: number, { melody, keeney }: Cast, mouthAt: MouthAt) {
  const arrive = ease(5.2, 8.11, t)
  const steadies = arc(t, [7.79, 8.69, 10.19, 10.99])
  const offer = arc(t, [12.92, 13.94, 15.89, 16.78])
  const resolve = arc(t, [22.62, 23.62, 26.43, 28.18])
  melody.update(t + 5.3)
  keeney.update(t + 9.6)
  melody.root.position.set(-7.38 + .61 * (1 - arrive), 0, 7.16 + .19 * (1 - arrive))
  keeney.root.position.set(-6.78 + .65 * (1 - arrive), 0, 7.94)
  melody.root.rotation.y = -1.75 - .2 * arrive + .07 * resolve
  keeney.root.rotation.y = -1.71 - .19 * arrive
  const traveling = arc(t, [5.2, 5.91, 7.48, 8.16])
  walk(melody, .64 * arrive, traveling)
  walk(keeney, .65 * arrive + .13, .81 * traveling)
  melody.head.rotation.x -= .12 * steadies + .14 * resolve
  melody.rig.figure.rotation.x += .049 * offer
  melody.head.rotation.y += .1 * steadies - .14 * offer
  face(melody, { t: t + 1.73, mouth: mouthAt('melody'), look: -.39 - .22 * resolve,
    details: { frown: .17, brow: .16 + .26 * steadies + .14 * resolve, mouthPress: .15 - .11 * offer } })
  keeney.head.rotation.y += .27 * arc(t, [5.4, 5.74, 6.19, 7.3])
  face(keeney, { t: t + .34, look: .28, mouth: mouthAt('keeney'), details: { brow: .25 } })
}

function bedFrame(t: number, camera: THREE.PerspectiveCamera, cast: Cast) {
  const { melody, kacho, cover } = cast
  const m = melody.head.getWorldPosition(v()).add(v(0, -.11, 0))
  const k = kacho.head.getWorldPosition(v()).add(v(0, -.125, 0))
  const folds = cover.mesh.position.clone().add(v(-.29, .10, -.39))
  if (t < 6.78) {
    frame(camera, { at: v(-8.52, 1.32, 7.16), look: m, fov: 42 })
  } else if (t < 8) {
    const waits = ease(6.76, 7.99, t)
    frame(camera, { at: v(-8.24 - .49 * waits, 1.1 - .09 * waits, 6.97 + .18 * waits),
      look: k.clone().lerp(folds, .83 + .08 * waits), fov: 32 - 3 * waits })
  } else if (t < 11.38 || (t >= 13.14 && t < 16.32)) {
    const drift = ease(8, 16.3, t)
    frame(camera, { at: v(-8.55 - .11 * drift, 1.36, 7.08 + .08 * drift), look: m, fov: 42 })
  } else if (t < 20) {
    const close = ease(11.39, 12.83, t)
    frame(camera, { at: v(-8.35 - .09 * close, 1.27 + .04 * close, 6.97), look: k.add(v(0, .06, 0)), fov: 41 })
  } else if (t < 28) {
    const firm = ease(22.4, 26.22, t)
    frame(camera, { at: v(-8.64 - .17 * firm, 1.36, 7.06 + .09 * firm), look: m, fov: 40 - 4 * firm })
  } else {
    const notices = ease(28.15, 31.80, t)
    frame(camera, { at: v(-8.36 - .16 * notices, 1.32, 6.94 + .09 * notices), look: k, fov: 39 - 5 * notices })
  }
}

export const heartDuration = 27

export function heart(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = kachoStage(renderer, true)
  const melody = performer({ id: 'melody', position: [-7.38, 0, 7.16] })
  const keeney = performer({ id: 'keeney', position: [-6.78, 0, 7.94] })
  const warmEdge = new THREE.PointLight(0xffdaa4, 4.7, 5, 1.6)
  warmEdge.position.set(-8.17, 1.98, 6.54)
  stage.scene.add(melody.root, keeney.root, warmEdge)
  stage.book.visible = false
  const cast = { ...stage, melody, keeney }
  return (t: number, speech: SpeechAt) => {
    const local = 5 + t
    const mouthAt = speech(local)
    sister(local, cast, mouthAt)
    guards(local, cast, mouthAt)
    warmEdge.intensity = 4.7 + 1.15 * ease(11.35, 12.2, local)
    bedFrame(local, camera, cast)
    renderer.render(cast.scene, camera)
  }
}
