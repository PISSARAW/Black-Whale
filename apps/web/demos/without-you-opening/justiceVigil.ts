import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { contactShadow } from '@black-whale/scene-kit/tour/contactShadow'
import { ease, face, performer } from './cast'
import { wingStage } from './justiceEnding'
import { lit, point as v } from './justiceFinaleSets'
import { arc, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'
import { eyes, frame, halfTurn, looks, reach } from './justiceFinale'

export function vigilStage() {
  const stage = wingStage()
  stage.portal.door.visible = false
  stage.remote.visible = false
  stage.steiner.root.visible = false
  const melody = performer({ id: 'melody', position: [2.3, 0, -0.33], heading: -1.33 })
  stage.scene.add(melody.root)
  lit(stage.scene, 0xe5cdd3, { at: [0.95, 2.35, 0.98], power: 6 })
  const handShadow = contactShadow(THREE, { radius: 0.23, squash: 0.55, strength: 0.3 })
  stage.scene.add(handShadow)
  lit(stage.scene, 0xc4d2f6, { at: [0.5, 1.49, -0.47], power: 2.7 })
  return { ...stage, melody, handShadow }
}

function bedsideHands(t: number, stage: ReturnType<typeof vigilStage>) {
  const { fugetsu, kacho, handShadow } = stage
  const joins = ease(260.65, 264.3, t)
  const settles = ease(264.42, 265.4, t)
  const resting = v(0.66, 0.588, 0.125)
  const beside = resting
    .clone()
    .add(v(0.106 - 0.045 * settles, 0.023 - 0.011 * settles, -0.034 + 0.042 * settles))
  touch(fugetsu, 0, {
    point: resting,
    amount: 0.99,
    fingers: v(0.06, 0.03, -0.99),
    palm: v(0.018, -0.98, -0.14),
    pole: v(0.78, 0.62, 0.37),
    pose: 'relaxed',
  })
  kacho.rig.figure.position.y -= 0.24 * joins
  kacho.rig.figure.rotation.x += 0.24 * joins
  kacho.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= 0.45 * joins
    kacho.rig.knees[i].rotation.x += 0.69 * joins
  })
  touch(kacho, 0, {
    point: beside,
    amount: 0.98 * joins,
    fingers: v(-0.66 - 0.23 * settles, -0.065, -0.75 + 0.38 * settles),
    palm: v(0.025, -0.98, 0.1),
    pole: kacho.root.localToWorld(v(-0.32, 0.82, -0.06)),
    pose: 'relaxed',
  })
  handShadow.visible = joins > 0.02
  handShadow.position.set(resting.x, 0.516, resting.z + 0.015)
  return resting.clone().lerp(beside, 0.55)
}

export function vigil(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof vigilStage>; mouthAt: MouthAt },
) {
  const { fugetsu, kacho, kaiser, melody } = stage
  for (const [i, actor] of [fugetsu, kacho, kaiser, melody].entries()) reset(actor, t + 0.34 * i)
  const waits = ease(232.0, 235.14, t)
  const checksBreathing = arc(t, [235.3, 236.29, 238.36, 240.07])
  const looksAtBed = arc(t, [247.17, 248.34, 249.17, 252.22])
  const doubts = arc(t, [238.43, 240.61, 245.8, 249.35])
  const stays = ease(247.63, 252.64, t)
  const listens = arc(t, [232.5, 233.59, 235.35, 237.5])
  fugetsu.root.position.set(0.42, 0.521, -0.64)
  fugetsu.root.rotation.y = halfTurn
  fugetsu.rig.figure.rotation.set(-halfTurn / 2 + 0.018, 0.028, -0.025)
  fugetsu.rig.torso.position.z += 0.0062 * Math.sin(t * 1.94)
  face(fugetsu, { t, details: { eye: 0.026, brow: 0.18, mouthPress: 0.1 } })
  kacho.root.position.set(1.3, 0, 0.29)
  kacho.root.rotation.y = -1.31
  kacho.head.rotation.x += 0.25 + 0.08 * doubts - 0.12 * stays + 0.13 * checksBreathing
  kacho.head.rotation.y += 0.39 * doubts - 0.39 * stays + 0.28 * listens
  kacho.rig.figure.rotation.x += 0.1 + 0.1 * stays
  reach(kacho, 0, { target: v(0.92, 0.5, 0.27), amount: 0.78 * stays })
  looks(kacho, 'kacho', { mouthAt, t, brow: 0.44 + 0.13 * doubts, look: 0.21 * doubts })
  kaiser.root.position.set(2.42, 0, 1.23)
  kaiser.root.rotation.y = -1.85 - 0.25 * waits
  looks(kaiser, 'kaiser', { mouthAt, t: t + 0.6, brow: 0.44 })
  melody.head.rotation.y += 0.25 * doubts - 0.28 * looksAtBed
  melody.head.rotation.x += 0.095 * waits + 0.14 * looksAtBed
  looks(melody, 'melody', { mouthAt, t: t + 0.91, brow: 0.54 })
  kacho.root.visible = true
  melody.root.visible = t >= 232 && t < 260.5
  kaiser.root.visible = t >= 232 && t < 260.5
  stage.handShadow.visible = false
  const hands = t >= 260.5 ? bedsideHands(t, stage) : null

  if (t < 232) {
    const closer = ease(212, 220.95, t)
    frame(c, v(-0.02 + 0.04 * closer, 1.47 - 0.08 * closer, 1.14 - 0.07 * closer), {
      target: eyes(fugetsu, 0.068).lerp(v(0.52, 0.505, -0.15), 0.14),
      fov: 47 - 2 * closer,
    })
  } else if (t < 234.3) frame(c, v(1.54, 1.5, 0.73), { target: eyes(kaiser, 0.072), fov: 42 })
  else if (t < 237.25)
    frame(c, v(0.67, 1.44, 1.15), {
      target: eyes(kacho, 0.095).lerp(eyes(fugetsu, 0.14), 0.1),
      fov: 43,
    })
  else if (t < 239) frame(c, v(0.03, 1.33, 1.02), { target: eyes(fugetsu, 0.055), fov: 46 })
  else if (t < 247) frame(c, v(0.39, 1.59, 1.12), { target: eyes(kacho, 0.04), fov: 39 })
  else if (t < 254) frame(c, v(1.1, 1.48, -0.88), { target: eyes(melody), fov: 38 })
  else if (t < 260.5) frame(c, v(1.84, 1.48, 0.02), { target: eyes(kaiser, 0.07), fov: 42 })
  else if (t < 263.0 || !hands)
    lockedShot(c, { from: [-1.5, 1.52, 0.47], at: [0.8, 1.04, -0.17], fov: 46 })
  else
    frame(c, hands.clone().add(v(0.12, 0.8, -0.9)), {
      target: hands.clone().add(v(-0.036, 0.04, 0.052)),
      fov: 29,
    })
}
