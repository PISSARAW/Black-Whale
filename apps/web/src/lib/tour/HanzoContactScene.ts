import type * as Three from 'three'
import {
  buildHumanFigure,
  type HumanFigureBuild,
  type HumanLook,
} from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { mangaBiscuitTrueForm } from '@black-whale/scene-kit/tour/mangaBiscuitProfile'
import { shapeBiscuitTrueForm } from '@black-whale/clash/biscuitFigure'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'

export type HanzoContactPhase = 'waiting' | 'approach' | 'reach' | 'touch' | 'returned'

interface ContactFrame {
  body: Three.Group | undefined
  bodyRoom: string | null
  tierId: string
  visitorRoom: string | null
  delta: number
  clock: number
  onTouched: () => void
}

const APPROACH = 1.45
const REACH = 0.83
const CONTACT = 0.4

const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

/** The Room 1013 exercise waits until the double has crossed the wall and come back. */
export class HanzoContactScene {
  private figure: ReturnType<typeof buildHumanFigure> | null = null
  private leftRoom = false
  private elapsed = 0
  private contact = 0
  private actorTier: string | null = null
  phase: HanzoContactPhase = 'waiting'

  constructor(
    private readonly options: {
      THREE: typeof Three
      scene: Three.Scene
      glow: HumanFigureBuild['glow']
    },
  ) {}

  update(options: ContactFrame) {
    const { body, bodyRoom, tierId, visitorRoom, delta, clock, onTouched } = options
    if (!bodyRoom || !body) {
      this.hideProjection(tierId)
      return
    }

    if (this.phase === 'returned') this.reset()
    const torso = body.getObjectByName('torso')
    if (!torso) return
    const { chest, target } = this.shoulderTarget(torso)
    this.actorTier = tierId
    this.figure ??= this.build(bodyRoom, tierId)
    this.figure.root.visible = true
    this.advanceApproach({ bodyRoom, visitorRoom, delta })

    const moving = this.phase === 'approach'
    const step = ease(this.elapsed / APPROACH)
    const kneel = ease((this.elapsed - APPROACH) / REACH)
    const root = this.figure.root
    root.position.set(
      chest.x - 0.7 - 0.33 * (1 - step),
      body.position.y,
      chest.z + 0.48 + 0.9 * (1 - step),
    )
    root.rotation.y = Math.atan2(chest.x - root.position.x, chest.z - root.position.z)
    root.updateMatrixWorld(true)
    if (moving && this.elapsed >= APPROACH) this.phase = 'reach'

    const handDistance = this.animateReach(this.figure, target, { clock, moving, kneel })
    this.advanceContact(delta, onTouched, kneel > 0.82 && handDistance < 0.12)
  }

  private shoulderTarget(torso: Three.Object3D) {
    const { THREE } = this.options
    const chest = torso.getWorldPosition(new THREE.Vector3())
    const shoulderRay = new THREE.Raycaster(
      chest.clone().add(new THREE.Vector3(0.13, 1, 0.045)),
      new THREE.Vector3(0, -1, 0),
    )
    const surface = shoulderRay.intersectObject(torso, true)[0]?.point
    const target = (surface ?? chest).clone().add(new THREE.Vector3(0, 0.055, 0))
    return { chest, target }
  }

  private animateReach(
    figure: ReturnType<typeof buildHumanFigure>,
    target: Three.Vector3,
    { clock, moving, kneel }: { clock: number; moving: boolean; kneel: number },
  ) {
    const { THREE } = this.options
    const { root } = figure
    let handDistance = Infinity
    figure.animate(clock, moving ? 'walk' : 'idle', {
      afterMotion: (rig) => {
        if (kneel <= 0) return
        rig.figure.position.y -= 0.66 * kneel
        rig.figure.rotation.x += 0.28 * kneel
        rig.legs[0].rotation.x -= 0.85 * kneel
        rig.legs[1].rotation.x -= 0.64 * kneel
        rig.knees[0].rotation.x += 1.72 * kneel
        rig.knees[1].rotation.x += 1.5 * kneel
        rig.head.rotation.x += 0.28 * kneel
        root.updateMatrixWorld(true)
        const shoulder = root.getObjectByName('shoulder-left')!
        const elbow = root.getObjectByName('elbow-left')!
        const hand = root.getObjectByName('hand-left')!
        const reach = hand.getWorldPosition(new THREE.Vector3()).lerp(target, kneel)
        reachHumanLimb({ root: shoulder, hinge: elbow, end: hand }, reach, {
          pole: root.localToWorld(new THREE.Vector3(-0.52, 0.48, 0.15)),
        })
        handDistance = hand.getWorldPosition(new THREE.Vector3()).distanceTo(target)
      },
    })
    return handDistance
  }

  private hideProjection(tierId: string) {
    if (this.figure)
      this.figure.root.visible = this.phase === 'returned' && tierId === this.actorTier
    if (this.phase !== 'returned') this.reset()
  }

  private advanceApproach({
    bodyRoom,
    visitorRoom,
    delta,
  }: Pick<ContactFrame, 'bodyRoom' | 'visitorRoom' | 'delta'>) {
    if (visitorRoom && visitorRoom !== bodyRoom) this.leftRoom = true
    if (this.leftRoom && visitorRoom === bodyRoom && this.phase === 'waiting') {
      this.phase = 'approach'
    }
    if (this.phase !== 'waiting') this.elapsed += delta
  }

  private advanceContact(delta: number, onTouched: () => void, inReach: boolean) {
    if (this.phase === 'reach' && inReach) this.phase = 'touch'
    if (this.phase === 'touch') {
      this.contact += delta
      if (this.contact >= CONTACT) {
        this.phase = 'returned'
        onTouched()
      }
    }
  }

  private build(spaceId: string, tierId: string) {
    const { THREE, scene, glow } = this.options
    const seen: HumanLook = {
      id: 'hanzo-exercise:biscuit',
      kind: 'avatar',
      size: 0.42,
      colour: 0xe7c895,
      spaceId,
      tierId,
      at: [0, 0],
      y: 0,
      stage: 0,
      hidden: false,
      human: { role: 'hunter', identity: 'biscuit-krueger', pose: 'idle' },
    }
    const figure = buildHumanFigure({
      THREE,
      glow,
      seen,
      profile: mangaBiscuitTrueForm(humanProfile(seen)),
    })
    shapeBiscuitTrueForm(figure)
    scene.add(figure.root)
    return figure
  }

  private reset() {
    this.phase = 'waiting'
    this.elapsed = 0
    this.contact = 0
    this.leftRoom = false
    this.actorTier = null
  }

  dispose() {
    if (!this.figure) return
    this.figure.root.removeFromParent()
    this.figure.root.traverse((part) => {
      const mesh = part as Three.Mesh
      if (mesh.geometry && !mesh.geometry.userData.sharedHuman) mesh.geometry.dispose()
    })
  }
}
