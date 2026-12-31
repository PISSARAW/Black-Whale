import type { Page } from '@sveltejs/kit'
import type { HatsuInteractionKind, HatsuProfile } from '../hatsuRegistry.js'
import type { HatsuStatusMessages } from '$lib/i18n/hatsuStatus'

/** Where on the screen a readout is pinned, in client coordinates. */
export type ScreenPoint = {
  x: number
  y: number
}

/** What a readout says beyond its label: a warning, and lines under it. */
export type PointDetail = {
  alert?: boolean
  details?: string[]
  flareRadius?: number
}

export type Point = ScreenPoint &
  PointDetail & {
    label: string
    id: number
  }
export type StoredItem = {
  id: number
  element: HTMLElement
  label: string
  mode: 'cloth' | 'space' | 'vacuum' | 'relay'
}
export type FloatingCard = {
  id: number
  x: number
  y: number
  label: string
  kind: 'projection'
  href?: string | null
}
export type BirdDispatch = { id: number; label: string; href: string | null }
export type GuideItem = { id: number; label: string; element: HTMLElement; href: string | null }

/**
 * Everything a Hatsu interaction is allowed to touch.
 *
 * The component keeps owning the state: it hands over accessors whose setters
 * assign to its own `let` bindings, so the assignment still happens inside the
 * component and Svelte's legacy reactivity keeps seeing it. Mutating a plain
 * object here instead would leave the template frozen.
 */
export interface HatsuInteractionContext {
  /** The technique being run; branches read its id to exclude it from a steal. */
  profile: HatsuProfile
  /** Snapshot of the `page` store, which cannot be auto-subscribed outside a component. */
  page: Page
  /** What the technique says while it runs, in the visitor's language. */
  m: HatsuStatusMessages
  parallelFutureVisible: boolean

  status: string
  points: Point[]
  sequence: number
  cardIndex: number
  selectedElements: HTMLElement[]
  floatingCards: FloatingCard[]
  prophecyLines: string[]
  stolenTarget: HTMLElement | null
  puppetTarget: HTMLElement | null
  puppetExecuting: boolean
  sensesStage: number
  windupPower: number
  infectionLevel: number
  studyTarget: string
  studyCount: number
  trainingTarget: HTMLElement | null
  trainingOrigin: { x: number; y: number }
  observerReports: { label: string; count: number }[]
  birdDispatches: BirdDispatch[]
  capturedTechniques: HatsuProfile[]
  dowsingSignal: number
  crossGameTarget: HTMLElement | null
  guideTitle: string
  guideItems: GuideItem[]
  dialBest: { score: number; item: GuideItem } | null

  readonly cursor: { x: number; y: number }
  readonly storedItems: StoredItem[]
  readonly observers: MutationObserver[]
  readonly tribunalCards: string[]

  remember: (element: HTMLElement) => HTMLElement
  restoreElement: (element: HTMLElement) => void
  addPoint: (at: ScreenPoint, label: string, extra?: PointDetail) => void
  targetLabel: (target: HTMLElement) => string
  applyTransform: (element: HTMLElement, transform: string) => void
  guideItemFor: (target: HTMLElement, label?: string) => GuideItem
  executeSiteTarget: (element: HTMLElement) => void
  schedule: (callback: () => void, delay: number) => void
  storeElement: (element: HTMLElement, label: string, mode: StoredItem['mode']) => void
  profilesFromTarget: (target: HTMLElement) => HatsuProfile[]
  moveByRects: (first: HTMLElement, second: HTMLElement) => void
  followGuide: (item: GuideItem) => void
}

export interface HatsuInteractionArgs {
  event: MouseEvent
  target: HTMLElement
  x: number
  y: number
  label: string
}

/**
 * Returns true when the technique consumed the click. Returning false lets the
 * caller fall through to the page's own behaviour.
 */
export type HatsuInteractionHandler<
  K extends keyof HatsuInteractionContext = keyof HatsuInteractionContext,
> = (ctx: Pick<HatsuInteractionContext, K>, args: HatsuInteractionArgs) => boolean

/**
 * Kinds whose interaction is not a plain per-click effect and stays in the
 * component: they own timers, portals or a recording loop that spans clicks.
 */
export const HATSU_KINDS_HANDLED_IN_COMPONENT = new Set<HatsuInteractionKind>([
  'arrow',
  'capture',
  // Combo Master, and the clearest case on this list: its canonical
  // manifestation *is* an interface. The console is conjured, it keeps a
  // counter across clicks and across days, and its menus are the ability —
  // there is no per-click effect to hand to the table above.
  'decipher',
  'elastic',
  'guardian',
  'inherit',
  'portal',
])

/** Marks every Gallery Fake replica so the cleanup pass can sweep them away. */
export const GALLERY_FAKE_CLASS = 'hatsu-gallery-fake'

/**
 * Freeze the rendered appearance of the clicked node onto its copy.
 *
 * Only the root needs this: the copy is re-parented to `body`, so it loses the
 * cascade it was inheriting from — font, colour, background. Everything below
 * it keeps its own classes and goes on matching its own rules inside the copied
 * subtree, so walking the descendants would buy almost nothing and cost a full
 * style read per node. On a section with a few hundred children that read is
 * the difference between the copy appearing at once and the page hanging on the
 * click, which is the whole point of a technique that fires on a click.
 */
function freezeComputedStyle(source: Element, copy: HTMLElement) {
  const computed = getComputedStyle(source)
  let declarations = ''
  for (const property of computed)
    declarations += `${property}:${computed.getPropertyValue(property)};`
  copy.style.cssText = declarations
}

/**
 * Where the copy lands. Kortopi holds his copies next to what he copied, and a
 * duplicate stacked on the original would be invisible: the reader has to be
 * able to see that there are now two of the object. Beside it when the viewport
 * has the room, under it otherwise.
 */
function galleryFakeOffset(rect: DOMRect) {
  const gap = 12
  if (rect.right + gap + rect.width <= innerWidth) return { dx: rect.width + gap, dy: 0 }
  if (rect.left - gap - rect.width >= 0) return { dx: -(rect.width + gap), dy: 0 }
  return { dx: 0, dy: rect.height + gap }
}

/**
 * Build the perfect-looking inert duplicate: a real copy of the clicked node,
 * laid beside the original. It looks like the object and swallows the clicks
 * aimed at it, but every control inside it is dead — the copy has the shape and
 * none of the powers.
 */
export function buildGalleryFake(target: HTMLElement): HTMLElement | null {
  const rect = target.getBoundingClientRect()
  if (!rect.width || !rect.height) return null

  const { dx, dy } = galleryFakeOffset(rect)
  const replica = target.cloneNode(true) as HTMLElement
  freezeComputedStyle(target, replica)
  // Attribute writes only, on a subtree that is not in the document yet: no
  // style is read here, so this stays cheap however deep the copy runs.
  for (const copy of [replica, ...replica.querySelectorAll<HTMLElement>('*')]) {
    copy.removeAttribute('id')
    copy.setAttribute('tabindex', '-1')
    if (copy instanceof HTMLAnchorElement) copy.removeAttribute('href')
    if ('disabled' in copy) (copy as HTMLButtonElement).disabled = true
  }

  replica.classList.add(GALLERY_FAKE_CLASS)
  replica.setAttribute('aria-hidden', 'true')
  replica.dataset.hatsuFake = 'gallery-fake'
  // Document coordinates, so the copy stays glued to the page on scroll.
  replica.style.setProperty('position', 'absolute', 'important')
  replica.style.setProperty('left', `${rect.left + scrollX + dx}px`, 'important')
  replica.style.setProperty('top', `${rect.top + scrollY + dy}px`, 'important')
  replica.style.setProperty('width', `${rect.width}px`, 'important')
  replica.style.setProperty('height', `${rect.height}px`, 'important')
  replica.style.setProperty('margin', '0', 'important')
  // Above the page it sits on, below the technique's own overlay.
  replica.style.setProperty('z-index', '60', 'important')
  replica.style.setProperty('pointer-events', 'auto', 'important')
  // Not `!important`: the peel-off animation has to be able to drive it.
  replica.style.setProperty('transform', 'none')
  // The animation starts the copy on top of the original and slides it out.
  replica.style.setProperty('--gallery-fake-dx', `${-dx}px`)
  replica.style.setProperty('--gallery-fake-dy', `${-dy}px`)
  return replica
}

/** Everything a technique can seal, hand back, or count as a control. */
const CONTROL_SELECTOR = 'a,button,input,select,textarea'

export const RESTRICTED_SELECTOR = '[hidden],[disabled],[aria-disabled="true"],[aria-hidden="true"]'

export const controlsOf = (element: HTMLElement) =>
  Array.from(element.querySelectorAll<HTMLElement>(CONTROL_SELECTOR))

export const isRestricted = (element: HTMLElement) =>
  element.hidden ||
  ('disabled' in element && (element as HTMLButtonElement).disabled) ||
  element.getAttribute('aria-disabled') === 'true' ||
  element.getAttribute('aria-hidden') === 'true'

/**
 * Hands a sealed control back to the page. Several techniques restore things,
 * so the *mechanism* is shared here on purpose; what differs between them is
 * which element they are allowed to reach and what it costs, not this.
 */
export const liftRestriction = (element: HTMLElement) => {
  element.hidden = false
  element.removeAttribute('aria-disabled')
  element.removeAttribute('aria-hidden')
  if ('disabled' in element) (element as HTMLButtonElement).disabled = false
  element.style.pointerEvents = 'auto'
  element.style.opacity = '1'
}

/** Per-element counter kept in the DOM so it survives across clicks. */
export const counterOn = (element: HTMLElement, step = 1) => {
  const next = Number(element.dataset.hatsuLevel || 0) + step
  element.dataset.hatsuLevel = String(next)
  return next
}

/** Centre-to-centre pixels, for the techniques whose canon range is real. */
export const distanceBetween = (first: HTMLElement, second: HTMLElement) => {
  const a = first.getBoundingClientRect()
  const b = second.getBoundingClientRect()
  return Math.hypot(
    a.left + a.width / 2 - b.left - b.width / 2,
    a.top + a.height / 2 - b.top - b.height / 2,
  )
}

/**
 * The other passengers of a marker's own camp, on the map as it stands.
 *
 * The map tags every marker with the faction chips it belongs to, so "among its
 * own" can be read off the page instead of guessed. A passenger with no chip at
 * all falls back to the rest of the manifest — a curse still has to land on
 * somebody.
 */
export function kinOf(target: HTMLElement) {
  const own = (target.dataset.hatsuFactions || '').split('|').filter(Boolean)
  const manifest = Array.from(
    document.querySelectorAll<HTMLElement>('[data-hatsu-character]'),
  ).filter((candidate) => candidate !== target && !target.contains(candidate))
  if (!own.length) return manifest
  const kin = manifest.filter((candidate) =>
    (candidate.dataset.hatsuFactions || '')
      .split('|')
      .some((faction) => faction && own.includes(faction)),
  )
  return kin.length ? kin : manifest
}

/**
 * Whether a technique made this. Little Eye refuses conjured creatures, Blinky
 * refuses Nen outright, Voconte's door will not move it and Double Machine Gun
 * tears through it — so they all need the same question answered.
 */
export const isNenMade = (element: HTMLElement) =>
  Boolean(element.dataset.hatsuConjured) ||
  Array.from(element.classList).some((name) => name.startsWith('hatsu-'))

/** Little Eye tops out at a hamster; this is that hamster, in pixels². */
export const SMALL_HOST_AREA = 26000

/**
 * Marks what Pain Packer has packed away. It is a class rather than a counter
 * held in the technique's state because the two halves of Feitan's kit are cast
 * separately: Rising Sun has to be able to read what the armour stored, and the
 * page is the only thing both of them see.
 */
export const PAIN_PACKER_CLASS = 'hatsu-pain-packer'

export const packedHits = () =>
  Array.from(document.querySelectorAll<HTMLElement>(`.${PAIN_PACKER_CLASS}`))

/**
 * How many heads Order Stamp's 人 can be on at once.
 *
 * The walk keeps a count of its own under the same figure — see `STAMP_LIMIT`
 * in `$lib/tour/hatsu` — because nothing pure may reach into this file, which
 * is a page's worth of DOM from end to end.
 */
export const STAMP_LIMIT = 20

/** Zazan's radius came from the damage taken first; so does this one, in pixels. */
export const SUN_FLARE_BASE_RADIUS = 140
export const SUN_FLARE_RADIUS_PER_HIT = 90
