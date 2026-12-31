import { LaplaceTimeline } from '$lib/tour/laplaceTimeline'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { localizeHatsu } from '$lib/i18n/hatsu'
import type { Reach } from '$lib/tour/cast/reach'
import { t } from '$lib/i18n'
import { locale } from '$lib/i18n'
import { theShip } from '$lib/tour/blueprint'
import { describeSpace } from '$lib/tour/describe'
import { TourChromeState } from '$lib/tour/pageChrome.svelte'
import { placeOf, type Naming } from '$lib/tour/search'
import { provenanceClass } from '$lib/tour/pagePresentation'
import { playTourReachSound } from '$lib/tour/reachSound'
import { blindWallReasons, declaredDoorReasons } from '$lib/tour/pageTargets'
import { scarletWashOf } from '$lib/tour/pageWorldTicker'
import { TourHatsuView } from '$lib/tour/pageHatsuView.svelte'
import { TourTargetView } from '$lib/tour/pageTargetView.svelte'
import { TourOverlayView } from '$lib/tour/pageOverlayView.svelte'
import { type TourWorld } from '$lib/tour/hatsu'
import type { Space } from '@black-whale/scene-kit/tour/types'
import { noteFor } from '$lib/tour/pageBodyReadout'
import { NO_CAST, type AddressWords } from '$lib/tour/cast'
import type { BodyReadoutWords } from '$lib/tour/pageBodyReadout'
import { fromStore } from 'svelte/store'
import type { createTourVisit } from './tourVisit.svelte'
interface ReadoutInput {
  ship: ReturnType<typeof theShip>
  chrome: TourChromeState
  cast: typeof NO_CAST
  laplace: LaplaceTimeline
  world: TourWorld
  now: number
  technique: TourHatsuView['technique']
  controlKeys: TourHatsuView['controlKeys']
}
export function createTourReadouts(visit: ReturnType<typeof createTourVisit>, input: ReadoutInput) {
  const { ship, chrome, laplace } = input
  const { nameOf, sourceOf, named, provenanceLabel } = visit
  const language = fromStore(locale)
  const copyStore = fromStore(t)
  const targetView = new TourTargetView({
    ship,
    read: () => ({ technique: input.technique, world: input.world, french: visit.french }),
    nameOf,
    named,
  })
  const targets = $derived(targetView.spaces)
  const onSolids = $derived(targetView.onSolids)
  const targetMode = $derived(targetView.mode)
  const targetName = targetView.name
  const solidTargets = $derived(targetView.solids)
  const mute = $derived(input.world.sealed >= 3)
  const naming = $derived<Naming>({
    nameOf,
    sourceOf,
    insideOf: (room: string) => copyStore.current.tour.insideOf(room),
  })
  const spoken = $derived(
    visit.currentSpace && !mute
      ? describeSpace(ship, named(visit.currentSpace), {
          nameOf,
          placeOf: (space: Space) => placeOf(ship, space, naming),
          size: copyStore.current.tour.room.size,
          exits: copyStore.current.tour.room.exits,
          solids: copyStore.current.tour.room.solids,
          bare: copyStore.current.tour.room.bare,
        })
      : '',
  )
  const planVerb = $derived(copyStore.current.tour.goTo)
  const blindWalls = $derived(chrome.reveal ? blindWallReasons(visit.plan, visit.french) : [])
  const handPlacedDoors = $derived(
    chrome.reveal ? declaredDoorReasons({ plan: visit.plan, ship, french: visit.french }) : [],
  )
  const overlayView = new TourOverlayView({
    read: () => ({
      muted: mute,
      levelName: visit.deck ? nameOf(visit.deck) : nameOf(visit.plan.tier),
      tierName: nameOf(visit.plan.tier),
      insideInterior: visit.insideInterior,
      currentSpace: visit.currentSpace,
      isolatedCopy: Boolean(
        input.world.isolated &&
        !input.world.isolated.occupant &&
        input.world.isolated.spaceId === visit.currentSpace?.id,
      ),
      onSolids,
      aimedAt: visit.aimedAt,
      aimedSolidAt: visit.aimedSolidAt,
      aimedDetailAt: visit.aimedDetailAt,
      color: input.technique?.color ?? null,
      touch: visit.touch,
      engaged: visit.engaged,
      controls: input.controlKeys,
    }),
    labels: () => ({
      insideOf: copyStore.current.tour.insideOf,
      outside: copyStore.current.tour.outside,
      noSource: copyStore.current.tour.noSource,
      copyBadge: copyStore.current.tour.hatsu.copy,
      copySource: copyStore.current.tour.hatsu.copySource,
      aimingSolid: copyStore.current.tour.hatsu.solids.aiming,
      aimingNothingSolid: copyStore.current.tour.hatsu.solids.aimingNothing,
      aimingSpace: copyStore.current.tour.hatsu.aiming,
      aimingNothingSpace: copyStore.current.tour.hatsu.aimingNothing,
      click: copyStore.current.tour.hatsu.keys.click,
      action: (key) => copyStore.current.tour.hatsu.keys.actions[key],
      engaged: copyStore.current.tour.engaged,
      touch: copyStore.current.tour.touch.hint,
      enter: copyStore.current.tour.enter,
    }),
    named,
    nameOf,
    badgeOf: provenanceLabel,
    badgeClassOf: provenanceClass,
    sourceOf,
  })
  /**
   * The words the exchange and the read-out are worded in.
   *
   * Both packs are handed to pure modules as parameters — `cast/address.ts` and
   * `pageBodyReadout.ts` never touch i18n — and both are derived, so a visitor
   * who changes language mid-walk sees the next answer in it.
   */
  const addressWords = $derived<AddressWords>({
    question: (topic) => copyStore.current.tour.address.questions[topic],
    role: copyStore.current.tour.address.role,
    faction: copyStore.current.tour.address.faction,
    since: copyStore.current.tour.address.since,
    step: copyStore.current.tour.address.step,
    route: copyStore.current.tour.address.route,
    category: copyStore.current.tour.address.category,
    techniques: copyStore.current.tour.address.techniques,
    silent: copyStore.current.tour.address.silent,
    capped: copyStore.current.tour.address.capped,
  })
  /**
   * The name a visitor knows a technique by, from the kind the walk files it
   * under. Same lookup the HUD makes for the pages of the book, and for the same
   * reason: what the chain took is an ability, not somebody's copy of one — so
   * the line has to say "Little Eye" where the engine says `scout`.
   */
  const techniqueName = (kind: string) => {
    const profile = HATSU_PROFILES.find((candidate) => candidate.kind === kind)
    return profile ? localizeHatsu(profile, language.current).name : kind
  }
  const bodyWords = $derived<BodyReadoutWords>({
    ...copyStore.current.tour.body,
    refusal: (reason) => copyStore.current.tour.body.refusals[reason],
    tell: (tell) => copyStore.current.tour.body.tells[tell],
    mark: (mark) => copyStore.current.tour.body.marks[mark],
    stolen: (name, technique) => copyStore.current.tour.body.stolen(name, techniqueName(technique)),
    returned: (name, technique) =>
      copyStore.current.tour.body.returned(name, techniqueName(technique)),
  })
  const bodyNameOf = (characterId: string) =>
    input.cast.members.find((member) => member.characterId === characterId)?.name ?? ''
  /**
   * What the last physical cast came to, and until when.
   *
   * Dated rather than cleared by a timer: the page already ticks `now`, and a
   * line that outlived the gesture it reports would sit over the next room.
   */
  const NOTE_MS = 6000
  let note = $state<{ line: string; until: number } | null>(null)
  const bodyNote = $derived(note && note.until > input.now ? note.line : null)
  function announceBodyReach(reach: Reach) {
    const line = noteFor(reach, bodyWords, bodyNameOf)
    if (line) note = { line, until: Date.now() + NOTE_MS }
    playTourReachSound(reach)
    laplace.record(() => playTourReachSound(reach))
  }

  // Emperor Time over the scene: see `scarletWashOf` in `pageWorldTicker`.
  const scarletWash = $derived(
    scarletWashOf(input.world, (hours) =>
      copyStore.current.tour.hatsu.reports.eyesHeld(hours.toLocaleString(language.current)),
    ),
  )
  return {
    get targets() {
      return targets
    },
    get targetMode() {
      return targetMode
    },
    targetName,
    get solidTargets() {
      return solidTargets
    },
    get naming() {
      return naming
    },
    get spoken() {
      return spoken
    },
    get planVerb() {
      return planVerb
    },
    get blindWalls() {
      return blindWalls
    },
    get handPlacedDoors() {
      return handPlacedDoors
    },
    overlayView,
    get addressWords() {
      return addressWords
    },
    techniqueName,
    get bodyWords() {
      return bodyWords
    },
    bodyNameOf,
    NOTE_MS,
    get note() {
      return note
    },
    set note(value) {
      note = value
    },
    get bodyNote() {
      return bodyNote
    },
    announceBodyReach,
    get scarletWash() {
      return scarletWash
    },
  }
}
