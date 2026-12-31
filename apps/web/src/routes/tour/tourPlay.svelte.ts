import { type GrimmelPossession } from '$lib/tour/grimmel'
import { onDestroy, onMount } from 'svelte'
import { page } from '$app/stores'
import { concertWorld, type ConcertPerformance } from '$lib/tour/melodyConcert'
import { activeHatsu } from '$lib/nen/hatsuState'
import {
  endTourVision,
  projectLaplaceNen,
  playLaplaceReport,
  updateLaplaceWorld,
} from '$lib/tour/pageLaplace.svelte'
import { LaplaceTimeline } from '$lib/tour/laplaceTimeline'
import { doubleFacePair } from '$lib/tour/hatsuBook'
import type { GhostwriterCue } from '$lib/tour/LovelyGhostwriterView'
import type { SkillHunterPropCue } from '$lib/tour/SkillHunterPropView'
import { copyReportHint, ghostwriterCueFor, propCueFor } from '$lib/tour/pageReportGestures'
import { t } from '$lib/i18n'
import { locale } from '$lib/i18n'
import { theShip } from '$lib/tour/blueprint'
import { flashFor, type TourFlash } from '$lib/tour/apparitions'
import { TourChromeState } from '$lib/tour/pageChrome.svelte'
import { TourHatsuAudio } from '$lib/tour/pageHatsuAudio.svelte'
import { playTourHatsuSound } from '$lib/tour/hatsuSound'
import { accrueEmperorTime, isTheVisitors, settleEmperorLifespan } from '$lib/tour/emperor'
import { loadTourEmperorHours, saveTourEmperorHours } from '$lib/nen/persistence'
import { TourWorldTicker } from '$lib/tour/pageWorldTicker'
import { TourHatsuSession, type AppliedTourNenTransition } from '$lib/tour/pageHatsuSession.svelte'
import { TourHatsuView } from '$lib/tour/pageHatsuView.svelte'
import { type CastHand } from '$lib/tour/pageCasting'
import { TourCastController } from '$lib/tour/pageCastController'
import { EMPTY_WORLD, TAKES_ORDERS, type TourReport, type TourWorld } from '$lib/tour/hatsu'
import { TourCastView } from '$lib/tour/pageCastView.svelte'
import { TourBodyView } from '$lib/tour/pageBodyView.svelte'
import { NO_CAST } from '$lib/tour/cast'
import { type TourSimulationV1 } from '$lib/tour/simulation/state'
import { loadTourSimulation, saveTourSimulation } from '$lib/tour/simulation/persistence'
import { nenSimulationFor } from '$lib/tour/simulation/nenSession'
import { ensureNenPilotZone } from '$lib/tour/simulation/nenEnvironment'
import {
  ARENA_SECTOR_STORAGE_KEY,
  parseArenaSector,
  type ArenaSectorSnapshot,
} from '$lib/arena/sectorPersistence'
import { safeStorageGet } from '$lib/arena/storage'
import { projectArenaSectorIntoTour } from '$lib/arena/sectorTour'
import { createTourVisit } from './tourVisit.svelte'
import { createTourReadouts } from './tourReadouts.svelte'

import { fromStore } from 'svelte/store'

interface PlayInput {
  ship: ReturnType<typeof theShip>
  chrome: TourChromeState
  readonly cast: typeof NO_CAST
  readonly castView: TourCastView
  readonly bodyView: TourBodyView
}
export function createTourPlay(visit: ReturnType<typeof createTourVisit>, input: PlayInput) {
  const { ship, chrome } = input
  const route = fromStore(page)
  const words = fromStore(t)
  const activeProfile = fromStore(activeHatsu)
  const language = fromStore(locale)
  const laplace = new LaplaceTimeline()
  let inVision = $state(false)
  const hatsuAudio = new TourHatsuAudio()
  let simulation = $state<TourSimulationV1 | null>(null)
  let arenaSector = $state<ArenaSectorSnapshot | null>(null)
  let previousPressure: 'none' | 'ren' | 'on' = 'none'
  let world = $state<TourWorld>({ ...EMPTY_WORLD, emperorLifeHours: loadTourEmperorHours() })
  let concert = $state<ConcertPerformance>({ mode: null, playing: false })
  const sceneWorld = $derived({ ...concertWorld(world, concert), vestiges: input.cast.vestiges })
  hatsuAudio.watch(() => sceneWorld)
  let now = $state(Date.now())
  $effect(() => {
    const i = setInterval(() => {
      now = Date.now()
    }, 100)
    return () => clearInterval(i)
  })
  const isAutopilot = $derived(
    world.body.autopilotUntil !== null && world.body.autopilotUntil > now,
  )
  let report = $state<TourReport | null>(null)
  let flash = $state<(TourFlash & { seq: number }) | null>(null)
  let flashes = 0
  let propCue = $state.raw<SkillHunterPropCue | null>(null)
  let propSequence = 0
  let ghostwriterCue = $state.raw<GhostwriterCue | null>(null)
  function show(shown: TourReport) {
    const seen = flashFor(
      { report: shown, from: visit.position, heading: visit.heading },
      ship,
      world,
    )
    const source = activeProfile.current
    const copyHint = copyReportHint(shown.kind, words.current.tour.hatsu.reports)
    if (copyHint) readouts.note = { line: copyHint, until: Date.now() + readouts.NOTE_MS }
    const nextSequence = () => ++propSequence
    const heldProp = propCueFor(shown, nextSequence)
    if (heldProp) propCue = heldProp
    const ghostwriter = ghostwriterCueFor(
      shown,
      { ship, world, nameOf: visit.nameOf },
      { words: words.current.tour.hatsu.verse, nextSequence },
    )
    if (ghostwriter) ghostwriterCue = ghostwriter
    playLaplaceReport(laplace, () => {
      if (seen) flash = { ...seen, seq: ++flashes }
      playTourHatsuSound(source, shown)
    })
  }
  const worldAccess = { read: () => world, update: (next: TourWorld) => (world = next) }
  function updateWorld(next: TourWorld) {
    // Leaving the technique settles its elapsed cost before replacing the world.
    const settled = settleEmperorLifespan(world, next, Date.now())
    if (world.book.stolenFrom && !settled.book.stolenFrom)
      input.bodyView.releaseDrainedBody(world.book.stolenFrom)
    if (laplace.phase === 'idle' && settled.emperorLifeHours !== world.emperorLifeHours)
      saveTourEmperorHours(settled.emperorLifeHours ?? 0)
    updateLaplaceWorld(laplace, worldAccess, settled)
  }
  const ticker = new TourWorldTicker({
    read: () => ({
      world,
      ship,
      position: visit.position,
      standingIn: visit.currentSpace?.id ?? null,
    }),
    updateWorld,
    updateReport: (next) => (report = next),
    show,
  })
  const hatsuView = new TourHatsuView({
    active: () => activeProfile.current,
    world: () => world,
    locale: () => language.current,
    tuneName: (air) => words.current.tour.hatsu.tunes[air],
  })
  const technique = $derived(hatsuView.technique)
  const grimmelActive = $derived(technique?.kind === 'arrow')
  let grimmelPossession = $state.raw<GrimmelPossession | null>(null)
  let fireGrimmel = $state<(() => void) | null>(null)
  const grimmelBodyName = $derived.by(
    () =>
      input.cast.members.find(
        (member) => member.characterId === grimmelPossession?.body.human?.identity,
      )?.name ??
      (visit.grimmelPractice && grimmelPossession?.body.id === 'cast:balsamilco-might'
        ? 'Balsamilco'
        : undefined),
  )
  const openPages = $derived(hatsuView.openPages)
  const controlKeys = $derived(hatsuView.controlKeys)
  const hands = $derived(hatsuView.hands)
  const tunes = $derived(hatsuView.tunes)
  const twoHanded = $derived(hatsuView.twoHanded)
  const selfCastable = $derived(hatsuView.selfCastable)
  // The second wheel slot changes orders for an existing double, owl or insect.
  // A null label keeps this slot hidden for abilities that only cast.
  const orders = $derived.by(() =>
    !technique || !TAKES_ORDERS.has(technique.kind)
      ? null
      : technique.kind === 'guardian'
        ? words.current.tour.hatsu.double.watch
        : technique.kind === 'surveillance'
          ? words.current.tour.hatsu.owl.watch
          : words.current.tour.hatsu.insect.orders,
  )
  let nextHand = $state<Record<CastHand, 'sun' | 'moon'>>({
    first: 'sun',
    second: 'sun',
    third: 'sun',
  })
  const casting = new TourCastController({
    isVision: () => inVision,
    read: () => ({
      world: { ...world, vestiges: input.cast.vestiges },
      ship,
      activeKind: technique?.kind ?? null,
      pages: openPages,
      hands: nextHand,
      currentSpace: visit.currentSpace,
      aimedAt: visit.aimedAt,
      aimedSolidAt: visit.aimedSolidAt,
      position: visit.position,
      heading: visit.heading,
    }),
    updateWorld,
    updateReport: (next) => (report = next),
    updateHands: (next) => (nextHand = next),
    show,
    goToSpace: visit.goToSpace,
    vowRules: (subjectId) => {
      const subjectName =
        subjectId === 'self'
          ? words.current.tour.hatsu.vow.self
          : visit.nameOf(ship.spaces.get(subjectId)!)
      return [
        words.current.tour.hatsu.vow.ruleA(subjectName),
        words.current.tour.hatsu.vow.ruleB(subjectName),
      ]
    },
  })
  const simulationAccess = {
    readSimulation: () => simulation,
    writeSimulation: (next: TourSimulationV1) => (simulation = next),
  }
  const projectNen = (applied: AppliedTourNenTransition) =>
    projectLaplaceNen(
      laplace,
      {
        ...simulationAccess,
        cast: input.castView,
        position: visit.position,
        spaceId: visit.currentSpace?.id ?? null,
        previousPressure,
        writePressure: (next) => (previousPressure = next),
        note: (cause) => hatsuSession.note(cause),
      },
      applied,
    )
  const hatsuSession = new TourHatsuSession({
    isVision: () => inVision,
    readActivation: () => ({
      ship,
      activeKind: technique?.kind ?? null,
      hasAura: Boolean(activeProfile.current),
      position: visit.position,
      spaceId: visit.currentSpace?.id ?? null,
      bookPair: doubleFacePair(route.current.url.searchParams.get('double-face')),
    }),
    read: () => ({
      world,
      ship,
      activeKind: technique?.kind ?? null,
      hasAura: Boolean(activeProfile.current),
      position: visit.position,
      spaceId: visit.currentSpace?.id ?? null,
    }),
    updateWorld,
    updateReport: (next) => (report = next),
    resetHands: () => (nextHand = { first: 'sun', second: 'sun', third: 'sun' }),
    show,
    goToSpace: (spaceId) => {
      const space = ship.spaces.get(spaceId)
      if (space) visit.goToSpace(space)
    },
    reboundText: () => words.current.tour.hatsu.reports.snakesRebound,
    vowText: (subjectId) =>
      subjectId === 'self'
        ? words.current.tour.hatsu.reports.vowBroken(words.current.tour.hatsu.vow.self)
        : words.current.tour.hatsu.reports.vowBroken(visit.nameOf(ship.spaces.get(subjectId)!)),
    onNenApplied: projectNen,
  })
  hatsuSession.watchActivation()
  onMount(() => {
    simulation = nenSimulationFor({
      mode: visit.tourMode,
      stored: loadTourSimulation(localStorage),
      spaceId: visit.currentSpace?.id,
    })
    if (!simulation) return
    arenaSector = parseArenaSector(safeStorageGet(localStorage, ARENA_SECTOR_STORAGE_KEY))
    world = projectArenaSectorIntoTour(world, arenaSector)
    simulation = ensureNenPilotZone(simulation)
    hatsuSession.nen = simulation.player.nen
    hatsuSession.reserve = simulation.player.aura
    previousPressure = hatsuSession.nen.on ? 'on' : hatsuSession.nen.mode === 'ren' ? 'ren' : 'none'
  })
  $effect(() => {
    if (typeof localStorage !== 'undefined' && simulation && !inVision)
      saveTourSimulation(localStorage, simulation)
  })
  const saveEmperorBeforeLeaving = () => {
    if (laplace.phase === 'idle' && isTheVisitors(world.scarlet))
      saveTourEmperorHours(accrueEmperorTime(world, Date.now()).emperorLifeHours ?? 0)
  }
  onMount(() => {
    window.addEventListener('pagehide', saveEmperorBeforeLeaving)
    return () => window.removeEventListener('pagehide', saveEmperorBeforeLeaving)
  })
  onDestroy(() => {
    if (inVision) endTourVision()
    saveEmperorBeforeLeaving()
    hatsuSession.dispose()
    hatsuAudio.dispose()
  })
  const activeKind = $derived(technique?.kind ?? null)
  const readouts = createTourReadouts(visit, {
    ship,
    chrome,
    laplace,
    get cast() {
      return input.cast
    },
    get world() {
      return world
    },
    get now() {
      return now
    },
    get technique() {
      return technique
    },
    get controlKeys() {
      return controlKeys
    },
  })
  return {
    visit,
    ship,
    get cast() {
      return input.cast
    },
    laplace,
    get inVision() {
      return inVision
    },
    set inVision(value) {
      inVision = value
    },
    get simulation() {
      return simulation
    },
    set simulation(value) {
      simulation = value
    },
    get arenaSector() {
      return arenaSector
    },
    get previousPressure() {
      return previousPressure
    },
    set previousPressure(value) {
      previousPressure = value
    },
    get world() {
      return world
    },
    set world(value) {
      world = value
    },
    get concert() {
      return concert
    },
    set concert(value) {
      concert = value
    },
    get sceneWorld() {
      return sceneWorld
    },
    get isAutopilot() {
      return isAutopilot
    },
    get report() {
      return report
    },
    set report(value) {
      report = value
    },
    get flash() {
      return flash
    },
    set flash(value) {
      flash = value
    },
    get propCue() {
      return propCue
    },
    get ghostwriterCue() {
      return ghostwriterCue
    },
    show,
    updateWorld,
    ticker,
    get technique() {
      return technique
    },
    get grimmelActive() {
      return grimmelActive
    },
    get grimmelPossession() {
      return grimmelPossession
    },
    set grimmelPossession(value) {
      grimmelPossession = value
    },
    get fireGrimmel() {
      return fireGrimmel
    },
    set fireGrimmel(value) {
      fireGrimmel = value
    },
    get grimmelBodyName() {
      return grimmelBodyName
    },
    get openPages() {
      return openPages
    },
    get hands() {
      return hands
    },
    get tunes() {
      return tunes
    },
    get twoHanded() {
      return twoHanded
    },
    get selfCastable() {
      return selfCastable
    },
    get orders() {
      return orders
    },
    get nextHand() {
      return nextHand
    },
    set nextHand(value) {
      nextHand = value
    },
    casting,
    simulationAccess,
    hatsuSession,
    get activeKind() {
      return activeKind
    },
    readouts,
  }
}
