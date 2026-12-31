import type { NenTechniqueState } from '@black-whale/nen-engine'
import type { HumanZone } from '@black-whale/scene-kit/tour/humanAura'
import type * as Three from 'three'
import { buildHumanFigure, type HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { buildRoyalBeastApparition } from '@black-whale/scene-kit/tour/apparitionRoyalBeastView'
import { styleNenCreature } from '@black-whale/scene-kit/tour/nenCreatureFigure'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'
import { ceilingOf, floorOf, spaceAt, type Ship } from './blueprint'
import { distanceToBoundary, pointInPolygon } from './geometry'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { LaplaceCue, LaplacePhase, LaplacePose, LaplaceTimeline } from './laplaceTimeline'

export interface LaplaceTrace {
  phase: LaplacePhase
  elapsed: number
  doubleAt: Vec2 | null
  doubleVisible: boolean
  beastY: number | null
  cue?: LaplaceCue
}

interface FigureOptions {
  THREE: typeof Three
  scene: Three.Scene
  ship: Ship
  glow: (colour: number, opacity: number) => Three.MeshBasicMaterial
}

interface FigureFrame {
  tierId: string
  camera?: Three.Camera
  reducedMotion: boolean
  recoil?: number
  timeline: LaplaceTimeline
}

export class LaplaceFigures {
  private double: HumanFigure | undefined
  private nen: NenTechniqueState | undefined
  private identity = ''
  private doubleAt: Vec2 | null = null
  private beast: Three.Group | undefined
  private generation = -1
  private anchor: LaplacePose | undefined
  private beastHeight = 0
  private beastScale = 1
  private beastAt: Vec2 = [0, 0]

  constructor(private readonly options: FigureOptions) {}

  start(origin: LaplacePose): void {
    this.anchor = origin
    const plan = this.options.ship.plans.get(origin.tierId)
    const room = plan && spaceAt(plan, origin.position)
    const ceiling =
      plan && room ? floorOf(room, plan.tier) + ceilingOf(room, plan.tier) : origin.ground + 5.2
    const clearance = ceiling - origin.ground
    this.beastScale = Math.min(1, clearance * 0.24)
    this.beastHeight = Math.min(origin.ground + 3.25, ceiling - 1.65 * this.beastScale - 0.15)
    const forward: Vec2 = [
      origin.position[0] - Math.sin(origin.yaw) * 2.2,
      origin.position[1] - Math.cos(origin.yaw) * 2.2,
    ]
    this.beastAt =
      room &&
      pointInPolygon(forward, room.footprint) &&
      distanceToBoundary(forward, room.footprint) > 0.65
        ? forward
        : origin.position
  }

  update(frame: FigureFrame): void {
    const { tierId, reducedMotion, timeline } = frame
    this.updateDouble(frame)
    if (timeline.phase === 'replay' && this.anchor?.tierId === tierId)
      this.drawBeast(reducedMotion ? 0 : timeline.elapsed)
    else if (this.beast) this.beast.visible = false
  }

  private updateDouble({ tierId, camera, timeline, recoil = 0 }: FigureFrame): void {
    const pose = timeline.pose
    this.doubleAt = null
    if (pose?.tierId === tierId) {
      this.doubleAt = pose.position
      this.drawDouble(pose, timeline, recoil)
      if (camera) this.double!.root.visible = !overlapsCamera(pose, camera.position)
    } else if (this.double) this.double.root.visible = false
  }

  private drawDouble(pose: LaplacePose, timeline: LaplaceTimeline, recoil: number): void {
    if (this.generation !== timeline.generation) {
      this.disposeDouble()
      this.identity = `laplace-visitor-${Math.random().toString(36).slice(2)}`
      this.generation = timeline.generation
    }
    const nen = timeline.replayNen
    if (!this.double || this.nen !== nen) {
      this.disposeDouble()
      this.double = this.buildLook(pose, nen)
      this.nen = nen
    }
    const double = this.double
    double.root.visible = true
    double.root.position.set(pose.position[0], pose.ground, pose.position[1])
    double.root.rotation.set(recoil * 0.28, Math.PI + pose.yaw, recoil * 0.22)
    const gesture = Math.max(0, 1 - (timeline.elapsed - timeline.gestureAt) / 0.5)
    double.animate(timeline.elapsed, pose.seated ? 'seated' : pose.moving ? 'walk' : 'idle', {
      strideClock: pose.stride * 0.65,
      motion: (rig) => {
        rig.head.rotation.x -= pose.pitch
        if (gesture > 0) rig.arms[1].rotation.x -= Math.sin(gesture * Math.PI) * 1.25
      },
    })
  }

  private buildLook(pose: LaplacePose, nen: NenTechniqueState | undefined): HumanFigure {
    const { THREE, scene, glow } = this.options
    const double = buildHumanFigure({
      THREE,
      glow,
      observerSight: 'gyo',
      seen: {
        id: this.identity,
        kind: 'avatar',
        size: 0.42,
        stage: 0,
        colour: 0xa2e9ff,
        hidden: false,
        tierId: pose.tierId,
        spaceId: '',
        at: pose.position,
        y: pose.ground,
        human: {
          role: 'witness',
          dress: 'civilian',
          identity: this.identity,
          pose: 'idle',
          nen: nen && { ...nen, ko: humanZone(nen.ko) },
        },
      },
    })
    double.root.name = 'laplace-double'
    scene.add(double.root)
    return double
  }

  private drawBeast(seconds: number): void {
    const anchor = this.anchor!
    if (!this.beast) {
      const { THREE, scene, glow } = this.options
      const root = new THREE.Group()
      const seen = {
        id: 'laplace-hovering-beast',
        kind: 'tserriednich-second' as const,
        size: 0.49,
        stage: 0,
        colour: 0xd4cec6,
        hidden: false,
        tierId: anchor.tierId,
        spaceId: '',
        at: anchor.position,
        y: this.beastHeight,
      }
      buildRoyalBeastApparition(seen, { THREE, glow, root, skin: glow(seen.colour, 1) })
      styleNenCreature(THREE, root, { kind: seen.kind, size: seen.size, shadow: false })
      root.name = seen.id
      scene.add(root)
      this.beast = root
    }
    this.beast.visible = true
    this.beast.position.set(
      this.beastAt[0],
      this.beastHeight + Math.sin(seconds * 2.2) * 0.11,
      this.beastAt[1],
    )
    this.beast.scale.setScalar(this.beastScale)
    this.beast.rotation.y = anchor.yaw + Math.sin(seconds * 0.7) * 0.21
  }

  trace(timeline?: LaplaceTimeline): LaplaceTrace | undefined {
    if (!timeline) return undefined
    return {
      phase: timeline.phase,
      elapsed: timeline.elapsed,
      doubleAt: this.doubleAt,
      doubleVisible: this.double?.root.visible ?? false,
      beastY: this.beast?.visible ? this.beast.position.y : null,
      cue: timeline.cue,
    }
  }

  private disposeDouble(): void {
    if (!this.double) return
    this.disposeGroup(this.double.root)
    this.double = undefined
  }

  private disposeGroup(root: Three.Group): void {
    disposeExpressionEffects(root)
    root.removeFromParent()
    const seen = new Set<Three.BufferGeometry>()
    root.traverse((part) => {
      const geometry = (part as Three.Mesh).geometry
      if (geometry && !geometry.userData.sharedHuman && !seen.has(geometry)) {
        geometry.dispose()
        seen.add(geometry)
      }
    })
  }

  dispose(): void {
    this.disposeDouble()
    if (this.beast) this.disposeGroup(this.beast)
  }
}

function humanZone(zone: string | null): HumanZone | null {
  return zone === 'head' || zone === 'torso' || zone === 'hands' || zone === 'feet' ? zone : null
}

/** Both bodies start in the same place. Keep the rig out of the first-person lens. */
function overlapsCamera(pose: LaplacePose, camera: Three.Vector3): boolean {
  return (
    camera.y > pose.ground - 0.25 &&
    camera.y < pose.ground + 2.25 &&
    Math.hypot(camera.x - pose.position[0], camera.z - pose.position[1]) < 0.62
  )
}
