import { onMount, tick } from 'svelte'
import { cityAccess, type CityDestination, type CityPose } from './cityMap'
import {
  emptyContestRewards,
  readAntokibaSave,
  writeAntokibaSave,
  type AntokibaStage,
} from './antokibaSave'
import { readCardList, type CardListReading } from './cardList'
import { advanceContact, type ContactAction, type ContactSession } from './contact'
import { provideContestCheckpoint, type CheckpointData } from './contestCheckpoint'
import {
  isCalendarContest,
  islandPlace,
  opponents,
  waypoints,
  type CalendarContest,
  type Gesture,
  type PlayableContest,
} from './course'
import type { DemoPlayerId } from './demoPlayers'
import { traceView } from './traceSpell'
import {
  discoveryResultKeys,
  emptyDiscoveryProgress,
  readDiscoveryProgress,
} from './discoveryProgress'
import {
  accompanimentSpellId,
  contactSpellId,
  departureSpellId,
  drawSpellPack,
  discoverySpells,
  listSpellId,
  recycleSpellId,
  returnSpellId,
  type DiscoverySpellId,
  type SpellId,
} from './masadora'
import {
  accompanimentDestinations,
  canDepart,
  magneticDestinations,
  teleportDestinations,
  type TeleportArrival,
  type TeleportDestination,
} from './teleport'

function walkDestination(stage: AntokibaStage) {
  if (stage === 'masadoraTrail') return { name: 'Masadora', limit: waypoints.masadora }
  if (stage === 'plain') return { name: 'Antokiba', limit: waypoints.town }
  return { name: 'la place du tournoi', limit: waypoints.square }
}

export function createIslandGame() {
  let stage = $state<AntokibaStage>('eta')
  let distance = $state(0)
  let city = $state.raw<CityPose | null>(null)
  let ready = $state(false)
  let bookOpen = $state(false)
  let practicedGain = $state(false)
  let contestRewards = $state({ ...emptyContestRewards })
  let contestProgress = $state.raw<CheckpointData | null>(null)
  let saveReady = $state(false)
  let swordOwned = $state(false)
  let spells = $state.raw<SpellId[]>([])
  let spellPackBought = $state(false)
  let travellingWithGon = $state(false)
  let contact = $state.raw<ContactSession | null>(null)
  let discoveryProgress = $state({ ...emptyDiscoveryProgress })
  let cardListReading = $state.raw<CardListReading | null>(null)
  let paladinNecklaceMaterialized = $state(false)
  let round = $state(0)
  let watched = $state(false)
  let played = $state<Gesture | null>(null)
  let walkButton = $state<HTMLButtonElement>()
  let panel: HTMLElement
  const onMasadoraTrail = $derived(stage === 'masadoraTrail')
  const inMasadora = $derived(onMasadoraTrail || stage === 'masadoraShop')
  const destination = $derived(walkDestination(stage))
  const walkTarget = $derived(destination.name)
  const limit = $derived(destination.limit)
  const walking = $derived(!bookOpen && (stage === 'plain' || stage === 'town' || onMasadoraTrail))
  const playingCalendarContest = $derived(isCalendarContest(stage))
  const saveDistance = $derived(Math.floor(distance))
  const reached = $derived(distance >= limit)
  const place = $derived(islandPlace(distance))
  const gonPosition = $derived(travellingWithGon ? distance : discoveryProgress.gonLastPosition)
  const trace = $derived(traceView(distance, gonPosition, discoveryProgress.traceTarget))
  const magnetic = $derived(magneticDestinations(stage, distance, gonPosition))
  const discoveryOffers = $derived(
    spellPackBought
      ? discoverySpells.filter(
          (spell) => !discoveryProgress[discoveryResultKeys[spell]] && !spells.includes(spell),
        )
      : [],
  )
  const canReturnFromMasadora = $derived(inMasadora && place === 'Masadora')
  const companionDestinations = $derived(
    swordOwned ? accompanimentDestinations(stage, distance) : [],
  )
  const canUseDeparture = $derived(!discoveryProgress.departureUsed && canDepart(stage, distance))

  provideContestCheckpoint({
    read: () => contestProgress,
    write: (contest, data) => {
      if (stage === contest) contestProgress = data
    },
  })

  onMount(() => {
    const saved = readAntokibaSave()
    if (saved) {
      stage = saved.stage
      distance = saved.distance
      city = saved.city
      bookOpen = saved.bookOpen
      practicedGain = saved.practicedGain
      contestRewards = saved.rewards
      swordOwned = saved.swordOwned
      spells = saved.spells
      spellPackBought = saved.spellPackBought
      travellingWithGon = saved.travellingWithGon
      contact = saved.contact
      cardListReading = saved.cardListReading
      discoveryProgress = readDiscoveryProgress(saved)
      paladinNecklaceMaterialized = saved.paladinNecklaceMaterialized
      round = saved.round
      watched = saved.watched
      played = saved.played
      contestProgress = saved.contestProgress
    }

    saveReady = true
    const saveOnExit = () => persistProgress(distance)
    window.addEventListener('pagehide', saveOnExit)
    return () => window.removeEventListener('pagehide', saveOnExit)
  })

  $effect(() => {
    if (saveReady) persistProgress(saveDistance)
  })

  function persistProgress(at: number) {
    writeAntokibaSave({
      stage,
      distance: at,
      city,
      bookOpen,
      practicedGain,
      rewards: contestRewards,
      swordOwned,
      spells,
      spellPackBought,
      travellingWithGon,
      contact,
      cardListReading,
      ...discoveryProgress,
      paladinNecklaceMaterialized,
      round,
      watched,
      played,
      contestProgress,
    })
  }

  async function focusPanel(reveal = false) {
    await tick()
    panel?.focus({ preventScroll: !reveal })
  }

  function showBook() {
    bookOpen = true
    void focusPanel()
  }

  async function leaveBook() {
    bookOpen = false
    if (stage === 'eta') stage = 'plain'
    await tick()
    if (walking && !reached) walkButton?.focus({ preventScroll: true })
    else void focusPanel()
  }

  function walkTo(position: number) {
    const arriving = !reached && position === limit
    distance = position
    if (!arriving) return
    city = cityAccess(stage, position)
    if (!city) void focusPanel()
  }

  function visitCity(destination: CityDestination) {
    city = null
    if (destination === 'notice') returnToNotice()
    if (destination === 'trail') startMasadoraTrail()
    if (destination === 'shop') enterSpellShop()
    if (destination === 'tournament') {
      distance = waypoints.square
      stage = 'town'
      void focusPanel(true)
    }
  }

  function startSeptemberTournament() {
    discoveryProgress.gonLastPosition = waypoints.square
    distance = waypoints.square
    round = 0
    watched = false
    played = null
    stage = 'tournament'
    void focusPanel(true)
  }

  function startCalendarContest(contest: PlayableContest) {
    if (contest === 'september') {
      startSeptemberTournament()
      return
    }

    contestProgress = null
    stage = contest
    void focusPanel(true)
  }

  function returnToNotice() {
    contestProgress = null
    distance = waypoints.town
    stage = 'plain'
    void focusPanel(true)
  }

  function useReturnSpell() {
    if (canReturnFromMasadora) teleportWithSpell(returnSpellId, teleportDestinations.Antokiba)
  }

  function useAccompaniment(destination: TeleportDestination) {
    if (companionDestinations.includes(destination))
      teleportWithSpell(accompanimentSpellId, teleportDestinations[destination])
  }

  function teleportWithSpell(spell: SpellId, arrival?: TeleportArrival, target?: DemoPlayerId) {
    if (!arrival || !bookOpen || !spells.includes(spell)) return

    spells = spells.filter((id) => id !== spell)
    if (travellingWithGon) discoveryProgress.gonLastPosition = distance
    travellingWithGon = spell === accompanimentSpellId
    if (spell === departureSpellId) discoveryProgress.departureUsed = true
    if (target) discoveryProgress.magneticTarget = target
    bookOpen = false
    contestProgress = null
    city = null
    stage = arrival.stage
    distance = arrival.distance
    persistProgress(distance)
    void focusPanel(true)
  }

  function handleContact(action: ContactAction) {
    if (!bookOpen || !swordOwned) return
    if (action === 'connect' && !spells.includes(contactSpellId)) return
    const next = advanceContact(contact, action)
    if (next === contact) return

    if (action === 'connect') spells = spells.filter((id) => id !== contactSpellId)
    contact = next
    persistProgress(distance)
  }

  function changeNecklaceForm(action: 'gain' | 'recycle') {
    if (!bookOpen || !contestRewards.january) return
    if (action === 'gain') {
      paladinNecklaceMaterialized = true
    } else {
      if (!paladinNecklaceMaterialized || !spells.includes(recycleSpellId)) return
      spells = spells.filter((id) => id !== recycleSpellId)
      paladinNecklaceMaterialized = false
    }
    persistProgress(distance)
  }

  function useListSpell(contest: PlayableContest) {
    if (!bookOpen || cardListReading || !spells.includes(listSpellId)) return
    cardListReading = readCardList(contest, {
      rewards: contestRewards,
      swordOwned,
      paladinNecklaceMaterialized,
    })
    spells = spells.filter((id) => id !== listSpellId)
    persistProgress(distance)
  }

  function claimDiscoverySpell(spell: DiscoverySpellId) {
    if (stage !== 'masadoraShop' || !discoveryOffers.includes(spell)) return
    spells = [...spells, spell]
    persistProgress(distance)
    void focusPanel()
  }

  function useDiscoverySpell<Spell extends DiscoverySpellId>(
    spell: Spell,
    resolve: () => (typeof discoveryProgress)[(typeof discoveryResultKeys)[Spell]],
  ) {
    const key = discoveryResultKeys[spell]
    if (!bookOpen || discoveryProgress[key] || !spells.includes(spell)) return
    const result = resolve()
    if (!result) return
    discoveryProgress[key] = result
    spells = spells.filter((id) => id !== spell)
    persistProgress(distance)
  }

  function startMasadoraTrail() {
    distance = waypoints.square
    stage = 'masadoraTrail'
    void focusPanel(true)
  }

  function enterSpellShop() {
    stage = 'masadoraShop'
    void focusPanel()
  }

  function buySpellPack() {
    if (spellPackBought) return
    spells = drawSpellPack()
    spellPackBought = true
    void focusPanel()
  }

  function showContestReward() {
    contestProgress = null
    stage = 'plain'
    bookOpen = true
    void focusPanel(true)
  }

  function nextRound(won: boolean) {
    if (won && round === opponents.length - 1) stage = 'prize'
    else if (won) round += 1
    played = null
    watched = false
    void focusPanel()
  }

  function restart() {
    stage = 'eta'
    city = null
    distance = 0
    bookOpen = false
    practicedGain = false
    contestRewards = { ...emptyContestRewards }
    contestProgress = null
    swordOwned = false
    spells = []
    spellPackBought = false
    travellingWithGon = false
    contact = null
    cardListReading = null
    discoveryProgress = { ...emptyDiscoveryProgress }
    paladinNecklaceMaterialized = false
    round = 0
    watched = false
    played = null
    void focusPanel()
  }

  function collectSword() {
    swordOwned = true
    stage = 'complete'
    showBook()
  }

  function explore(pose: CityPose) {
    city = pose
  }
  function leaveCity() {
    city = null
  }
  function moveInCity(pose: CityPose, immediate = false) {
    if (!city) return
    city = pose
    if (immediate) persistProgress(distance)
  }
  function readyScene() {
    ready = true
  }
  function practice() {
    practicedGain = true
  }
  function followToTournament() {
    stage = 'town'
    void focusPanel()
  }
  function watchHand() {
    watched = true
    void focusPanel()
  }
  function playGesture(gesture: Gesture) {
    played = gesture
    void focusPanel()
  }
  function winCalendar(contest: CalendarContest) {
    contestRewards[contest] = true
  }

  const view = $derived({
    stage,
    distance,
    city,
    ready,
    bookOpen,
    practicedGain,
    contestRewards,
    swordOwned,
    spells,
    spellPackBought,
    travellingWithGon,
    contact,
    discoveryProgress,
    cardListReading,
    paladinNecklaceMaterialized,
    round,
    watched,
    played,
    onMasadoraTrail,
    inMasadora,
    walkTarget,
    limit,
    walking,
    playingCalendarContest,
    reached,
    place,
    trace,
    magnetic,
    discoveryOffers,
    canReturnFromMasadora,
    companionDestinations,
    canUseDeparture,
  })

  return {
    get view() {
      return view
    },
    get panel() {
      return panel
    },
    get walkButton() {
      return walkButton
    },
    set panel(value: HTMLElement) {
      panel = value
    },
    set walkButton(value: HTMLButtonElement | undefined) {
      walkButton = value
    },
    focusPanel,
    explore,
    leaveCity,
    moveInCity,
    readyScene,
    practice,
    followToTournament,
    watchHand,
    playGesture,
    winCalendar,
    showBook,
    leaveBook,
    walkTo,
    visitCity,
    startSeptemberTournament,
    startCalendarContest,
    returnToNotice,
    useReturnSpell,
    useAccompaniment,
    teleportWithSpell,
    handleContact,
    changeNecklaceForm,
    useListSpell,
    claimDiscoverySpell,
    useDiscoverySpell,
    startMasadoraTrail,
    enterSpellShop,
    buySpellPack,
    showContestReward,
    nextRound,
    restart,
    collectSword,
  }
}
