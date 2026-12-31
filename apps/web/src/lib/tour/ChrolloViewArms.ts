import type * as Three from 'three'
import { buildHumanFigure, type HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb, type LimbChain } from '@black-whale/scene-kit/tour/humanLimbReach'

export const TOUR_HAND_LAYER = 26

/** The Tour cast's sleeves and hands, mounted in camera space for held objects. */
export class ChrolloViewArms {
  readonly left: LimbChain
  readonly right: LimbChain
  private readonly figure: Three.Group

  constructor(
    private readonly THREE: typeof Three,
    private readonly root: Three.Group,
    { glow, identity = 'chrollo-lucilfer' }: { glow: HumanFigureBuild['glow']; identity?: string },
  ) {
    this.figure = buildHumanFigure({
      THREE,
      glow,
      seen: {
        id: `pov-hands:${identity}`,
        kind: 'avatar',
        spaceId: '',
        tierId: '',
        at: [0, 0],
        y: 0,
        size: 0.42,
        colour: 0x403746,
        stage: 0,
        hidden: false,
        human: {
          identity,
          role: 'fighter',
          dress: 'suit',
          pose: 'idle',
          firstPerson: true,
          aura: 'none',
        },
      },
    }).root
    this.left = this.arm('left', -0.22)
    this.right = this.arm('right', 0.22)
  }

  private arm(side: 'left' | 'right', x: number): LimbChain {
    const root = this.figure.getObjectByName(`shoulder-${side}`)!
    const hinge = root.getObjectByName(`elbow-${side}`)!
    const end = root.getObjectByName(`hand-${side}`)!
    root.position.set(x, -0.47, -0.21)
    // The full-body costume's flat crosses float off the sleeves in a close view.
    root.traverse((part) => {
      if (part.name === 'chrollo-sleeve-crosses') part.visible = false
    })
    this.root.add(root)
    const hand = humanHandRig(end)
    if (hand) {
      root.updateWorldMatrix(true, true)
      hand.mesh.bind(hand.mesh.skeleton)
      hand.pose('book')
    }
    return { root, hinge, end }
  }

  pose(side: 'left' | 'right', pose: HumanHandPose, amount = 1) {
    humanHandRig(this[side].end)?.pose(pose, amount)
  }

  reach(side: 'left' | 'right', target: Three.Vector3, elbowDepth = -0.35) {
    const chain = this[side]
    const sign = side === 'left' ? -1 : 1
    chain.root.rotation.set(-1.03, 0, 0)
    chain.hinge.rotation.set(-0.35, 0, 0)
    chain.root.updateWorldMatrix(true, true)
    reachHumanLimb(chain, target, {
      pole: this.root.localToWorld(new this.THREE.Vector3(sign * 0.45, -0.79, elbowDepth)),
    })
  }

  dispose() {
    const geometries = new Set<Three.BufferGeometry>()
    for (const root of [this.left.root, this.right.root, this.figure]) {
      root.removeFromParent()
      root.traverse((part) => {
        const mesh = part as Three.SkinnedMesh
        if (mesh.geometry && !mesh.geometry.userData.sharedHuman) geometries.add(mesh.geometry)
        if (mesh.isSkinnedMesh) mesh.skeleton.dispose()
      })
    }
    geometries.forEach((item) => item.dispose())
  }
}
