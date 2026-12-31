import type * as Three from 'three'
import { buildGhostwriterApparition } from './ghostwriterApparition'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

export interface GhostwriterCue {
  sequence: number
  room: string
  lines: readonly string[]
}

const WIDTH = 0.39
const HEIGHT = 0.4
const CANVAS = 800
const LEFT = 54
const ROWS = [252, 348, 444, 540]
const START = 0.9
const LINE_SECONDS = 1.08
export const GHOSTWRITER_DURATION = 8.6

const ramp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => {
  const x = ramp(value)
  return x * x * (3 - 2 * x)
}

/** The cast's stored quatrain, written by the possessed hand in the Tour camera rig. */
export class LovelyGhostwriterView {
  private readonly root: Three.Group
  private readonly apparition: ReturnType<typeof buildGhostwriterApparition>
  private readonly paper: Three.Mesh<Three.PlaneGeometry, Three.MeshBasicMaterial>
  private readonly pen: Three.Mesh
  private readonly arms: ChrolloViewArms
  private readonly ink: CanvasRenderingContext2D
  private readonly texture: Three.CanvasTexture
  private readonly widths: number[]
  private readonly tip: Three.Vector3
  private readonly writingHand: Three.Vector3
  private readonly holdingHand: Three.Vector3
  private written = 0

  private readonly cue: GhostwriterCue

  constructor(
    THREE: typeof Three,
    scene: Three.Scene,
    {
      glow,
      cue,
      identity,
    }: { glow: HumanFigureBuild['glow']; cue: GhostwriterCue; identity: string },
  ) {
    this.cue = cue
    this.root = new THREE.Group()
    this.apparition = buildGhostwriterApparition(THREE, glow)
    this.arms = new ChrolloViewArms(THREE, this.root, { glow, identity })
    this.arms.right.root.position.set(0.13, -0.37, -0.35)
    this.tip = new THREE.Vector3()
    this.writingHand = new THREE.Vector3()
    this.holdingHand = new THREE.Vector3()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = CANVAS
    this.ink = canvas.getContext('2d')!
    this.ink.font = 'italic 31px Georgia, serif'
    this.widths = cue.lines.map((line) =>
      Math.min(CANVAS - 2 * LEFT, this.ink.measureText(line).width),
    )
    this.texture = new THREE.CanvasTexture(canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.paper = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDTH, HEIGHT),
      new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false }),
    )
    this.pen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0015, 0.11, 8),
      glow(0x30213f, 1),
    )
    this.pen.rotation.set(0.62, 0, -0.57)

    this.root.add(this.apparition.root, this.paper, this.pen)
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    scene.add(this.root)
  }

  update(camera: Three.PerspectiveCamera, seconds: number) {
    const lift = ease((seconds - 0.1) / 0.55) * (1 - ease((seconds - 8.14) / 0.46))
    const progress = Math.min(this.cue.lines.length, Math.max(0, (seconds - START) / LINE_SECONDS))
    const line = Math.min(Math.floor(progress), this.cue.lines.length - 1)
    const sweep = progress - line
    const travel = ramp(sweep / 0.86)
    this.written = Math.floor(progress)
    this.root.position.copy(camera.position)
    this.root.quaternion.copy(camera.quaternion)
    this.paper.position.set(-0.027, -0.47 + 0.375 * lift, -0.645)
    this.paper.rotation.set(-0.1, -0.035, -0.035)
    this.apparition.root.position.set(0.126, 0.26 + Math.sin(seconds * 3) * 0.012, -0.87)
    this.apparition.root.rotation.set(0.06, -0.094, -0.095)
    this.apparition.root.scale.setScalar(
      0.152 * ease(seconds / 0.46) * (1 - ease((seconds - 6.05) / 0.8)),
    )
    this.apparition.animate(seconds)
    this.write(progress)

    const penDown = seconds >= START && this.written < this.cue.lines.length
    const next = ease((sweep - 0.86) / 0.14)
    const x = (LEFT + this.widths[line] * travel * (1 - next)) / CANVAS
    const y =
      (ROWS[line] + next * (line < ROWS.length - 1 ? ROWS[line + 1] - ROWS[line] : 0)) / CANVAS
    this.tip.set((x - 0.5) * WIDTH, (0.5 - y) * HEIGHT, 0.009)
    if (!penDown && this.written > 0) this.tip.set(WIDTH * 0.4, -HEIGHT * 0.33, 0.048)
    this.root.updateMatrixWorld(true)
    this.paper.localToWorld(this.tip)
    this.root.worldToLocal(this.tip)
    const handwriting = penDown ? Math.sin(seconds * 32) * 0.0025 : 0
    this.pen.position.copy(this.tip).add(this.writingHand.set(0.03, 0.038 + handwriting, 0.028))
    this.writingHand.copy(this.pen.position).add(this.holdingHand.set(0.038, -0.043, 0.079))
    this.arms.reach('right', this.root.localToWorld(this.writingHand))
    this.arms.pose('right', 'guard')
    this.arms.reach('left', this.paper.localToWorld(this.holdingHand.set(-0.178, -0.176, 0.041)))
    this.arms.pose('left', 'book')
    camera.layers.enable(TOUR_HAND_LAYER)
  }

  private write(progress: number) {
    const ctx = this.ink
    const gradient = ctx.createLinearGradient(0, 0, CANVAS, CANVAS)
    gradient.addColorStop(0, '#fffae5')
    gradient.addColorStop(1, '#e8d7af')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, CANVAS, CANVAS)
    ctx.strokeStyle = '#b7a074'
    ctx.lineWidth = 2
    ctx.strokeRect(29, 28, CANVAS - 58, CANVAS - 56)
    ctx.fillStyle = '#514135'
    ctx.font = 'italic 29px Georgia, serif'
    ctx.fillText(this.cue.room, LEFT, 123, CANVAS - 2 * LEFT)
    ctx.fillRect(LEFT, 157, 90, 2)
    ctx.font = 'italic 31px Georgia, serif'
    this.cue.lines.forEach((line, index) => {
      const shown = ramp((progress - index) / 0.86)
      if (!shown) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(LEFT - 2, ROWS[index] - 33, (this.widths[index] + 8) * shown, 46)
      ctx.clip()
      ctx.fillStyle = '#291d2c'
      ctx.fillText(line, LEFT, ROWS[index], CANVAS - 2 * LEFT)
      ctx.restore()
    })
    this.texture.needsUpdate = true
  }

  trace() {
    return { room: this.cue.room, written: this.written }
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    this.apparition.dispose()
    this.pen.geometry.dispose()
    this.paper.geometry.dispose()
    this.paper.material.dispose()
    this.texture.dispose()
  }
}
