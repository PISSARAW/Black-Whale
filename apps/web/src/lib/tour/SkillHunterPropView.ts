import type * as Three from 'three'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import { galleryFakeEase } from './GalleryFakeGesture'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'

export type SkillHunterPropCue = { sequence: number } & (
  { kind: 'phone'; reading: number } | { kind: 'cloth'; solidId: string; unpacking: boolean }
)

/** Mount the existing Tour props in the first-person rig when their cast resolves. */
export class SkillHunterPropView {
  private readonly root: Three.Group
  private readonly model: Three.Group
  private readonly arms: ChrolloViewArms
  private readonly signal: Three.Mesh[]
  private readonly clothMaterial: Three.Material | null

  private readonly cue: SkillHunterPropCue

  constructor(
    private readonly THREE: typeof Three,
    scene: Three.Scene,
    {
      glow,
      cue,
      identity,
    }: { glow: HumanFigureBuild['glow']; cue: SkillHunterPropCue; identity: string },
  ) {
    this.cue = cue
    this.root = new THREE.Group()
    this.model = new THREE.Group()
    this.arms = new ChrolloViewArms(THREE, this.root, { glow, identity })
    if (cue.kind === 'phone') this.arms.left.root.visible = false
    this.root.add(this.model)
    buildMangaPropApparition(
      {
        id: 'skill-hunter-held-prop',
        kind: cue.kind,
        tierId: '',
        spaceId: '',
        size: cue.kind === 'phone' ? 0.163 : 0.34,
        colour: 0xcab8cb,
        stage: cue.kind === 'phone' ? 1 : 0,
        y: 0,
        at: [0, 0],
        hidden: false,
      },
      { THREE, root: this.model, glow, skin: glow(0xcab8cb, 1) },
    )
    const fabric = this.model.getObjectByName('fun-fun-cloth') as Three.Mesh | undefined
    this.clothMaterial = fabric && !Array.isArray(fabric.material) ? fabric.material : null
    this.signal =
      cue.kind === 'phone'
        ? Array.from({ length: 5 }, (_, i) => {
            const bar = new THREE.Mesh(
              new THREE.BoxGeometry(0.005, 0.006 + i * 0.003, 0.002),
              glow(0xbdeda5, 1),
            )
            bar.position.set(-0.027 + i * 0.012, 0.025 + i * 0.0015, 0.028)
            this.model.add(bar)
            return bar
          })
        : []
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    scene.add(this.root)
  }

  update(camera: Three.PerspectiveCamera, seconds: number) {
    const phone = this.cue.kind === 'phone'
    const up = galleryFakeEase(seconds / 0.38)
    const down = galleryFakeEase((seconds - (phone ? 2.45 : 1.24)) / 0.47)
    const raised = up * (1 - down)
    const { Vector3 } = this.THREE
    this.root.position.copy(camera.position)
    this.root.quaternion.copy(camera.quaternion)
    this.poseProp(seconds, phone, { raised, down })
    this.root.updateMatrixWorld(true)
    camera.layers.enable(TOUR_HAND_LAYER)
    this.arms.reach(
      'right',
      this.model.localToWorld(new Vector3(phone ? 0.029 : 0.27, -0.1, 0.044)),
    )
    this.arms.pose('right', phone ? 'pistol' : 'book')
    if (this.cue.kind === 'phone') {
      const dial = this.cue.reading
      this.signal.forEach((bar, i) => (bar.visible = seconds > 0.66 + i * 0.13 && dial > i * 20))
      return
    }
    this.arms.reach('left', this.model.localToWorld(new Vector3(-0.27, -0.1, 0.044)))
    this.arms.pose('left', 'book')
  }

  private poseProp(
    seconds: number,
    phone: boolean,
    { raised, down }: { raised: number; down: number },
  ) {
    this.model.position.set(
      phone ? 0.074 : 0.025,
      phone ? -0.63 + raised * 0.52 : -0.75 + raised * 0.47,
      phone ? -0.5 : -0.66,
    )
    this.model.rotation.set(phone ? -0.14 : -0.28 + down * 0.69, -0.08, phone ? -0.09 : -0.06)
    const unpacking = this.cue.kind === 'cloth' && this.cue.unpacking
    const clothSpread = galleryFakeEase(seconds / 0.9)
    this.model.scale.setScalar(
      phone ? 1 : 0.34 + 0.66 * (unpacking ? clothSpread : 1 - clothSpread),
    )
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    this.model.traverse((part) => (part as Three.Mesh).geometry?.dispose())
    this.clothMaterial?.dispose()
  }
}
