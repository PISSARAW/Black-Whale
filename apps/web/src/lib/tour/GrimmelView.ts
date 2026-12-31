import type * as Three from 'three'
import { createHalkenburgBow } from '$lib/fighting/victory/halkenburgBow'
import type { Apparition } from './apparitions'
import { GRIMMEL_DRAW_SECONDS, GRIMMEL_FLIGHT_SECONDS } from './grimmel'
import { buildHumanFigure, type HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'
import { reachHumanLimb, type LimbChain } from '@black-whale/scene-kit/tour/humanLimbReach'

interface Options {
  THREE: typeof Three
  scene: Three.Scene
  glow: HumanFigureBuild['glow']
}

interface Arms {
  figure: Three.Group
  root: Three.Group
  left: LimbChain
  right: LimbChain
}

interface Frame {
  camera: Three.PerspectiveCamera
  body: Apparition
  target: Three.Vector3 | null
  shotAge: number | null
  settle: number
}

const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

/** The live camera wears the same arms used by Tour's full-body cast. */
export class GrimmelView {
  private readonly bow = createHalkenburgBow()
  private bodyId: string | null = null
  private arms: Arms | null = null
  private releaseGrip: Three.Vector3 | null = null

  constructor(private readonly options: Options) {
    const arrow = this.bow.root.getObjectByName('halkenburg-released-arrow')
    arrow?.scale.set(0.22, 0.22, 0.65)
    this.bow.root.visible = false
    options.scene.add(this.bow.root)
  }

  hide() {
    this.bow.root.visible = false
    this.releaseGrip = null
    if (this.arms) this.arms.root.visible = false
  }

  update({ camera, body, target, shotAge, settle }: Frame) {
    const drawing = shotAge !== null && target !== null
    this.bow.root.visible = drawing
    if (!drawing) this.releaseGrip = null
    if (!drawing && settle <= 0) {
      if (this.arms) this.arms.root.visible = false
      return
    }

    if (this.bodyId !== body.id) {
      this.dropArms()
      this.arms = this.buildArms(body)
      this.bodyId = body.id
    }
    const arms = this.arms
    if (!arms) return

    this.poseArms(arms, camera, { drawing, age: shotAge ?? 0, settle })
    if (drawing) this.poseBow(arms, camera, { target, age: shotAge })
  }

  private poseArms(
    arms: Arms,
    camera: Frame['camera'],
    { drawing, age, settle }: { drawing: boolean; age: number; settle: number },
  ) {
    const { THREE } = this.options
    const draw = drawing ? ease(age / GRIMMEL_DRAW_SECONDS) : 0
    const fired = drawing ? ease((age - GRIMMEL_DRAW_SECONDS) / 0.13) : 0
    const lift = drawing ? ease(age / 0.27) : ease(settle * 4)
    camera.updateMatrixWorld(true)
    arms.root.position.copy(camera.position)
    arms.root.quaternion.copy(camera.quaternion)
    arms.root.visible = true
    arms.root.updateMatrixWorld(true)
    const point = (x: number, y: number, z: number) =>
      camera.localToWorld(new THREE.Vector3(x, y, z))
    for (const [side, chain] of [
      ['left', arms.left],
      ['right', arms.right],
    ] as const) {
      const left = side === 'left'
      const sign = left ? -1 : 1
      chain.root.rotation.set(-1.03, 0, 0)
      chain.hinge.rotation.set(-0.35, 0, 0)
      chain.root.updateWorldMatrix(true, true)
      const goal = drawing
        ? point(
            left ? -0.11 : 0.09 + 0.19 * fired,
            -0.21 - 0.43 * (1 - lift),
            left ? -0.71 : -0.67 + 0.23 * draw + 0.04 * fired,
          )
        : point(sign * 0.15, -0.15 - 0.44 * (1 - lift), -0.55)
      reachHumanLimb(chain, goal, { pole: point(sign * 0.48, -0.73, -0.36) })
    }
  }

  private poseBow(
    arms: Arms,
    camera: Frame['camera'],
    { target, age }: { target: Three.Vector3; age: number },
  ) {
    const { THREE } = this.options
    const hand = arms.left.end.getWorldPosition(new THREE.Vector3())
    if (age >= GRIMMEL_DRAW_SECONDS) this.releaseGrip ??= hand.clone()
    else this.releaseGrip = null
    const grip = this.releaseGrip ?? hand
    const bowAge =
      age < GRIMMEL_DRAW_SECONDS
        ? 66 + (234 * age) / GRIMMEL_DRAW_SECONDS
        : 300 + 24 * Math.min(1, (age - GRIMMEL_DRAW_SECONDS) / GRIMMEL_FLIGHT_SECONDS)
    this.bow.sync(
      { age: bowAge, camera },
      {
        grip,
        nock: arms.right.end.getWorldPosition(new THREE.Vector3()),
        direction: target.clone().sub(grip).normalize(),
        target,
      },
    )
  }

  private buildArms(body: Apparition): Arms | null {
    if (!body.human) return null
    const { THREE, scene, glow } = this.options
    const figure = buildHumanFigure({
      THREE,
      glow,
      seen: {
        ...body,
        kind: 'avatar',
        human: { ...body.human, pose: 'idle', firstPerson: true, aura: 'none' },
      },
    }).root
    const root = new THREE.Group()
    const arms = (['left', 'right'] as const).map((side, index) => {
      const shoulder = figure.getObjectByName(`shoulder-${side}`)
      const elbow = shoulder?.getObjectByName(`elbow-${side}`)
      const hand = shoulder?.getObjectByName(`hand-${side}`)
      if (!shoulder || !elbow || !hand) return null
      shoulder.position.set(index === 0 ? -0.21 : 0.21, -0.43, -0.23)
      root.add(shoulder)
      return { root: shoulder, hinge: elbow, end: hand }
    })
    const [left, right] = arms
    if (!left || !right) {
      this.disposeGeometry(root, figure)
      return null
    }
    scene.add(root)
    return { figure, root, left, right }
  }

  private disposeGeometry(...roots: Three.Group[]) {
    const geometry = new Set<Three.BufferGeometry>()
    for (const root of roots) {
      root.removeFromParent()
      root.traverse((part) => {
        const mesh = part as Three.Mesh
        if (mesh.geometry && !mesh.geometry.userData.sharedHuman) geometry.add(mesh.geometry)
      })
    }
    geometry.forEach((item) => item.dispose())
  }

  private dropArms() {
    if (!this.arms) return
    this.disposeGeometry(this.arms.root, this.arms.figure)
    this.arms = null
  }

  dispose() {
    this.dropArms()
    this.bow.dispose()
  }
}
