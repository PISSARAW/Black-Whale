import type * as Three from 'three'
import { fireABurst, foldPaper, landAPunch } from '$lib/audio/hatsuSounds'
import { soundedFrom } from '@black-whale/scene-kit/audio/space'
import { buildEmittedFist } from '@black-whale/scene-kit/tour/emittedFistModel'
import { HatsuVolleyEffect } from './HatsuVolleyEffect'
import { buildHumanFigure, type HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'
import type { LaplacePose, LaplaceTimeline } from './laplaceTimeline'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { LaplaceAmbushStreaks } from './laplaceAmbushStreaks'

export const AMBUSH_ROOM = 'tier-1-banquet-hall'

const MOVES = [
  {
    id: 'leorio',
    identity: 'leorio-paradinight',
    at: [-7.1, -3.2],
    tell: 7.02,
    fire: 7.36,
    contact: 7.72,
    radius: 0.62,
    tint: 0x66ccff,
  },
  {
    id: 'kalluto',
    identity: 'kalluto-zoldyck',
    at: [-0.12, -3.85],
    tell: 7.68,
    fire: 8.0,
    contact: 8.48,
    radius: 0.68,
    tint: 0xe9e9ff,
  },
  {
    id: 'franklin',
    identity: 'franklin-bordeau',
    at: [-3.45, -8.7],
    tell: 8.44,
    fire: 8.85,
    contact: 9.4,
    radius: 0.74,
    tint: 0xffc15c,
  },
] as const

type Move = (typeof MOVES)[number]
type AttackId = Move['id']

export interface AmbushTrace {
  attack: AttackId
  stage: 'aim' | 'flight' | 'contact'
  liveHit?: boolean
  doubleHit?: boolean
  progress: number
  source?: Vec2
  destination?: Vec2
  floorTarget?: Vec2
}

interface Attack {
  move: Move
  figure: HumanFigure
  target: Vec2 | null
  announced: boolean
  result?: { liveHit: boolean; doubleHit: boolean }
}

interface AmbushOptions {
  THREE: typeof Three
  scene: Three.Scene
  glow: (colour: number, opacity: number) => Three.MeshBasicMaterial
  floor: number
}

/** The training strike reuses the recorded endpoint; the present body can leave it. */
export function ambushContact(attack: { target: Vec2; radius: number }, at: Vec2): boolean {
  return Math.hypot(at[0] - attack.target[0], at[1] - attack.target[1]) <= attack.radius
}

export class LaplaceAmbush {
  private readonly attacks: Attack[]
  private readonly projected: Three.Vector3
  private readonly fist: Three.Group
  private readonly fistMaterial: Three.MeshBasicMaterial
  private readonly papers: Three.Mesh[]
  private readonly paperMaterial: Three.MeshBasicMaterial
  private readonly volley: HatsuVolleyEffect
  private readonly streaks: LaplaceAmbushStreaks
  private readonly ring: Three.Mesh<Three.RingGeometry, Three.MeshBasicMaterial>
  private generation = -1
  private phase = ''
  private lastHit = -Infinity
  private lastDoubleHit = -Infinity
  trace: AmbushTrace[] = []
  private provoked = false

  constructor(private readonly options: AmbushOptions) {
    const { THREE, scene, glow, floor } = options
    this.projected = new THREE.Vector3()
    this.attacks = MOVES.map((move) => {
      const figure = buildHumanFigure({
        THREE,
        glow,
        seen: {
          id: `laplace-ambush-${move.id}`,
          kind: 'avatar',
          size: 0.42,
          stage: 0,
          colour: move.tint,
          hidden: false,
          tierId: 'tier-1',
          spaceId: AMBUSH_ROOM,
          at: move.at,
          y: floor,
          human: { role: 'fighter', identity: move.identity, pose: 'idle' },
        },
      })
      figure.root.position.set(move.at[0], floor, move.at[1])
      scene.add(figure.root)
      return { move, figure, target: null, announced: false }
    })
    this.fistMaterial = new THREE.MeshBasicMaterial({
      color: MOVES[0].tint,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    })
    this.fist = buildEmittedFist(THREE, this.fistMaterial)
    this.fist.scale.setScalar(1.1)
    this.fist.traverse((part) => {
      part.renderOrder = 12
    })
    this.paperMaterial = new THREE.MeshBasicMaterial({
      color: MOVES[1].tint,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
    })
    const leaf = new THREE.PlaneGeometry(0.43, 0.7)
    this.papers = Array.from({ length: 19 }, () => new THREE.Mesh(leaf, this.paperMaterial))
    this.volley = new HatsuVolleyEffect(THREE, scene)
    this.streaks = new LaplaceAmbushStreaks(THREE, scene)
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.81, 1, 48),
      new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    )
    this.ring.rotation.x = -Math.PI / 2
    scene.add(this.fist, this.ring, ...this.papers)
    this.hideEffects()
  }

  update(timeline: LaplaceTimeline, pose: LaplacePose): void {
    this.syncPhase(timeline)
    this.hideEffects()
    this.trace = []
    if (timeline.phase === 'vision' && timeline.cue?.action === 'REN') this.provoked = true
    const inRoom = pose.tierId === 'tier-1'
    for (const attack of this.attacks) {
      attack.figure.root.visible = inRoom
      if (!inRoom) continue
      this.stepAttack(attack, timeline, pose.position)
    }
  }

  screenTrace(camera: Three.Camera): AmbushTrace[] {
    const floor = this.options.floor
    return this.trace.map((trace) => {
      const attack = this.attacks.find(({ move }) => move.id === trace.attack)!
      return {
        ...trace,
        source: this.project(camera, attack.move.at, floor + 1.35),
        destination: this.project(camera, attack.target!, floor + 1.22),
        floorTarget: this.project(camera, attack.target!, floor),
      }
    })
  }

  private project(camera: Three.Camera, at: Vec2, y: number): Vec2 | undefined {
    const point = this.projected.set(at[0], y, at[1]).project(camera)
    if (point.z > 1 || point.z < -1) return undefined
    return [point.x, point.y]
  }

  recoil(timeline: LaplaceTimeline): number {
    return Math.max(0, 1 - (timeline.elapsed - this.lastHit) / 0.37)
  }

  doubleRecoil(timeline: LaplaceTimeline): number {
    return Math.max(0, 1 - (timeline.elapsed - this.lastDoubleHit) / 0.4)
  }

  private syncPhase(timeline: LaplaceTimeline): void {
    if (this.generation !== timeline.generation) {
      for (const attack of this.attacks) attack.target = null
      this.generation = timeline.generation
      this.provoked = false
    }
    if (this.phase !== timeline.phase) {
      for (const attack of this.attacks) {
        attack.announced = false
        attack.result = undefined
      }
      this.lastHit = -Infinity
      this.lastDoubleHit = -Infinity
      this.phase = timeline.phase
    }
  }

  private stepAttack(attack: Attack, timeline: LaplaceTimeline, at: Vec2): void {
    const { move } = attack
    const t = timeline.elapsed
    const active = this.attackIsActive(move, t)
    if (active && this.phase === 'vision') attack.target ??= [at[0], at[1]]
    this.animateActor(attack, { t, active, target: attack.target ?? at })
    if (!active || !attack.target) return
    if (t >= move.contact && !attack.result) this.resolve(attack, timeline, at)
    this.presentAttack(attack, t)
  }

  private presentAttack(attack: Attack, t: number): void {
    const { move } = attack
    const stage = t < move.fire ? 'aim' : t < move.contact ? 'flight' : 'contact'
    if (stage !== 'aim' && !attack.announced) this.sound(attack)
    const progress = (t - move.fire) / (move.contact - move.fire)
    this.trace.push({ attack: move.id, stage, progress, ...attack.result })
    this.drawAttack(attack, t)
  }

  private attackIsActive(move: Move, t: number): boolean {
    return this.provoked && this.phase !== 'idle' && t >= move.tell && t < move.contact + 0.42
  }

  private animateActor(
    { figure, move }: Attack,
    { t, active, target }: { t: number; active: boolean; target: Vec2 },
  ): void {
    figure.root.rotation.y = Math.atan2(target[0] - move.at[0], target[1] - move.at[1])
    figure.animate(t, active ? 'attack' : 'idle', {
      motion: (rig) => {
        if (!active) return
        rig.arms[1].rotation.x = -1.4
        if (move.id === 'franklin') rig.arms[0].rotation.x = -1.4
      },
    })
  }

  private resolve(attack: Attack, timeline: LaplaceTimeline, at: Vec2): void {
    const area = { target: attack.target!, radius: attack.move.radius }
    const projection = timeline.pose
    const liveHit = ambushContact(area, at)
    const doubleHit = Boolean(projection && ambushContact(area, projection.position))
    attack.result = { liveHit, doubleHit }
    if (liveHit) this.lastHit = timeline.elapsed
    if (doubleHit) this.lastDoubleHit = timeline.elapsed
  }

  private sound(attack: Attack): void {
    attack.announced = true
    const { move } = attack
    soundedFrom(
      { at: move.id === 'leorio' ? attack.target! : move.at, spaceId: AMBUSH_ROOM },
      () => {
        if (move.id === 'franklin') fireABurst(8)
        else if (move.id === 'kalluto') foldPaper()
        else landAPunch()
      },
    )
  }

  private drawAttack(attack: Attack, t: number): void {
    const { move } = attack
    const target = attack.target!
    const progress = (t - move.fire) / (move.contact - move.fire)
    const floor = this.options.floor
    if (move.id === 'leorio') {
      this.ring.visible = true
      this.ring.position.set(target[0], floor + 0.074, target[1])
      this.ring.scale.setScalar(0.67 + 0.35 * Math.max(0, Math.min(1, progress)))
      this.ring.material.color.setHex(move.tint)
      this.ring.material.opacity = 0.48 + 0.18 * Math.sin(t * 25)
      this.fist.visible = progress >= 0
      this.fist.position.set(target[0], floor - 0.25 + Math.min(1, progress) * 2.88, target[1])
      this.streaks.pulse({ from: move.at, target, floor, progress })
    } else if (move.id === 'kalluto' && progress >= 0) this.drawPapers(move.at, target, progress)
    else if (move.id === 'franklin' && progress >= 0) {
      this.streaks.burst({ from: move.at, target, floor, progress })
      this.volley.play(
        {
          kind: 'volley',
          tierId: 'tier-1',
          at: target,
          from: move.at,
          y: floor + 1.35,
          colour: move.tint,
        },
        Math.min(0.95, progress * 0.52),
      )
    }
  }

  private drawPapers(from: Vec2, target: Vec2, progress: number): void {
    for (const [index, sheet] of this.papers.entries()) {
      const along = Math.max(0, Math.min(1.11, progress * 1.15 - index * 0.019))
      sheet.visible = progress < 1.45
      sheet.position.set(
        from[0] + (target[0] - from[0]) * along + Math.sin(index * 2.2 + progress * 13) * 0.32,
        this.options.floor + 1.42 + Math.sin(index * 4.1 + progress * 8) * 0.76,
        from[1] + (target[1] - from[1]) * along + Math.cos(index * 3.2) * 0.3,
      )
      sheet.rotation.set(index * 0.8 + progress * 9, progress * 10, index * 1.1 + progress)
    }
  }

  private hideEffects(): void {
    this.fist.visible = false
    this.ring.visible = false
    this.volley.hide()
    this.streaks.hide()
    for (const sheet of this.papers) sheet.visible = false
  }

  dispose(): void {
    this.volley.dispose()
    this.streaks.dispose()
    for (const { figure } of this.attacks) {
      disposeExpressionEffects(figure.root)
      figure.root.removeFromParent()
      figure.root.traverse((part) => {
        const geometry = (part as Three.Mesh).geometry
        if (geometry && !geometry.userData.sharedHuman) geometry.dispose()
      })
    }
    this.fist.traverse((part) => (part as Three.Mesh).geometry?.dispose())
    this.fist.removeFromParent()
    this.fistMaterial.dispose()
    this.papers[0].geometry.dispose()
    this.paperMaterial.dispose()
    this.ring.geometry.dispose()
    this.ring.material.dispose()
    this.options.scene.remove(this.ring, ...this.papers)
  }
}
