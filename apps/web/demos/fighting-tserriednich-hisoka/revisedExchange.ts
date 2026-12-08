import { DoubleSide, Material, Mesh } from 'three'
import {
  casinoHisokaOnFloor,
  casinoHisokaPerched,
  casinoPrince,
  casinoPrinceClear,
} from '$lib/tour/casinoEncounterBlocking'
import { ease, mix, peak, type Actor } from './actors'
import { mark, type Casino } from './casino'
import cue from './continuationCues.json'
import { point } from './stage'
import { bracePalm, groundPose, lockStride, stepPath } from './cinemaContact'

const perch = mark(casinoHisokaPerched)
const behind = mark(casinoHisokaOnFloor)
const start = mark(casinoPrince)
const clear = mark(casinoPrinceClear)
const startYaw = casinoPrince.heading!
const aimedYaw = -1.88
const escapeTrack = stepPath([start, point(-2.16, 1.6, 0.29), clear], () => start.y)

function actorAt(actor: Actor, t: number, aim: number) {
  actor.root.position.copy(start)
  actor.root.rotation.y = mix(startYaw, aimedYaw, aim)
  actor.play(t, 'idle', (rig) => {
    rig.figure.rotation.y -= 0.22 * aim
    rig.figure.rotation.x += 0.19 * aim
    rig.arms[1].rotation.set(-0.15 - 1.41 * aim, 0.1 * aim, -0.16)
    rig.arms[0].rotation.set(-1.25 * aim, 0.37 * aim, 0.13)
    rig.legs[0].rotation.x -= 0.35 * aim
    rig.legs[1].rotation.x += 0.25 * aim
    actor.joints.elbows[1].rotation.x = -0.2 - 0.16 * aim
  })
  groundPose(actor, start.y, { maxDrop: 0.07 })
}

function wounded(actor: Actor, t: number) {
  const kneels = ease(t, cue.strike + 0.24, 15.23)
  const notices = peak(t, [14.29, 14.69, 15.28])
  const falls = ease(t, 19.35, 20.08)
  actorAt(actor, Math.min(t, 20.08), 1)
  const rig = actor.rig
  // Chapter 420 shows the knees hit first, then the torso pitches backward.
  rig.figure.position.y += -0.69 * kneels + 0.82 * falls
  rig.figure.position.z += 0.3 * falls
  rig.figure.rotation.set(0.19 + 0.13 * kneels - 1.89 * falls, -0.22 * (1 - falls), 0)
  rig.knees[0].rotation.x = mix(rig.knees[0].rotation.x + 1.57 * kneels, 1.02, falls)
  rig.knees[1].rotation.x = mix(rig.knees[1].rotation.x + 1.65 * kneels, 0.93, falls)
  rig.legs[0].rotation.x = mix(rig.legs[0].rotation.x - 0.58 * kneels, -0.36, falls)
  rig.legs[1].rotation.x = mix(rig.legs[1].rotation.x - 0.99 * kneels, -0.29, falls)
  rig.arms[1].rotation.x += 1.34 * kneels - 0.27 * falls
  rig.arms[0].rotation.x -= 0.61 * kneels - 1.47 * falls
  rig.arms[0].rotation.z += 0.46 * falls
  rig.head.rotation.x += (0.32 * kneels + 0.26 * notices) * (1 - falls)
  rig.arms[0].rotation.x -= 0.38 * notices
  rig.arms[0].rotation.y -= 0.21 * notices
  actor.joints.elbows[0]!.rotation.x -= 0.92 * notices
  groundPose(actor, start.y, { body: true })
  actor.face(t, {
    eye: (0.82 + 0.21 * notices) * (1 - 0.9 * falls),
    brow: 0.34 * notices,
    mouthPress: 0.28,
  })
}

function evades(actor: Actor, t: number) {
  const shift = ease(t, cue.strike - 0.21, cue.strike + 0.8)
  const drop = peak(t, [cue.strike - 0.21, cue.strike + 0.24, cue.strike + 1.43])
  const getUp = ease(t, 19.33, 20.15)
  const turn = ease(t, 14.5, 15.78)
  actorAt(actor, t, ease(t, 13.75, cue.strike) * (1 - getUp))
  if (t < cue.strike - 0.21) return
  const distance = escapeTrack.length * shift
  actor.root.position.copy(escapeTrack.sample(distance))
  actor.root.rotation.y = mix(aimedYaw, -1.36, turn)
  const rig = actor.rig
  rig.figure.rotation.x -= 0.91 * drop + 0.06 * turn
  rig.figure.rotation.z += 0.24 * drop
  const kneeling = turn * (1 - getUp)
  rig.figure.position.y -= 0.52 * drop + 0.42 * kneeling
  rig.figure.position.y += Math.sin(t * 5.1) * 0.014 * getUp
  rig.head.rotation.x -= 0.49 * drop
  rig.arms[0].rotation.set(-0.58 * drop, 0.2 * drop, 0.18 + 1.38 * drop)
  rig.arms[1].rotation.x = -0.17 - 0.83 * drop - 0.14 * getUp
  rig.legs[0].rotation.x -= 0.57 * drop + 0.88 * kneeling
  rig.legs[1].rotation.x -= 0.44 * drop - 0.12 * kneeling
  rig.knees[0].rotation.x += 0.83 * drop + 1.11 * kneeling
  rig.knees[1].rotation.x += 0.74 * drop + 1.49 * kneeling
  actor.face(t, { eye: 1.04, brow: 0.48 * drop, mouthPress: 0.35 })
  const feet = peak(t, [13.86, 14.14, 14.66]) * 0.77
  lockStride(actor, distance, { track: escapeTrack, step: 0.48, weight: feet })
  groundPose(actor, start.y, { body: true, maxDrop: 0.12 })
  bracePalm(actor, t, start.y)
  groundPose(actor, start.y, { body: true, weight: 0, maxDrop: 0 })
}

function hisoka(actor: Actor, t: number, replay: boolean) {
  const hit = peak(t, [cue.strike - 0.125, cue.strike - 0.017, cue.strike + 0.16])
  const land = peak(t, [cue.strike, cue.strike + 0.12, 14.45])
  const push = ease(t, 13.32, 13.53)
  const air = Math.min(1, Math.max(0, (t - 13.53) / 0.64))
  actor.root.position.copy(perch).lerp(behind, 0.35 * push + 0.65 * air)
  actor.root.position.y = mix(perch.y + 0.06 * push, behind.y, air * air)
  actor.root.rotation.y = casinoHisokaOnFloor.heading!
  actor.root.visible = t < 13.47 || t >= 14.17 || (replay && t >= 14.025)
  actor.play(t, 'idle', (rig) => {
    rig.figure.rotation.x += 0.3 * land + 0.39 * hit
    rig.figure.position.y -= 0.11 * land
    rig.arms[1].rotation.set(-0.16 - 1.19 * hit, -0.5 * hit, -1.4 * hit)
    rig.arms[0].rotation.z += 0.47 * hit
    rig.knees[1].rotation.x += 0.82 * land
    rig.head.rotation.x += 0.2 * ease(t, 14.6, 16.4)
  })
  groundPose(actor, actor.root.position.y, { maxDrop: 0.09 })
}

export function projectionStyle(actor: Actor) {
  const held = new Set<Material>()
  const resolution = window.devicePixelRatio || 1
  actor.root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    const materials = (
      Array.isArray(object.material) ? object.material : [object.material]
    ) as Material[]
    const copies = materials.map((material) => {
      const copy = material.clone()
      copy.side = DoubleSide
      held.add(copy)
      return copy
    })
    object.material = Array.isArray(object.material) ? copies : copies[0]
  })
  const active = { value: 0 }
  for (const material of held) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.ink = active
      shader.fragmentShader =
        'uniform float ink;\n' +
        shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
        float shade = step(0.51, fract((gl_FragCoord.x + gl_FragCoord.y) / ${(3.3 * resolution).toFixed(2)}));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb * 0.38 + vec3(0.14, 0.13, 0.16), gl_FragColor.rgb * 0.94, shade), ink);
        #include <dithering_fragment>`,
        )
    }
    material.customProgramCacheKey = () => 'casinofilm-projection-ink'
  }
  return (ink: boolean) => {
    active.value = ink ? 1 : 0
  }
}

export function revisedExchange(s: Casino, t: number, replay: boolean) {
  s.player.root.visible = s.ball.visible = s.reflection.visible = false
  hisoka(s.hisoka, t, replay)
  s.prince.root.visible = true
  s.card.visible = false
  s.image.root.visible = replay && t > cue.strike - 0.16 && t < 20.25
  s.wounds[0].visible = !replay && t > cue.strike + 0.1
  s.wounds[1].visible = t > cue.strike + 0.1
  s.key.intensity = 0.44
  s.image.root.position.copy(start)
  s.image.root.rotation.y = aimedYaw
  const aim = ease(t, 13.8, cue.strike - 0.023)
  if (t < cue.strike + 0.03) actorAt(replay ? s.image : s.prince, t, aim)
  else wounded(replay ? s.image : s.prince, t)
  if (replay) evades(s.prince, t)
  if (t > 19.11 && t < 20.96) {
    const lower = peak(t, [19.11, 20.05, 20.96])
    s.hisoka.rig.figure.rotation.x += 0.31 * lower
    s.hisoka.rig.head.rotation.x += 0.23 * lower
  }
}

export function exchangePan(t: number, replay: boolean) {
  if (t < 12.65) return null
  if (t >= 14.5 && t < 18.44) return unmaskLens(t, replay)
  const drift = ease(t, 12.65, 18.56)
  const objective = replay && t > 18.44
  const turn = objective ? ease(t, 18.44, 20.6) : 0
  return {
    at: point(-1.21 - 0.53 * drift - 0.25 * turn, 6.55 - 0.84 * drift, 1.98 + 0.12 * drift),
    to: point(-2.89 + 0.25 * turn, 1.78, 0.49),
    fov: 55,
  }
}

function unmaskLens(t: number, replay: boolean) {
  const lean = ease(t, 14.5, 17.38)
  return {
    at: point(-0.67 - 0.57 * lean, 3.07 + 0.16 * lean, 2.38 + 0.26 * lean),
    to: point(-3.01 + (replay ? 0.26 : 0), 2.67 - 0.19 * lean, 0.45),
    fov: replay ? 56 : 48,
  }
}
