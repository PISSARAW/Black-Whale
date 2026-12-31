import type * as Three from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import {
  buildHumanFigure,
  type HumanFigure,
  type HumanFigureBuild,
} from '@black-whale/scene-kit/tour/humanFigure'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb, type LimbChain } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { HeldSkillHunter } from './SkillHunterView'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export const CONVERT_HANDS_MIRROR_AT: Vec2 = [0.85, 3.8]
const REFLECTION_LAYER = 25
const CHROLLO = 'chrollo-lucilfer'
const WIDTH = 1.04
const HEIGHT = 2.26
// The POV prop sits farther out to keep the reader's hands clear of the text.
const HELD_SCALE = 0.74

interface RoomFrame {
  camera: Three.PerspectiveCamera
  at: Vec2
  ground: number
  yaw: number
  seconds: number
  walking: boolean
  identity?: string | null
  heldBook?: HeldSkillHunter | null
}

/** A fitting for the Convert Hands exercise. The visitor is visible in the glass. */
export class ConvertHandsMirror {
  private readonly frame: Three.Group
  private readonly glass: Reflector
  private readonly held: Three.Group
  private readonly frameMaterial: Three.MeshBasicMaterial
  private readonly trimMaterial: Three.MeshBasicMaterial
  private body: HumanFigure | null = null
  private identity: string | null = null
  private camera: Three.PerspectiveCamera | null = null
  private reflection: string | undefined
  private arms: readonly [LimbChain, LimbChain] | null = null
  private bookModel: Three.Group | null = null
  private bookParts: [Three.Object3D, Three.Object3D][] = []

  private readonly glow: HumanFigureBuild['glow']

  constructor(
    private readonly THREE: typeof Three,
    private readonly scene: Three.Scene,
    { glow, floor }: { glow: HumanFigureBuild['glow']; floor: number },
  ) {
    this.glow = glow
    this.frame = new THREE.Group()
    this.held = new THREE.Group()
    this.held.scale.setScalar(HELD_SCALE)
    this.held.visible = false
    scene.add(this.held)
    this.frame.name = 'convert-hands-exercise-mirror'
    this.frame.position.set(CONVERT_HANDS_MIRROR_AT[0], floor + 1.26, CONVERT_HANDS_MIRROR_AT[1])
    this.frame.rotation.y = -Math.PI / 2
    this.frameMaterial = new THREE.MeshBasicMaterial({ color: 0x37221c })
    this.trimMaterial = new THREE.MeshBasicMaterial({ color: 0xb18553 })
    this.glass = new Reflector(new THREE.PlaneGeometry(WIDTH, HEIGHT), {
      color: 0xb9b5b2,
      textureWidth: 768,
      textureHeight: 960,
      multisample: 0,
    })
    this.glass.name = 'convert-hands-reflective-glass'
    const draw = this.glass.onBeforeRender
    this.glass.onBeforeRender = (...args) => {
      const camera = args[2]
      if (camera !== this.camera) return
      const reflected = this.glass.getReflectionCamera(camera)
      reflected.layers.set(0)
      reflected.layers.enable(REFLECTION_LAYER)
      draw.apply(this.glass, args)
      if (camera.position.x < CONVERT_HANDS_MIRROR_AT[0]) {
        this.reflection = this.identity ?? undefined
      }
    }
    this.frame.add(this.glass)
    this.box([WIDTH + 0.13, HEIGHT + 0.13, 0.074], [0, 0, -0.052], this.frameMaterial)
    for (const side of [-1, 1]) {
      this.box(
        [0.055, HEIGHT + 0.11, 0.06],
        [side * (WIDTH / 2 + 0.022), 0, 0.007],
        this.trimMaterial,
      )
      this.box(
        [WIDTH + 0.11, 0.055, 0.06],
        [0, side * (HEIGHT / 2 + 0.022), 0.007],
        this.trimMaterial,
      )
    }
    this.box([WIDTH + 0.23, 0.15, 0.29], [0, -1.185, -0.048], this.frameMaterial)
    scene.add(this.frame)
  }

  update({ camera, at, ground, yaw, seconds, walking, identity, heldBook }: RoomFrame) {
    this.reflection = undefined
    this.camera = camera
    this.frame.visible = true
    const appearance = identity ?? CHROLLO
    if (appearance !== this.identity) {
      this.disposeBody()
      this.identity = appearance
      this.body = buildHumanFigure({
        THREE: this.THREE,
        glow: this.glow,
        seen: {
          id: 'convert-hands-reflected-visitor',
          kind: 'avatar',
          tierId: 'tier-1',
          spaceId: '',
          size: 0.42,
          colour: 0x403746,
          y: ground,
          at,
          stage: 0,
          hidden: false,
          human: {
            identity: appearance,
            role: 'fighter',
            dress: 'suit',
            pose: 'idle',
            aura: 'none',
          },
        },
      })
      const { joints, root } = this.body
      // These sides are named from the rig's front. The facing POV pairs them in reverse.
      this.arms = (['right', 'left'] as const).map((side, index) => {
        const joint = index === 0 ? 1 : 0
        return {
          root: root.getObjectByName(`shoulder-${side}`)!,
          hinge: joints.elbows[joint],
          end: joints.hands[joint],
        }
      }) as [LimbChain, LimbChain]
      this.body.root.traverse((part) => part.layers.set(REFLECTION_LAYER))
      this.scene.add(this.body.root)
    }
    if (!this.body) return
    this.body.root.visible = true
    this.body.root.position.set(at[0], ground, at[1])
    this.body.root.rotation.y = yaw + Math.PI
    this.body.animate(seconds, walking ? 'walk' : 'idle')
    this.held.visible = Boolean(heldBook)
    if (heldBook) this.syncHeldBook(camera, heldBook)
  }

  trace() {
    return this.reflection
      ? {
          identity: this.reflection,
          book: this.held.visible,
          turning:
            this.held.visible &&
            this.held.getObjectByName('skill-hunter-turning-page')?.visible === true,
        }
      : undefined
  }

  hide() {
    this.frame.visible = false
    this.held.visible = false
    this.reflection = undefined
    if (this.body) this.body.root.visible = false
  }

  private syncHeldBook(camera: Three.PerspectiveCamera, source: HeldSkillHunter) {
    if (this.bookModel !== source.book) {
      this.held.clear()
      this.bookModel = source.book
      const book = source.book.clone()
      const original: Three.Object3D[] = []
      source.book.traverse((part) => original.push(part))
      this.bookParts = []
      book.traverse((part) => {
        part.layers.set(REFLECTION_LAYER)
        this.bookParts.push([original[this.bookParts.length], part])
      })
      // The book's materials and geometry are shared with the live POV model.
      this.held.add(book)
    }
    this.held.position.copy(camera.position)
    this.held.quaternion.copy(camera.quaternion)
    for (const [live, reflected] of this.bookParts) {
      reflected.position.copy(live.position)
      reflected.quaternion.copy(live.quaternion)
      reflected.scale.copy(live.scale)
      reflected.visible = live.visible
    }
    const { Vector3, Quaternion } = this.THREE
    const reachPoint = (joint: Three.Object3D) =>
      joint.getWorldPosition(new Vector3()).lerp(camera.position, 1 - HELD_SCALE)
    this.arms?.forEach((arm, index) => {
      const hand = source.hands[index]
      reachHumanLimb(arm, reachPoint(hand.end), { pole: reachPoint(hand.hinge) })
      const parent = arm.hinge.getWorldQuaternion(new Quaternion()).invert()
      arm.end.quaternion.copy(parent.multiply(hand.end.getWorldQuaternion(new Quaternion())))
      humanHandRig(arm.end)?.pose('book')
    })
  }

  private box(
    size: [number, number, number],
    position: [number, number, number],
    material: Three.MeshBasicMaterial,
  ) {
    const mesh = new this.THREE.Mesh(new this.THREE.BoxGeometry(...size), material)
    mesh.position.set(...position)
    this.frame.add(mesh)
  }

  private disposeBody() {
    if (!this.body) return
    const geometries = new Set<Three.BufferGeometry>()
    this.body.root.removeFromParent()
    this.body.root.traverse((part) => {
      const mesh = part as Three.SkinnedMesh
      if (mesh.geometry && !mesh.geometry.userData.sharedHuman) geometries.add(mesh.geometry)
      if (mesh.isSkinnedMesh) mesh.skeleton.dispose()
    })
    geometries.forEach((geometry) => geometry.dispose())
    this.body = null
    this.arms = null
  }

  dispose() {
    this.disposeBody()
    this.held.removeFromParent()
    this.held.clear()
    this.frame.removeFromParent()
    this.frame.traverse((part) => (part as Three.Mesh).geometry?.dispose())
    this.glass.dispose()
    this.frameMaterial.dispose()
    this.trimMaterial.dispose()
  }
}
