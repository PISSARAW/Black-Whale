import * as T from 'three'
import type { HumanFigure } from '$lib/tour/humanFigure'
import type { HumanAnimationLayer, HumanPose } from '$lib/tour/humanAnimation'
import { disposeMountedVisitHatsu } from '../../../../../web/src/lib/fighting/visitHatsuModel'
import { disposeMeshes } from '../../three/disposeMeshes'
import type { CastModelOptions } from '../tourModel'
import { hatsuShots, type EffectKind, type Gesture, type HatsuShot } from './sequences'
import { windowBetween, type CueFrame, type EffectBuilder } from './effectParts'
import {
  blade,
  field,
  impact,
  lightning,
  projectile,
  spheres,
  strands,
  timer,
} from './energyEffects'
import { documents, fakeCopy, flyingPieces, phone, scissors, slots } from './propEffects'
import { cookie, dragon, emittedFist, ghostwriter, guanyin, summon, vacuum } from './summonEffects'
import type { ClashPlayback } from './clashPlayback'

const effects: Record<EffectKind, EffectBuilder> = {
  impact,
  shot: projectile('aura'),
  blade,
  lightning,
  cookie,
  whiteGorilla: summon('whiteGorilla'),
  blackGorilla: summon('blackGorilla'),
  gum: strands('gum'),
  texture: documents('texture'),
  timer: timer(false),
  grip: field('grip'),
  release: timer(true),
  radar: field('radar'),
  exorcism: summon('exorcismBeast'),
  scissors,
  music: field('music'),
  sun: field('sun'),
  barrage: strands('barrage'),
  search: field('radar'),
  paper: flyingPieces('paper'),
  slots,
  copy: fakeCopy,
  thread: strands('thread'),
  phone,
  vacuum,
  devils: summon('razorDevils'),
  ball: projectile('ball'),
  portal: emittedFist,
  book: documents('book'),
  needles: flyingPieces('needles'),
  guanyin,
  chain: strands('chain'),
  scarlet: field('scarlet'),
  prophecy: ghostwriter,
  memory: documents('memory'),
  memoryShot: projectile('memory'),
  spheres,
  dogs: summon('silverDog'),
  dragon,
}

const basePoses: Record<Gesture, HumanPose> = {
  punch: 'guard',
  throw: 'guard',
  reach: 'guard',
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
      if (effect === 'whiteGorilla' && action > 0.27) rig.figure.position.x += 0.77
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
      return {
        zoom: undefined,
        update(seconds: number) {
          const progress = Math.min(seconds / (shot.seconds ?? 3.15), 1)
          const { frame, update } = anchorFrame(progress)
          figure.animate(seconds, basePoses[shot.gesture], motionLayer(shot, frame))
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
