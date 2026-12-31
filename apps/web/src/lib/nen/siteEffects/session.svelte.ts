import type { ZoomLevel } from '$lib/state/mapState.svelte'
import { trackHatsuUse } from '$lib/analytics/client'
import { hatsuById, type HatsuProfile } from '../hatsuRegistry'
import { canActivateHatsu } from '../hatsuState'
import type {
  BirdDispatch,
  FloatingCard,
  GuideItem,
  HatsuInteractionContext,
  Point,
  PointDetail,
  ScreenPoint,
  StoredItem,
} from '../hatsuInteractions'
import { createEffectDom } from './dom'

type CaptureZone = { left: number; top: number; width: number; height: number }
type RecordedEvent = { x: number; y: number; label: string }
export type PortalAnchor = {
  x: number
  y: number
  label: string
  url: string
  zoom: ZoomLevel
  tier: string | null
  location: string | null
}

type SessionInputs = Pick<HatsuInteractionContext, 'page' | 'parallelFutureVisible' | 'm'> & {
  profile: HatsuProfile | null
}

/** Raw fields preserve the identity of DOM nodes, catalogue entries and stored targets. */
export class SiteEffectSession implements HatsuInteractionContext {
  private readonly inputs: SessionInputs

  constructor(inputs: SessionInputs) {
    this.inputs = inputs
  }

  get profile() {
    return this.inputs.profile as HatsuProfile
  }
  get page() {
    return this.inputs.page
  }
  get m() {
    return this.inputs.m
  }
  get tribunalCards() {
    return this.m.tokens.tribunalCards
  }
  get parallelFutureVisible() {
    return this.inputs.parallelFutureVisible
  }

  readonly dom = createEffectDom()
  readonly observers = this.dom.observers
  readonly schedule = this.dom.schedule
  readonly remember = this.dom.remember
  readonly restoreElement = this.dom.restoreElement
  readonly applyTransform = this.dom.applyTransform
  readonly moveByRects = this.dom.moveByRects
  readonly bungeeSelected = new Set<HTMLElement>()
  readonly inheritedCharacters = new Set<string>()

  points = $state.raw<Point[]>([])
  cursor = $state.raw({ x: -100, y: -100 })
  userOrigin = $state.raw<{ x: number; y: number } | null>(null)
  sequence = 0
  seconds = $state.raw(0)
  cardIndex = 0
  status = $state.raw('')
  previousId: string | null = null
  bungeeTimer: ReturnType<typeof setTimeout> | null = null
  bungeeFilterActive = $state.raw(false)
  bungeeOrigin: { x: number; y: number } | null = null
  futureTimer: ReturnType<typeof setTimeout> | null = null
  captureTimer: ReturnType<typeof setTimeout> | null = null
  captureZone = $state.raw<CaptureZone | null>(null)
  guardianReplayTimer: ReturnType<typeof setInterval> | null = null
  guardianReplayPoint = $state.raw<RecordedEvent | null>(null)
  recordedEvents: RecordedEvent[] = []
  portalAnchors = $state.raw<PortalAnchor[]>([])
  selectedElements: HTMLElement[] = []
  storedItems = $state.raw<StoredItem[]>([])
  floatingCards = $state.raw<FloatingCard[]>([])
  prophecyLines = $state.raw<string[]>([])
  stolenTarget = $state.raw<HTMLElement | null>(null)
  puppetTarget: HTMLElement | null = null
  puppetExecuting = false
  sensesStage = 0
  windupPower = 0
  infectionLevel = 0
  studyTarget = ''
  studyCount = 0
  trainingTarget: HTMLElement | null = null
  trainingOrigin = { x: 0, y: 0 }
  observerReports = $state.raw<{ label: string; count: number }[]>([])
  birdDispatches = $state.raw<BirdDispatch[]>([])
  capturedTechniques = $state.raw<HatsuProfile[]>([])
  dowsingSignal = 0
  portalCrossings = 0
  guardianShield = 1
  crossGameTarget: HTMLElement | null = null
  guideTitle = $state.raw('')
  guideItems = $state.raw<GuideItem[]>([])
  dialBest: { score: number; item: GuideItem } | null = null
  interactionTracked = false
  restoreStored(item: StoredItem) {
    this.restoreElement(item.element)
    this.storedItems = this.storedItems.filter((candidate) => candidate.id !== item.id)
    this.status = `${item.label} restored from ${item.mode}`
  }

  useStolenControl() {
    if (!this.stolenTarget || this.puppetExecuting) return
    this.puppetExecuting = true
    this.stolenTarget.click()
    this.schedule(() => {
      this.puppetExecuting = false
    }, 0)
  }

  executeSiteTarget(element: HTMLElement) {
    const control = element.matches('a,button,[role="button"],summary')
      ? element
      : element.querySelector<HTMLElement>('a,button,[role="button"],summary')
    if (control) {
      this.puppetExecuting = true
      control.click()
      this.schedule(() => {
        this.puppetExecuting = false
      }, 0)
      return
    }
    const details = element.closest('details') || element.querySelector('details')
    if (details instanceof HTMLDetailsElement) {
      this.remember(details)
      details.open = !details.open
    }
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  guideItemFor(target: HTMLElement, label = this.targetLabel(target)): GuideItem {
    const link =
      target.closest<HTMLAnchorElement>('a') || target.querySelector<HTMLAnchorElement>('a')
    return { id: ++this.sequence, label, element: target, href: link?.href || null }
  }

  followGuide(item: GuideItem) {
    if (!item.element.isConnected) return
    item.element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    item.element.focus({ preventScroll: true })
    this.status = `${this.guideTitle} guided the site to ${item.label}`
  }

  storeElement(element: HTMLElement, label: string, mode: StoredItem['mode']) {
    this.remember(element)
    element.dataset.hatsuStored = mode
    element.style.transition = 'transform .45s ease, opacity .35s ease'
    this.applyTransform(element, 'scale(.04) rotate(-8deg)')
    element.style.opacity = '0'
    element.style.pointerEvents = 'none'
    this.storedItems = [...this.storedItems, { id: ++this.sequence, element, label, mode }]
  }

  /**
   * `data-hatsu-list` carries catalogue ids, which are the same keys the
   * registry is built on. Matching on display names instead used to resolve
   * "Spatial Teleportation" to Chrollo's "Teleport" and to miss Kurton
   * entirely, because catalogue and registry wording diverge.
   */
  profilesFromTarget(target: HTMLElement) {
    const ids = (target.dataset.hatsuList || '').split('|').filter(Boolean)
    return ids.flatMap((id) => {
      const match = canActivateHatsu(id) ? hatsuById(id) : null
      return match ? [match] : []
    })
  }

  targetLabel(target: HTMLElement) {
    return (target.getAttribute('aria-label') || target.textContent || target.tagName)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 34)
  }

  addPoint({ x, y }: ScreenPoint, label: string, extras: PointDetail = {}) {
    if (this.profile && !this.interactionTracked) {
      this.interactionTracked = true
      if (!extras.alert) trackHatsuUse(this.profile.id, this.profile.kind, 'feedback')
    }
    this.points = [...this.points.slice(-7), { x, y, label, id: ++this.sequence, ...extras }]
  }
}
