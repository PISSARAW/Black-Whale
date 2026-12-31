import * as T from 'three'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { HumanAnimationLayer, HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import { disposeMountedVisitHatsu } from '@black-whale/clash/visitHatsuModel'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import type { CastModelOptions } from '@black-whale/island-kit/cast/tourModel'
import { hatsuShots, type EffectKind, type Gesture, type HatsuShot } from './sequences'
import { windowBetween, type CueFrame, type EffectBuilder } from './effectParts'
import { blade, field, impact, projectile, strands } from './energyEffects'
import { countdown, littleFlower, releaseArm, releaseBombs } from './bomberEffects'
import { silentWorker } from './silentWorker'
import { abenganeExorcism } from './abenganeExorcism'
import { documents, flyingPieces } from './propEffects'
import { crazySlot } from './crazySlotsPreview'
import { boxingMotion, galleryFake, projectedPunches } from './handHatsuPreviews'
import { scissors, tasteMotion } from './binoltPreview'
import { battlePlanet, battleSpear, listeningDoll } from './brigadePreviews'
import { cookie, emittedFist, vacuum } from './summonEffects'
import {
  memoryBomb,
  neonGhostwriter,
  readMemories,
  readingMotion,
  writingMotion,
} from './yorknewMemories'
import { bigBangImpact, groundPunchMotion, silvaSpheres, squalaDogs } from './yorknewCombat'
import { guanyin, neteroPrayer } from './neteroPreview'
import { dragonDive, dragonLance } from './zenoDragons'
import { blackVoice, blackVoiceMotion } from './blackVoicePreview'
import { pirateBoxing, razorAuraBall, razorDevils } from './soufrabiPreviews'
import {
  electricDischarge,
  goreinuSwap,
  goreinuSwapDistance,
  goreinuSwapMoment,
} from './greedDuelEffects'
import type { ClashPlayback } from './clashPlayback'

const effects: Record<EffectKind, EffectBuilder> = {
  impact,
  shot: projectile('aura'),
  blade,
  lightning: electricDischarge('palm'),
  lightningBolt: electricDischarge('bolt'),
  cookie,
  whiteGorilla: goreinuSwap('whiteGorilla'),
  blackGorilla: goreinuSwap('blackGorilla'),
  gum: strands('gum'),
  texture: documents('texture'),
  timer: countdown,
  grip: littleFlower,
  release: releaseBombs,
  radar: silentWorker,
  exorcism: abenganeExorcism,
  scissors,
  music: field('music'),
  battleSpear,
  battlePlanet,
  sun: field('sun'),
  barrage: strands('barrage'),
  search: listeningDoll,
  paper: flyingPieces('paper'),
  slots2: crazySlot(2),
  slots3: crazySlot(3),
  slots4: crazySlot(4),
  projectedPunches,
  copy: galleryFake,
  thread: strands('thread'),
  reattach: strands('thread'),
  phone: blackVoice,
  vacuum,
  bloodVacuum: vacuum,
  devils: razorDevils,
  ball: razorAuraBall,
  portal: emittedFist,
  boxerPortal: pirateBoxing,
  book: documents('book'),
  needles: flyingPieces('needles'),
  needleDisguise: flyingPieces('needles'),
  guanyin: guanyin('first'),
  guanyinRush: guanyin('rush'),
  chain: strands('chain'),
  chainJail: strands('chain'),
  holyChain: strands('chain'),
  judgmentChain: strands('chain'),
  scarlet: field('scarlet'),
  prophecy: neonGhostwriter,
  memory: readMemories,
  memoryShot: memoryBomb,
  spheres: silvaSpheres,
  dogs: squalaDogs,
  groundImpact: bigBangImpact,
  dragon: dragonLance,
  dragonDive,
}

const sceneZoom: Partial<Record<EffectKind, number>> = {
  timer: 0.79,
  grip: 0.8,
  release: 0.61,
  exorcism: 0.81,
  guanyin: 0.64,
  guanyinRush: 0.64,
  phone: 0.79,
  devils: 0.64,
  boxerPortal: 0.78,
  dragon: 0.76,
  dragonDive: 0.58,
  memory: 0.77,
  memoryShot: 0.71,
  spheres: 0.72,
  dogs: 0.75,
  groundImpact: 0.76,
}

const basePoses: Record<Gesture, HumanPose> = {
  punch: 'guard',
  boxing: 'guard',
  throw: 'guard',
  reach: 'guard',
  taste: 'guard',
  writing: 'idle',
  groundPunch: 'guard',
  raise: 'brace',
  pray: 'brace',
  wind: 'guard',
  spin: 'idle',
  flute: 'flute',
  listen: 'search',
  brace: 'brace',
}

type Rig = Parameters<NonNullable<HumanAnimationLayer['motion']>>[0]

function prayer(rig: Rig, lift: number, extend: number) {
  const [left, right] = rig.arms
  left.rotation.z = lift * 0.72
  right.rotation.z = lift * -0.72
  left.rotation.x = right.rotation.x = -0.8 - lift * 0.73
  const elbows = rig.joints?.elbows
  if (elbows) elbows[0].rotation.x = elbows[1].rotation.x = -1.05 - extend * 0.43
}

function motionLayer(shot: HatsuShot, frame: CueFrame): HumanAnimationLayer {
  const { progress, lift, action } = frame
  const { gesture, effect } = shot
  if (effect === 'guanyin' || effect === 'guanyinRush') return neteroPrayer(frame)
  if (gesture === 'taste') return tasteMotion(frame)
  if (effect === 'phone') return blackVoiceMotion(frame)
  if (gesture === 'writing') return writingMotion(frame)
  if (effect === 'memory') return readingMotion(frame)
  if (gesture === 'groundPunch') return groundPunchMotion(frame)
  if (gesture === 'boxing') return boxingMotion(frame)
  const extend = Math.sin(Math.PI * action) * lift
  return {
    motion(rig) {
      const [left, right] = rig.arms
      const elbows = rig.joints?.elbows
      if (gesture === 'pray') {
        prayer(rig, lift, extend)
      } else if (gesture === 'spin') {
        rig.figure.rotation.y += Math.PI * 2 * action
        right.rotation.z -= lift * 0.8
        left.rotation.z += lift * 0.8
      } else if (gesture === 'wind') {
        right.rotation.x = -0.56 + Math.sin(progress * 29) * (1 - action)
        right.rotation.z = -0.64 - Math.sin(progress * 30 + 1.5) * (1 - action) * 0.68
        if (elbows) elbows[1].rotation.x = -1.2 + extend
      } else if (gesture !== 'flute' && gesture !== 'listen') {
        reachMotion(rig, { gesture, lift, extend })
      }
      if (effect === 'whiteGorilla' && progress >= goreinuSwapMoment)
        rig.figure.position.x += goreinuSwapDistance
    },
  }
}

function reachMotion(
  rig: Rig,
  { gesture, lift, extend }: { gesture: Gesture; lift: number; extend: number },
) {
  const [left, right] = rig.arms
  const elbows = rig.joints?.elbows
  const raised = gesture === 'raise' || gesture === 'throw'
  const power = gesture === 'punch' || gesture === 'throw'
  right.rotation.x -= lift * (raised ? 1.22 : 0.28) + extend * 0.54
  right.rotation.z += extend * 0.3
  if (raised) left.rotation.x -= lift * (gesture === 'throw' ? 0.33 : 0.84)
  if (elbows) elbows[1].rotation.x += extend * (power ? 1.1 : 0.6)
  if (power) {
    rig.torso.rotation.y -= extend * 0.32
    rig.figure.position.z += extend * 0.24
  }
}

function frameAnchors(figure: HumanFigure) {
  const root = figure.root
  const head = root.getObjectByName('face-eye-right') ?? root.getObjectByName('manga-neck')
  const torso = root.getObjectByName('torso')
  const frame: CueFrame = {
    progress: 0,
    lift: 0,
    action: 0,
    left: new T.Vector3(),
    right: new T.Vector3(),
    head: new T.Vector3(),
    center: new T.Vector3(),
  }
  return (progress: number) => {
    frame.progress = progress
    frame.lift = windowBetween(progress, 0.06, 0.28) * (1 - windowBetween(progress, 0.79, 0.98))
    frame.action = windowBetween(progress, 0.37, 0.81)
    return {
      frame,
      update() {
        root.updateMatrixWorld(true)
        const nodes = [figure.joints.hands[0], figure.joints.hands[1], head, torso]
        const anchors = [frame.left, frame.right, frame.head, frame.center]
        nodes.forEach((node, index) => {
          if (node) root.worldToLocal(node.getWorldPosition(anchors[index]))
        })
      },
    }
  }
}

export function createHatsuPlayback(
  figure: HumanFigure,
  options: CastModelOptions,
  clash?: ClashPlayback,
) {
  const shots = hatsuShots(options.character).map((shot) => ({
    ...shot,
    source: clash?.supports(shot) ? ('clash' as const) : ('greed-island' as const),
  }))
  if (options.mode !== 'clash' || !shots.length) return undefined
  const anchorFrame = frameAnchors(figure)
  const root = figure.root

  return {
    shots,
    play(index: number) {
      if (options.nenMode === 'zetsu') return undefined
      const shot = shots[index]
      if (!shot) return undefined
      const native = clash?.play(shot)
      if (native) return native
      const group = new T.Group()
      group.name = 'cast-hatsu:' + shot.effect
      const effect = effects[shot.effect]({
        group,
        colour: shot.colour,
        character: options.character.id,
        version: options.version,
      })
      root.add(group)
      const bomberMotion = ['release', 'timer', 'grip'].includes(shot.effect)
        ? releaseArm(options.character.id === 'genthru-boomer')
        : undefined
      return {
        zoom: sceneZoom[shot.effect],
        update(seconds: number) {
          const progress = Math.min(seconds / (shot.seconds ?? 3.15), 1)
          const { frame, update } = anchorFrame(progress)
          figure.animate(
            seconds,
            basePoses[shot.gesture],
            bomberMotion ? { motion: bomberMotion } : motionLayer(shot, frame),
          )
          update()
          effect(frame)
          return progress < 1
        },
        dispose() {
          root.remove(group)
          disposeMountedVisitHatsu(group)
          disposeMeshes(group)
          figure.animate(0, 'guard')
        },
      }
    },
  }
}

export type HatsuPlayback = NonNullable<ReturnType<typeof createHatsuPlayback>>
