import type * as Three from 'three'
import type { TourBook } from './hatsu'
import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'
import { ChrolloViewArms, TOUR_HAND_LAYER } from './ChrolloViewArms'
import type { LimbChain } from '@black-whale/scene-kit/tour/humanLimbReach'
import { BOOKMARK_RIBBON } from './apparitions'
import {
  paintSkillHunterCover,
  paintSkillHunterPage,
  SKILL_HUNTER_COVER,
  SKILL_HUNTER_PAPER,
} from './skillHunterArtwork'

type BookMode = 'theft' | 'bookmark'
type Page = NonNullable<TourBook['open']>
type BookState = Pick<TourBook, 'open' | 'bookmark'>

interface Options {
  THREE: typeof Three
  scene: Three.Scene
  glow: HumanFigureBuild['glow']
  nameOf: (page: Page) => string
}

interface BookFrame {
  time: number
  mode: BookMode
  state: BookState
  calm: boolean
  hidden?: boolean
  identity?: string
  stowed?: number
}

const PAGE_WIDTH = 0.212
const PAGE_HEIGHT = 0.312
const COVER_START = 0.53
const OPEN_SECONDS = 1.29
const BOOKMARK_WIDTH = 0.035
const BOOKMARK_HEIGHT = 0.202
const RIBBON_AT_SPINE = 1.08
const RIBBON_CONTACT = 2.12
const TURN_START = 2.57
const TURN_SECONDS = 0.64
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

export interface SkillHunterTrace extends BookState {
  coverOpen: number
  ribbon: 'hidden' | 'in-hand' | 'placed'
  ribbonSlide: number
  turning: boolean
}

export interface HeldSkillHunter {
  book: Three.Group
  hands: readonly [LimbChain, LimbChain]
}

export const skillHunterMode = (kind: HatsuInteractionKind | null): BookMode | null =>
  kind === 'theft' || kind === 'bookmark' ? kind : null

/** Chrollo's held book, rendered in the same scene as the walk. */
export class SkillHunterView {
  private readonly root: Three.Group
  private readonly book: Three.Group
  private readonly cover: Three.Group
  private readonly turningLeaf: Three.Group
  private readonly bookmarkCard: Three.Group
  private arms: ChrolloViewArms
  private identity = 'chrollo-lucilfer'
  private readonly materials: Three.Material[] = []
  private readonly textures = new Map<string, Three.Texture>()
  private readonly leftPage: Three.MeshBasicMaterial
  private readonly rightPage: Three.MeshBasicMaterial
  private readonly leafFront: Three.MeshBasicMaterial
  private readonly leafBack: Three.MeshBasicMaterial
  private mode: BookMode | null = null
  private lastFrame = 0
  private elapsed = 0
  private sinceOpened = 0
  private sincePlaced = -Infinity
  private sinceStolen = -Infinity
  private open: BookState['open'] = null
  private bookmark: BookState['bookmark'] = null
  private visuals: SkillHunterTrace | undefined

  constructor(private readonly options: Options) {
    const { THREE, scene, glow } = options
    this.root = new THREE.Group()
    this.root.name = 'skill-hunter-first-person'
    this.book = new THREE.Group()
    this.book.name = 'skill-hunter-book'
    this.root.add(this.book)
    const leather = this.material(SKILL_HUNTER_COVER)
    const spine = this.material(0x231820)
    const edges = this.material(SKILL_HUNTER_PAPER)
    this.leftPage = this.material(0xffffff)
    this.rightPage = this.material(0xffffff)
    this.leafFront = this.material(0xffffff)
    this.leafBack = this.material(0xffffff)
    this.box(this.book, spine, {
      size: [0.027, PAGE_HEIGHT + 0.024, 0.032],
      position: [0, 0, -0.003],
    })

    this.cover = new THREE.Group()
    this.cover.name = 'skill-hunter-hinged-cover'
    this.book.add(this.cover)
    for (const [sign, side, page] of [
      [-1, this.book, this.leftPage],
      [1, this.cover, this.rightPage],
    ] as const) {
      this.box(side, leather, {
        size: [PAGE_WIDTH + 0.028, PAGE_HEIGHT + 0.026, 0.017],
        position: [sign * (PAGE_WIDTH / 2 + 0.008), 0, -0.03],
      })
      this.box(side, edges, {
        size: [PAGE_WIDTH, PAGE_HEIGHT, 0.029],
        position: [sign * (PAGE_WIDTH / 2 + 0.01), 0, -0.0095],
      })
      this.plane(side, page, [sign * (PAGE_WIDTH / 2 + 0.01), 0.005])
    }
    const outside = this.material(0xffffff)
    outside.map = this.ink('cover')
    this.plane(this.cover, outside, [PAGE_WIDTH / 2 + 0.01, -0.039]).rotation.y = Math.PI

    this.turningLeaf = new THREE.Group()
    this.turningLeaf.name = 'skill-hunter-turning-page'
    this.book.add(this.turningLeaf)
    this.plane(this.turningLeaf, this.leafFront, [PAGE_WIDTH / 2 + 0.01, 0.001])
    this.plane(this.turningLeaf, this.leafBack, [PAGE_WIDTH / 2 + 0.01, -0.001]).rotation.y =
      Math.PI

    this.bookmarkCard = new THREE.Group()
    this.bookmarkCard.name = 'double-face-bookmark'
    this.book.add(this.bookmarkCard)
    const gold = this.material(BOOKMARK_RIBBON)
    this.box(this.bookmarkCard, gold, {
      size: [BOOKMARK_WIDTH, BOOKMARK_HEIGHT, 0.004],
      position: [0, -BOOKMARK_HEIGHT / 2, 0],
    })

    this.arms = new ChrolloViewArms(THREE, this.root, { glow })
    this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    this.root.visible = false
    scene.add(this.root)
  }

  update(
    camera: Three.PerspectiveCamera,
    {
      time,
      mode,
      state,
      calm,
      hidden = false,
      identity = 'chrollo-lucilfer',
      stowed = 0,
    }: BookFrame,
  ) {
    this.setIdentity(identity)
    time = this.animationTime(time)
    this.trackBook(time, mode, state)
    const { lift, coverOpen, pinAge, turning, leafTilt, close, settle, tuck } = this.bookMotion({
      time,
      mode,
      state,
      calm,
      stowed,
    })
    const ribbonPlaced = pinAge >= RIBBON_CONTACT
    const bringingRibbon = pinAge >= 0 && !ribbonPlaced

    this.root.visible = !hidden && stowed < 1
    camera.layers.enable(TOUR_HAND_LAYER)
    this.root.position.copy(camera.position)
    this.root.quaternion.copy(camera.quaternion)
    const widthAtBook = camera.aspect * Math.tan((camera.fov * Math.PI) / 360)
    this.book.scale.setScalar(Math.max(0.55, Math.min(1, widthAtBook / 0.41)))
    this.book.position.set(
      0.047 * settle,
      -0.214 - 0.44 * (1 - lift) - 0.28 * settle * tuck + 0.098 * close - 0.25 * stowed,
      -0.64 - 0.071 * lift + 0.05 * settle + 0.108 * close,
    )
    this.book.rotation.set(
      -0.39 - 0.27 * settle + 0.1 * close - 0.46 * leafTilt,
      0.16 * (1 - coverOpen),
      0.06 * (1 - lift),
    )
    this.cover.rotation.y = -Math.PI * 0.97 * (1 - coverOpen) - 0.065 * coverOpen
    this.posePages(state, {
      turning,
      ribbonPlaced,
      heldPage: mode === 'bookmark' ? state.bookmark : null,
    })

    this.bookmarkCard.visible = bringingRibbon || ribbonPlaced
    const { carry, slide } = this.placeRibbon(pinAge)
    this.root.updateMatrixWorld(true)

    this.poseHands({ pinAge, carry, coverOpen })
    this.visuals = {
      open: state.open,
      bookmark: state.bookmark,
      coverOpen,
      ribbon: ribbonPlaced ? 'placed' : bringingRibbon ? 'in-hand' : 'hidden',
      ribbonSlide: slide,
      turning: this.turningLeaf.visible,
    }
  }

  private animationTime(time: number) {
    // Keep the ribbon landing and the page turn on separate rendered frames
    // even when a software renderer takes longer than the pause between them.
    const delta = time - this.lastFrame
    this.lastFrame = time
    this.elapsed = this.mode === null ? 0 : this.elapsed + Math.min(delta, 0.3)
    return this.elapsed
  }

  private bookMotion({
    time,
    mode,
    state,
    calm,
    stowed,
  }: Pick<BookFrame, 'time' | 'mode' | 'state' | 'calm'> & { stowed: number }) {
    const age = Math.max(0, time - this.sinceOpened)
    const lift = ease(age / 0.39)
    const coverOpen = ease((age - COVER_START) / (OPEN_SECONDS - COVER_START)) * (1 - stowed)
    const pinAge = mode === 'bookmark' && state.bookmark ? time - this.sincePlaced : -Infinity
    const turning = clamp((pinAge - TURN_START) / TURN_SECONDS)
    const leafTilt = calm
      ? 0
      : ease((pinAge - TURN_START + 0.28) / 0.42) *
        (1 - ease((pinAge - TURN_START - TURN_SECONDS + 0.08) / 0.49))
    const close = calm ? 0 : ease(pinAge / 0.4) * (1 - ease((pinAge - TURN_START) / 0.78))
    const placingEnds = this.sincePlaced + TURN_START + TURN_SECONDS
    const lastAction = Math.max(this.sinceOpened, placingEnds - 1.35, this.sinceStolen)
    const settle = ease((time - lastAction - 2.45) / 0.64)
    const tuck = calm ? 0.7 : 1

    return { lift, coverOpen, pinAge, turning, leafTilt, close, settle, tuck }
  }

  private setIdentity(identity: string) {
    if (identity !== this.identity) {
      this.arms.dispose()
      this.identity = identity
      this.arms = new ChrolloViewArms(this.options.THREE, this.root, {
        glow: this.options.glow,
        identity,
      })
      this.root.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    }
  }

  private trackBook(time: number, mode: BookMode, state: BookState) {
    const opening = this.mode === null
    if (opening) this.sinceOpened = time
    if (mode === 'theft' && state.open && state.open !== this.open && !opening)
      this.sinceStolen = time
    if (mode === 'bookmark' && this.bookmarkMoved(state)) {
      this.sincePlaced = Math.max(time, this.sinceOpened + OPEN_SECONDS)
    }
    this.mode = mode
    this.open = state.open
    this.bookmark = state.bookmark
  }

  private bookmarkMoved(state: BookState): boolean {
    return Boolean(
      state.bookmark &&
      (state.bookmark !== this.bookmark || state.open !== this.open || this.mode !== 'bookmark'),
    )
  }

  private posePages(
    state: BookState,
    {
      turning,
      ribbonPlaced,
      heldPage,
    }: { turning: number; ribbonPlaced: boolean; heldPage: Page | null },
  ) {
    this.turningLeaf.visible = turning > 0 && turning < 1
    this.turningLeaf.rotation.y = -Math.PI * (1 - ease(turning))
    this.write(this.leftPage, ribbonPlaced ? heldPage : null)
    this.write(this.rightPage, !heldPage || turning > 0 ? state.open : null)
    this.write(this.leafBack, heldPage)
    this.write(this.leafFront, state.open)
  }

  private placeRibbon(pinAge: number) {
    const carry = ease(pinAge / RIBBON_AT_SPINE)
    const slide = ease((pinAge - RIBBON_AT_SPINE) / (RIBBON_CONTACT - RIBBON_AT_SPINE))
    this.bookmarkCard.position.set(
      0.19 - 0.227 * carry,
      0.019 + 0.105 * carry - 0.15 * slide,
      0.038 + 0.04 * carry - 0.067 * slide,
    )
    this.bookmarkCard.rotation.set(0.36 * (1 - slide), 0, -0.54 * (1 - carry))
    return { carry, slide }
  }

  private poseHands({
    pinAge,
    carry,
    coverOpen,
  }: {
    pinAge: number
    carry: number
    coverOpen: number
  }) {
    this.arms.reach(
      'left',
      this.book.localToWorld(new this.options.THREE.Vector3(-0.19, -0.119, -0.023)),
    )
    const { Vector3 } = this.options.THREE
    const grip = this.cover.localToWorld(new Vector3(0.202, -0.098 - 0.035 * coverOpen, 0.02))
    const leaf = this.turningLeaf.localToWorld(new Vector3(0.166, -0.066, 0.022))
    // Keep the wrist in front of the paper as the fingertips finish the pinch.
    const cardGrip = this.bookmarkCard.localToWorld(
      new Vector3(0.022 + 0.018 * carry, -0.033 - 0.017 * carry, 0.035 + 0.028 * carry),
    )
    const liftFromRibbon = RIBBON_CONTACT + 0.24
    const leaves = ease((pinAge - liftFromRibbon) / (TURN_START - liftFromRibbon))
    const release = ease((pinAge - TURN_START - TURN_SECONDS) / 0.24)
    const takeRibbon = ease(pinAge / 0.18)
    const hand = grip.clone().lerp(cardGrip.lerp(leaf, leaves), takeRibbon).lerp(grip, release)
    this.arms.reach('right', hand)
  }

  trace() {
    return this.visuals
  }

  heldBook(): HeldSkillHunter | null {
    return this.root.visible ? { book: this.book, hands: [this.arms.left, this.arms.right] } : null
  }

  hide() {
    this.root.visible = false
    this.mode = null
    this.open = null
    this.bookmark = null
    this.sincePlaced = -Infinity
    this.sinceStolen = -Infinity
    this.visuals = undefined
  }

  private material(color: number) {
    const material = new this.options.THREE.MeshBasicMaterial({ color })
    this.materials.push(material)
    return material
  }

  private box(
    parent: Three.Group,
    material: Three.Material,
    { size, position }: { size: [number, number, number]; position: [number, number, number] },
  ) {
    const { THREE } = this.options
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
    mesh.position.set(...position)
    parent.add(mesh)
  }

  private plane(parent: Three.Group, material: Three.Material, [x, z]: [number, number]) {
    const { THREE } = this.options
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT), material)
    mesh.position.set(x, 0, z)
    parent.add(mesh)
    return mesh
  }

  private write(material: Three.MeshBasicMaterial, page: Page | null) {
    const texture = this.ink(page ?? '')
    if (material.map === texture) return
    material.map = texture
    material.needsUpdate = true
  }

  private ink(page: Page | 'cover' | '') {
    let texture = this.textures.get(page)
    if (texture) return texture
    const canvas = document.createElement('canvas')
    canvas.width = 384
    canvas.height = 564
    const brush = canvas.getContext('2d')!
    if (page === 'cover') paintSkillHunterCover(brush)
    else paintSkillHunterPage(brush, page ? this.options.nameOf(page) : '', page)
    texture = new this.options.THREE.CanvasTexture(canvas)
    texture.colorSpace = this.options.THREE.SRGBColorSpace
    this.textures.set(page, texture)
    return texture
  }

  dispose() {
    this.root.removeFromParent()
    this.arms.dispose()
    this.root.traverse((part) => {
      const { geometry } = part as Three.Mesh
      geometry?.dispose()
    })
    this.materials.forEach((item) => item.dispose())
    this.textures.forEach((item) => item.dispose())
  }
}
