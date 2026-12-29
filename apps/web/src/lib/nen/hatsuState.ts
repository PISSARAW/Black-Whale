import { get, writable } from 'svelte/store'
import { trackEvent } from '$lib/analytics/client'
import { hatsuById, type HatsuInteractionKind, type HatsuProfile } from './hatsuRegistry.js'

/**
 * All three keys live in sessionStorage so an activation and the penalties it
 * incurs share one lifetime. Keeping the active Hatsu in localStorage let a new
 * tab restore the technique while resetting its Emperor Time debt and its
 * forced Zetsu, which made the cost free.
 */
const ACTIVE_HATSU_KEY = 'black-whale:hatsu'
const EMPEROR_TIME_HOURS_KEY = 'black-whale:emperor-time-hours'
const FORCED_ZETSU_UNTIL_KEY = 'black-whale:forced-zetsu-until'

export const EMPEROR_TIME_LIFE_LIMIT_HOURS = 365 * 24
export const FORCED_ZETSU_DURATION_MS = 5 * 60 * 1000

let readableHatsus: ReadonlySet<string> | null = null

export function setReadableHatsus(ids: readonly string[] | null) {
  readableHatsus = ids && new Set(ids)
  const current = get(activeHatsu)
  if (current && !canActivateHatsu(current.id)) deactivateHatsu()
}

export const canActivateHatsu = (id: string) => readableHatsus === null || readableHatsus.has(id)

export const activeHatsu = writable<HatsuProfile | null>(null)
export const practiceOpen = writable(false)
export const hatsuPanelOpen = writable(false)
// Registered only while the home page owns the interactive voyage dialog.
export const voyageHatsuAction = writable<(() => void) | null>(null)
// A change requested from an exercise returns there when the picker closes.
export const switchingVoyageHatsu = writable(false)
export const emperorTimeLifeHours = writable(0)
export const forcedZetsuUntil = writable(0)
export const parallelFutureVisible = writable(false)
/** Elapsed vision seconds supplied by the Tour simulation. */
export const tourFutureSeconds = writable<number | null>(null)

function writableHatsuSession(): Storage | undefined {
  if (typeof sessionStorage !== 'undefined' && get(tourFutureSeconds) === null)
    return sessionStorage
}

/**
 * A room that only admits some techniques.
 *
 * Most of the site takes any aura: a technique that has nothing to say to a
 * page simply says nothing, and that is honest enough. A few places are not
 * like that — Morena's table is the first — because sitting down there is a
 * commitment, and offering the visitor eighty-odd techniques of which a
 * handful do anything is not a choice, it is a search.
 *
 * So a page may state which kinds still work while it is in charge. The dock
 * greys out the rest, `activateHatsu` refuses them, and the gate carries its
 * own sentence explaining why — the dock is site-wide and must not know what a
 * card table is.
 *
 * It gates *taking a technique up*, not the one already in hand. Walking into
 * a room does not strip a visitor of what they were carrying; it only stops
 * them shopping for something the room was never going to let them use.
 */
export interface HatsuGate {
  equip?: (profile: HatsuProfile) => void
  /** True when a technique of this kind still has something to do here. */
  admits: (kind: HatsuInteractionKind) => boolean
  /** Why the rest do not, in the reader's language, ready to be shown. */
  reason: string
}

export const hatsuGate = writable<HatsuGate | null>(null)

/** Whether the gate currently in force turns this profile away. */
export function hatsuIsBlocked(profile: HatsuProfile, gate: HatsuGate | null = get(hatsuGate)) {
  return gate !== null && !gate.admits(profile.kind)
}

/** Put a gate in force. A page holds one only while it is the page in charge. */
export function openHatsuGate(gate: HatsuGate) {
  hatsuGate.set(gate)
}

/** Take it away again, which every page that opens one owes on the way out. */
export function closeHatsuGate() {
  hatsuGate.set(null)
}

function readSessionNumber(key: string) {
  if (typeof sessionStorage === 'undefined') return 0
  const value = Number(sessionStorage.getItem(key))
  return Number.isFinite(value) && value > 0 ? value : 0
}

export function hydrateHatsuSession() {
  const lifeHours = Math.min(
    readSessionNumber(EMPEROR_TIME_HOURS_KEY),
    EMPEROR_TIME_LIFE_LIMIT_HOURS - 1,
  )
  const zetsuUntil = readSessionNumber(FORCED_ZETSU_UNTIL_KEY)
  emperorTimeLifeHours.set(lifeHours)

  if (zetsuUntil > Date.now()) {
    forcedZetsuUntil.set(zetsuUntil)
    activeHatsu.set(null)
    hatsuPanelOpen.set(false)
    return
  }

  forcedZetsuUntil.set(0)
  writableHatsuSession()?.removeItem(FORCED_ZETSU_UNTIL_KEY)
}

export function refreshForcedZetsu() {
  const until = get(forcedZetsuUntil)
  if (!until || until > Date.now()) return until
  forcedZetsuUntil.set(0)
  writableHatsuSession()?.removeItem(FORCED_ZETSU_UNTIL_KEY)
  return 0
}

const selectionEvents = { link: 'hatsu_select_auto', selection: 'hatsu_select_manual' } as const

function acceptsActivation(profile: HatsuProfile, source: 'selection' | 'link' | 'restore') {
  if (!canActivateHatsu(profile.id) || hatsuById(profile.id)?.kind !== profile.kind) return false
  if (refreshForcedZetsu() <= Date.now()) return true
  if (source !== 'restore')
    trackEvent('hatsu_blocked', { hatsu: profile.id, reason: 'forced-zetsu' })
  hatsuPanelOpen.set(false)
  return false
}

export function activateHatsu(
  profile: HatsuProfile,
  source: 'selection' | 'link' | 'restore' = 'selection',
) {
  if (!acceptsActivation(profile, source)) return false
  // A room that has said which techniques work in it is obeyed here rather
  // than only in the picker: the same activation arrives from a link, from the
  // `black-whale:activate-hatsu` event and from a remembered session, and a
  // rule enforced on one path out of three is not a rule.
  if (hatsuIsBlocked(profile)) {
    if (source !== 'restore')
      trackEvent('hatsu_blocked', { hatsu: profile.id, reason: 'mode-gate' })
    return false
  }
  recordSelection(profile, source)
  parallelFutureVisible.set(profile.id === 'parallel-future')
  activeHatsu.set(profile)
  hatsuPanelOpen.set(false)
  writableHatsuSession()?.setItem(ACTIVE_HATSU_KEY, profile.id)
  return true
}

export function deactivateHatsu() {
  activeHatsu.set(null)
  parallelFutureVisible.set(false)
  writableHatsuSession()?.removeItem(ACTIVE_HATSU_KEY)
}

/**
 * Spend several hours of life at once, and say whether that was the last of it.
 *
 * The walk spends one an on a one-second tick, which is the ability's own rate
 * and the right one for somebody walking through rooms with their eyes open.
 * Morena's table needs the same clock at a table's pace — a hand of seven
 * questions is a long look, and the canon price of that look is years — so it
 * asks for a block at a time rather than calling the tick in a loop and writing
 * to session storage forty times a second.
 *
 * One counter for both, deliberately: the year is the visitor's year, and a
 * page that kept its own would let somebody spend it twice.
 */
export function spendEmperorTimeHours(hours: number) {
  const next = get(emperorTimeLifeHours) + Math.max(0, Math.round(hours))
  if (next < EMPEROR_TIME_LIFE_LIMIT_HOURS) {
    emperorTimeLifeHours.set(next)
    writableHatsuSession()?.setItem(EMPEROR_TIME_HOURS_KEY, String(next))
    return false
  }

  emperorTimeLifeHours.set(0)
  writableHatsuSession()?.setItem(EMPEROR_TIME_HOURS_KEY, '0')
  enterForcedZetsu()
  return true
}

export function consumeEmperorTimeHour() {
  return spendEmperorTimeHours(1)
}

export function enterForcedZetsu() {
  const until = Date.now() + FORCED_ZETSU_DURATION_MS
  forcedZetsuUntil.set(until)
  activeHatsu.set(null)
  parallelFutureVisible.set(false)
  hatsuPanelOpen.set(false)
  writableHatsuSession()?.removeItem(ACTIVE_HATSU_KEY)
  writableHatsuSession()?.setItem(FORCED_ZETSU_UNTIL_KEY, String(until))
}

function recordSelection(profile: HatsuProfile, source: 'link' | 'selection' | 'restore') {
  if (source !== 'restore' && get(tourFutureSeconds) === null)
    trackEvent(selectionEvents[source], {
      hatsu: profile.id,
      kind: profile.kind,
    })
  if (source === 'selection') get(hatsuGate)?.equip?.(profile)
}
