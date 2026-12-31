import type * as Three from 'three'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import { GALLERY_FAKE_CLOSE_SECONDS, GALLERY_FAKE_TOUCH_SECONDS } from './galleryFake'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

const CONTACT_HOLD_SECONDS = 0.43

export function galleryFakeEase(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

/** Reach with the left hand and offer the right palm as the copy comes into being. */
export class GalleryFakeGesture {
  private previousClock?: number
  private elapsed = 0
  private readonly root: Three.Group
  private readonly arms: ChrolloViewArms
  private readonly light: Three.PointLight

  constructor(
    private readonly THREE: typeof Three,
    scene: Three.Scene,
    { glow, identity }: { glow: HumanFigureBuild['glow']; identity: string },
  ) {
    this.root = new THREE.Group()
    this.root.name = 'gallery-fake-first-person'
    this.arms = new ChrolloViewArms(THREE, this.root, { glow, identity })
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    this.light = new THREE.PointLight(0xffdb9c, 0, 0.63)
    this.root.add(this.light)
    this.root.visible = false
    scene.add(this.root)
  }

  // A slow frame must not skip the open palm between reaching and lowering.
  // This clock belongs to one cast. It never advances the rest of the scene.
  advance(clock: number) {
    const delta = clock - (this.previousClock ?? clock)
    this.previousClock = clock
    this.elapsed += Math.min(CONTACT_HOLD_SECONDS, Math.max(0, delta))
    return this.elapsed
  }

  update(
    camera: Three.PerspectiveCamera,
    target: Three.Vector3 | null,
    { seconds, copied }: { seconds: number; copied: boolean },
  ) {
    const { Vector3, Quaternion, Euler } = this.THREE
    const reach = galleryFakeEase(
      (seconds - GALLERY_FAKE_CLOSE_SECONDS) /
        (GALLERY_FAKE_TOUCH_SECONDS - GALLERY_FAKE_CLOSE_SECONDS),
    )
    const lower = galleryFakeEase(
      (seconds - GALLERY_FAKE_TOUCH_SECONDS - CONTACT_HOLD_SECONDS) / 0.47,
    )
    const direction = camera.getWorldDirection(new Vector3()).setY(0).normalize()
    this.root.visible = seconds > 0.42
    this.root.position.copy(camera.position).addScaledVector(direction, reach * 0.11)
    this.root.rotation.y = Math.atan2(-direction.x, -direction.z)
    this.root.updateMatrixWorld(true)
    camera.layers.enable(TOUR_HAND_LAYER)

    const leftReady = camera.localToWorld(new Vector3(-0.19, -0.75 + 0.5 * reach, -0.37))
    const leftWrist = target?.clone().addScaledVector(direction, -0.062)
    leftWrist?.add(new Vector3(0, 0.018, 0))
    if (leftWrist) leftReady.lerp(leftWrist, reach)
    leftReady.y -= 0.42 * lower
    this.arms.reach('left', leftReady, -0.37)
    this.arms.pose('left', 'relaxed')

    const right = camera.localToWorld(new Vector3(0.123, -0.71 + 0.54 * reach - 0.48 * lower, -0.5))
    this.arms.reach('right', right, -0.37)
    this.arms.pose('right', 'relaxed')
    for (const [side, angle] of [
      ['left', Math.PI / 2],
      ['right', -Math.PI / 2],
    ] as const) {
      const arm = this.arms[side]
      const worldFacing = this.root.quaternion
        .clone()
        .multiply(
          new Quaternion().setFromEuler(new Euler(angle, 0, side === 'right' ? Math.PI : 0)),
        )
      arm.end.quaternion.copy(
        arm.hinge.getWorldQuaternion(new Quaternion()).invert().multiply(worldFacing),
      )
    }

    const rightPalm = this.arms.right.end.localToWorld(new Vector3(0, -0.04, 0))
    this.light.position.copy(this.root.worldToLocal(rightPalm))
    this.light.intensity = copied
      ? 1.8 * (1 - galleryFakeEase((seconds - GALLERY_FAKE_TOUCH_SECONDS) / CONTACT_HOLD_SECONDS))
      : 0
    // The wrist stops short of the surface, then the open fingers meet it.
    const leftPalm = this.arms.left.end.localToWorld(new Vector3(0, -0.053, 0))
    return Boolean(target && leftPalm.distanceTo(target) <= 0.16)
  }

  hide() {
    this.root.visible = false
    this.light.intensity = 0
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    this.light.dispose()
  }
}
