import type * as Three from 'three'
import { BLACK_VOICE_CONTACT_MS } from './blackVoice'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

const RETRACT_MS = 750
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

export type BlackVoiceGesture = 'raising' | 'planting' | 'contact' | 'automatic'

export function blackVoiceGesture(sinceCast: number): BlackVoiceGesture {
  if (sinceCast < 510) return 'raising'
  if (sinceCast < BLACK_VOICE_CONTACT_MS) return 'planting'
  return sinceCast < BLACK_VOICE_CONTACT_MS + RETRACT_MS ? 'contact' : 'automatic'
}

/** First-person self-cast. The tip meets the actual posed left sleeve. */
export class BlackVoiceView {
  private readonly root: Three.Group
  private readonly antenna: Three.Group
  private readonly arms: ChrolloViewArms
  private readonly axis: Three.Vector3
  private readonly rodLength = 0.188
  private readonly shaft: Three.Mesh
  private readonly bulb: Three.Mesh
  private readonly pulse: Three.Mesh<Three.RingGeometry, Three.MeshBasicMaterial>

  constructor(
    private readonly THREE: typeof Three,
    scene: Three.Scene,
    { glow, identity }: { glow: HumanFigureBuild['glow']; identity: string },
  ) {
    this.root = new THREE.Group()
    this.root.name = 'black-voice-first-person'
    this.arms = new ChrolloViewArms(THREE, this.root, { glow, identity })
    this.antenna = new THREE.Group()
    this.antenna.name = 'black-voice-self-antenna'
    this.axis = new THREE.Vector3(0.08, 0.92, 0.38).normalize()
    this.shaft = new THREE.Mesh(
      new THREE.ConeGeometry(0.009, this.rodLength, 12).rotateX(Math.PI),
      glow(0xdac6ad, 1),
    )
    this.shaft.position.y = this.rodLength / 2
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.013, 0.038, 16),
      glow(0x65314f, 1),
    )
    handle.position.y = this.rodLength - 0.012
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 20, 12), glow(0xe46c96, 1))
    this.bulb.position.y = this.rodLength + 0.013
    this.antenna.add(this.shaft, handle, this.bulb)
    this.pulse = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.035, 36),
      new THREE.MeshBasicMaterial({
        color: 0xff7b9d,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    this.root.add(this.antenna, this.pulse)
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    this.root.visible = false
    scene.add(this.root)
  }

  update(camera: Three.PerspectiveCamera, sinceCast: number) {
    const gesture = blackVoiceGesture(sinceCast)
    if (gesture === 'automatic') {
      this.hide()
      return
    }

    const { Vector3 } = this.THREE
    const raise = ease(sinceCast / 0.51e3)
    const lineUp = ease((sinceCast - 510) / 650)
    const push = ease((sinceCast - 1160) / (BLACK_VOICE_CONTACT_MS - 1160))
    const lower = ease((sinceCast - BLACK_VOICE_CONTACT_MS - 140) / 580)
    this.root.visible = true
    camera.layers.enable(TOUR_HAND_LAYER)
    this.root.position.copy(camera.position)
    this.root.quaternion.copy(camera.quaternion)
    this.root.updateMatrixWorld(true)

    this.arms.pose('left', 'guard', 0.27)
    this.arms.pose('right', 'book', 0.84 * (1 - lower))
    const leftGoal = new Vector3(0.043, -0.307 - (1 - raise) * 0.42 - lower * 0.42, -0.58)
    this.arms.reach('left', this.root.localToWorld(leftGoal), -0.57)

    const wrist = this.arms.left.end.getWorldPosition(new Vector3())
    const elbow = this.arms.left.hinge.getWorldPosition(new Vector3())
    const insertion = this.root.worldToLocal(elbow.lerp(wrist, 0.73))
    insertion.add(new Vector3(0.0, 0.034, 0.028))

    const tip = new Vector3(0.19, -0.24 - (1 - raise) * 0.47, -0.62)
    tip.lerp(insertion.clone().addScaledVector(this.axis, 0.065 - 0.09 * push), lineUp)
    this.antenna.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), this.axis)
    const handle = this.rodLength - 0.035
    const wristGoal = tip.clone().addScaledVector(this.axis, handle)
    wristGoal.add(new Vector3(0.028 + lower * 0.14, -0.028 - lower * 0.55, 0.061))
    this.arms.reach('right', this.root.localToWorld(wristGoal))
    const held = this.arms.right.end.getObjectByName('grip-right') ?? this.arms.right.end
    const heldTip = this.root.worldToLocal(held.getWorldPosition(new Vector3()))
    heldTip.addScaledVector(this.axis, -handle)
    // At first the pin is the hand's prop; during the last push its tip reaches the sleeve.
    this.antenna.position.copy(heldTip.lerp(tip, ease((sinceCast - 845) / 695)))

    const flash = (sinceCast - BLACK_VOICE_CONTACT_MS) / 460
    this.pulse.visible = flash >= 0 && flash < 1
    this.pulse.position.copy(insertion).add(new Vector3(0, 0, 0.023))
    this.pulse.scale.setScalar(1 + 2.3 * clamp(flash))
    this.pulse.material.opacity = 0.82 * (1 - clamp(flash))
    this.bulb.scale.setScalar(1 + (this.pulse.visible ? 0.2 * (1 - flash) : 0))
  }

  hide() {
    this.root.visible = false
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    this.antenna.traverse((part) => (part as Three.Mesh).geometry?.dispose())
    this.pulse.geometry.dispose()
    this.pulse.material.dispose()
  }
}
