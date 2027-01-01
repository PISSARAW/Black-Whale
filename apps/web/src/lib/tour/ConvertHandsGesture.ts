import type * as Three from 'three'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

export const CONVERT_CONTACT_SECONDS = 1.93
export const CONVERT_END_SECONDS = 2.79
export const CONVERT_REACH = 1.02

export interface ConvertHandsCast {
  sequence: number
  characterId: string
}

const SIDES = ['left', 'right'] as const
const ease = (value: number) => {
  const x = Math.min(1, Math.max(0, value))
  return x * x * (3 - 2 * x)
}

// The first frame past contact must still test both palms at full reach.
// Once resolved, the gesture resumes its original clock, even after a pause.
export function convertHandsAge(elapsed: number, resolved: boolean) {
  return resolved ? elapsed : Math.min(elapsed, CONVERT_CONTACT_SECONDS)
}

export function convertHandsInReach(distance: number) {
  return distance <= CONVERT_REACH
}

/** Shows both seals, then reaches toward the surface of the chosen body. */
export class ConvertHandsGesture {
  private readonly root: Three.Group
  private readonly arms: ChrolloViewArms
  private readonly seals: Three.Mesh<Three.PlaneGeometry, Three.MeshBasicMaterial>[]

  constructor(
    private readonly THREE: typeof Three,
    scene: Three.Scene,
    { glow, identity }: { glow: HumanFigureBuild['glow']; identity: string },
  ) {
    this.root = new THREE.Group()
    this.root.name = 'convert-hands-first-person'
    this.arms = new ChrolloViewArms(THREE, this.root, { glow, identity })
    this.seals = SIDES.map((side) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 128
      const brush = canvas.getContext('2d')!
      const down = side === 'left'
      brush.fillStyle = '#171517'
      brush.strokeStyle = '#171517'
      brush.lineWidth = 7
      brush.beginPath()
      brush.arc(64, 64, 39, 0, Math.PI * 2)
      if (down) brush.fill()
      else brush.stroke()
      brush.save()
      brush.translate(64, 64)
      if (down) brush.rotate(Math.PI)
      brush.fillStyle = down ? '#fff7de' : '#171517'
      brush.beginPath()
      brush.moveTo(0, -26)
      brush.lineTo(23, -5)
      brush.lineTo(10, -5)
      brush.lineTo(10, 23)
      brush.lineTo(-10, 23)
      brush.lineTo(-10, -5)
      brush.lineTo(-23, -5)
      brush.closePath()
      brush.fill()
      brush.restore()
      const map = new THREE.CanvasTexture(canvas)
      map.colorSpace = THREE.SRGBColorSpace
      const seal = new THREE.Mesh(
        new THREE.PlaneGeometry(0.078, 0.078),
        new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      )
      seal.name = `convert-hands-${side}-seal`
      seal.position.set(0, 0.014, 0.031)
      seal.rotation.z = Math.PI
      this.arms[side].end.add(seal)
      return seal
    })
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    this.root.visible = false
    scene.add(this.root)
  }

  update(camera: Three.PerspectiveCamera, target: Three.Vector3 | null, seconds: number) {
    const { Vector3, Quaternion, Euler } = this.THREE
    const lift = ease(seconds / 0.39)
    const extend = ease((seconds - 1.2) / (CONVERT_CONTACT_SECONDS - 1.2))
    const lower = ease((seconds - CONVERT_CONTACT_SECONDS - 0.33) / 0.5)
    this.root.visible = true
    this.root.position.copy(camera.position)
    const forward = camera.getWorldDirection(new Vector3())
    // Looking down tracks the hands without pitching the shoulders of the body.
    this.root.rotation.set(0, Math.atan2(-forward.x, -forward.z), 0)
    this.root.updateMatrixWorld(true)
    camera.layers.enable(TOUR_HAND_LAYER)
    const toPlayer = target
      ? new Vector3().subVectors(camera.position, target).setY(0).normalize()
      : null
    const right = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize()
    let touched = Boolean(target)
    SIDES.forEach((side, index) => {
      const sign = index === 0 ? -1 : 1
      const arm = this.arms[side]
      const open = camera.localToWorld(new Vector3(sign * 0.125, -0.16 - 0.54 * (1 - lift), -0.49))
      const palm =
        target && toPlayer
          ? target
              .clone()
              .addScaledVector(right, sign * 0.105)
              .addScaledVector(toPlayer, 0.16)
          : open.clone()
      const wrist = open.lerp(palm, extend).add(new Vector3(0, -0.42 * lower, 0))
      this.arms.reach(side, wrist, -0.43)
      this.arms.pose(side, 'relaxed')
      const facing = new Quaternion().setFromEuler(new Euler(0, Math.PI * extend, Math.PI))
      const world = camera.quaternion.clone().multiply(facing)
      arm.end.quaternion.copy(
        arm.hinge.getWorldQuaternion(new Quaternion()).invert().multiply(world),
      )
      touched &&= arm.end.getWorldPosition(new Vector3()).distanceTo(palm) <= 0.14
    })
    return touched
  }

  hide() {
    this.root.visible = false
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    for (const seal of this.seals) {
      seal.material.map?.dispose()
      seal.material.dispose()
    }
  }
}
