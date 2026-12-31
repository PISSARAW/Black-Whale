import { smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import * as T from 'three'
import { surfaces } from '../fighting-tserriednich-hisoka/stage'
import { buildActor } from '../kakin-princes/cast'
import type { Actor, Point } from '../../src/lib/scenery/princes/shots'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { humanAnimationRig, type HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { createFightState } from '@black-whale/clash/fightState'
import { shapeFightEyes } from '@black-whale/clash/fightFigureEyes'

export const vec = (point: Point) => new T.Vector3(...point)

export interface CameraMark {
  at: T.Vector3
  aim: T.Vector3
  up?: T.Vector3
}

export function cameraTrack(at: Point[], aim: Point[]) {
  const track = new T.CatmullRomCurve3(at.map(vec), false, 'centripetal')
  const sight = new T.CatmullRomCurve3(aim.map(vec), false, 'centripetal')
  return (progress: number): CameraMark => ({
    at: track.getPoint(progress),
    aim: sight.getPoint(progress),
  })
}

export interface Stage {
  scene: T.Scene
  camera: Point
  target: Point
  lens: number
  move?: Point
  up?: Point
  hand?: T.Object3D
  track?: (progress: number) => CameraMark
  overlay?: { scene: T.Scene; opacity: () => number }
  contour?: () => T.Vector3[]
  rimVisible?: (visible: boolean) => void
  update: (seconds: number, music?: { pressure: number; ringing: number }) => void
}

const paint = new Map<number, T.MeshBasicMaterial>()
export function flat(color: number) {
  const saved = paint.get(color)
  if (saved) return saved
  const material = new T.MeshBasicMaterial({ color })
  paint.set(color, material)
  return material
}

export function interior({
  space,
  origin = [0, 0, 0],
  color = 0xffc18b,
  darkness = 0.73,
}: { space?: string; origin?: Point; color?: number; darkness?: number } = {}) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x080c14)
  scene.fog = new T.FogExp2(0x080c14, 0.032)
  if (space) scene.add(surfaces(space, origin))
  const key = new T.DirectionalLight(color, 2.25)
  key.position.set(-4, 5, 6)
  const rim = new T.DirectionalLight(0x92b7ff, 1.15)
  rim.position.set(4, 3, -6)
  scene.add(key, rim, new T.HemisphereLight(0xb9c4d9, 0x33303c, darkness))
  return scene
}

export function actor(scene: T.Scene, options: Actor) {
  const model = buildActor(options, 'opening', 0)
  scene.add(model.root)
  model.update(0)
  return model
}

export function actors(scene: T.Scene, options: Actor[]) {
  const cast = options.map((figure) => actor(scene, figure))
  return (time: number) => cast.forEach((figure) => figure.update(time))
}

export function emperorEyes(root: T.Object3D) {
  const { player } = createFightState('kurapika', 'hisoka')
  const fighter = { ...player, kurapika: { ...player.kurapika!, emperorTime: true } }
  const irises: { mesh: T.Mesh; normal: T.Material | T.Material[] }[] = []
  root.traverse((part) => {
    if (part instanceof T.Mesh && part.name === 'eye-pupil') {
      irises.push({ mesh: part, normal: part.material })
    }
  })
  return (active: boolean) => {
    if (active) shapeFightEyes({ root, fighter, glow: flat })
    else irises.forEach(({ mesh, normal }) => (mesh.material = normal))
  }
}

export function child(
  scene: T.Scene,
  identity: 'kurapika' | 'chrollo-lucilfer' | 'pairo',
  pose: HumanPose = 'idle',
) {
  const seen: HumanLook = {
    kind: 'avatar',
    id: identity,
    spaceId: 'opening-flashback',
    tierId: 'opening',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0x778195,
    stage: 0,
    hidden: false,
    human: { identity, role: 'witness', pose, aura: 'none' },
  }
  const kurapika = identity === 'kurapika'
  const profile = {
    ...humanProfile(seen),
    ...(identity === 'pairo'
      ? {
          likeness: null,
          hairStyle: 'shaved' as const,
          hair: 0x392824,
          face: 'round' as const,
          skin: 0xdfb790,
          signatures: [],
        }
      : {}),
    frame: 'child' as const,
    height: 0.88,
    clothing: 'civilian' as const,
    jacket: kurapika ? 0x245684 : 0x766957,
    shirt: kurapika ? 0xdfd5c0 : 0xcfbfa3,
    accent: kurapika ? 0xd4a748 : 0x83745e,
    expression: 'neutral' as const,
  }
  const model = buildHumanFigure({ THREE: T, seen, profile, glow: flat })
  scene.add(model.root)
  const rig = humanAnimationRig(model.turns)!
  if (!kurapika) {
    rig.head.traverse((part) => {
      if (/cross|tattoo|headband/.test(part.name)) part.visible = false
    })
  }
  const mouth = rig.head.getObjectByName('face-mouth') as T.Mesh | undefined
  const face = createExpressionFace({ THREE: T, head: rig.head, mouth, skin: profile.skin })
  return {
    root: model.root,
    head: rig.head,
    rig,
    update(time: number) {
      const beat = T.MathUtils.smoothstep(time, 0.12, 0.61)
      const raised = kurapika ? 1 : 0
      model.animate(time, pose, {
        motion(figure) {
          if (pose === 'seated') return
          figure.head.rotation.z += (kurapika ? 1 : -1) * (0.03 + 0.085 * beat)
          figure.head.rotation.x -= beat * 0.12
          figure.arms[raised].rotation.set(-0.74 - 0.37 * beat, 0, kurapika ? 0.17 : -0.18)
          const elbow = figure.figure.getObjectByName(kurapika ? 'elbow-right' : 'elbow-left')!
          elbow.rotation.x = -0.91 - 0.32 * beat
        },
      })
      drawExpressionFace(
        face,
        {
          ...EXPRESSION_REST,
          eye: pose === 'seated' ? 0.7 : kurapika ? 0.82 - 0.19 * beat : 0.78,
          smile: pose === 'seated' ? 0.12 : kurapika ? 0.63 + 0.31 * beat : 0.17 + 0.34 * beat,
          jaw:
            pose === 'seated'
              ? 0.012
              : kurapika
                ? 0.17 + 0.36 * beat
                : 0.12 + 0.3 * Math.sin(time * 17) ** 2,
          cheekRaise: pose === 'seated' ? 0 : 0.35 * beat,
        },
        time,
      )
    },
  }
}

export function box(size: Point, at: Point, color: number) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(...size),
    new T.MeshStandardMaterial({ color, roughness: 0.71, metalness: 0.12 }),
  )
  mesh.position.set(...at)
  return mesh
}

export function pointLight(scene: T.Scene, options: { color: number; power: number; at: Point }) {
  const lamp = new T.PointLight(options.color, options.power, 30, 1.3)
  lamp.position.set(...options.at)
  scene.add(lamp)
}

export function stage(
  scene: T.Scene,
  view: Omit<Stage, 'scene' | 'update'>,
  update: Stage['update'] = () => {},
) {
  return { scene, ...view, update }
}

export function receiveLight(root: T.Object3D) {
  root.traverse((part) => {
    if (part.name === 'hand-left' || part.name === 'hand-right') smoothHumanHand(T, part)
  })
  const made = new Map<T.Material, T.Material>()
  const convert = (material: T.Material) => {
    if (
      !(material instanceof T.MeshBasicMaterial) ||
      material.side === T.BackSide ||
      !material.visible
    )
      return material
    const saved = made.get(material)
    if (saved) return saved
    const shaded = new T.MeshLambertMaterial({
      color: material.color,
      map: material.map,
      side: material.side,
      opacity: material.opacity,
      transparent: material.transparent,
      alphaTest: material.alphaTest,
      depthWrite: material.depthWrite,
      depthTest: material.depthTest,
      polygonOffset: material.polygonOffset,
      polygonOffsetFactor: material.polygonOffsetFactor,
      polygonOffsetUnits: material.polygonOffsetUnits,
    })
    made.set(material, shaded)
    return shaded
  }
  root.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    part.material = Array.isArray(part.material)
      ? part.material.map(convert)
      : convert(part.material)
  })
}
