<script lang="ts">
  import { onMount, tick } from 'svelte'
  import EtaWelcome from './EtaWelcome.svelte'
  import AntokibaNotice from './AntokibaNotice.svelte'
  import IslandBook from './IslandBook.svelte'
  import IslandHeader from './IslandHeader.svelte'
  import IslandHud from './IslandHud.svelte'
  import IslandSources from './IslandSources.svelte'
  import IslandWalk from './IslandWalk.svelte'
  import IslandWalkPanel from './IslandWalkPanel.svelte'
  import MasadoraShop from './MasadoraShop.svelte'
  import SeptemberPrize from './SeptemberPrize.svelte'
  import SeptemberRound from './SeptemberRound.svelte'
  import MonthlyContest from './MonthlyContest.svelte'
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
  import { drawLotteryPrize } from './lottery'
  import {
    accompanimentSpellId,
    analysisSpellId,
    contactSpellId,
    departureSpellId,
    visionSpellId,
    drawSpellPack,
    discoverySpells,
    guideSpellId,
    listSpellId,
    magneticSpellId,
    lotterySpellId,
    recycleSpellId,
    returnSpellId,
    type DiscoverySpellId,
    traceSpellId,
    type SpellId,
  } from './masadora'
  import {
    accompanimentDestinations,
    canDepart,
    magneticDestinations,
    receptionArrival,
    teleportDestinations,
    type TeleportArrival,
    type TeleportDestination,
  } from './teleport'
  import './greed-island.css'

  let stage = $state<AntokibaStage>('eta')
  let distance = $state(0)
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
  let onMasadoraTrail = $derived(stage === 'masadoraTrail')
  let inMasadora = $derived(onMasadoraTrail || stage === 'masadoraShop')
  let walkTarget = $derived(
    onMasadoraTrail ? 'Masadora' : stage === 'plain' ? 'Antokiba' : 'la place du tournoi',
  )
  let limit = $derived(
    onMasadoraTrail ? waypoints.masadora : stage === 'plain' ? waypoints.town : waypoints.square,
  )
  let walking = $derived(!bookOpen && (stage === 'plain' || stage === 'town' || onMasadoraTrail))
  let playingCalendarContest = $derived(isCalendarContest(stage))
  let saveDistance = $derived(Math.floor(distance))
  let reached = $derived(distance >= limit)
  let place = $derived(islandPlace(distance))
  let gonPosition = $derived(travellingWithGon ? distance : discoveryProgress.gonLastPosition)
  let trace = $derived(traceView(distance, gonPosition, discoveryProgress.traceTarget))
  let magnetic = $derived(magneticDestinations(stage, distance, gonPosition))
  let discoveryOffers = $derived(
    spellPackBought
      ? discoverySpells.filter(
          (spell) => !discoveryProgress[discoveryResultKeys[spell]] && !spells.includes(spell),
        )
      : [],
  )
  let canReturnFromMasadora = $derived(inMasadora && place === 'Masadora')
  let companionDestinations = $derived(swordOwned ? accompanimentDestinations(stage, distance) : [])
  let canUseDeparture = $derived(!discoveryProgress.departureUsed && canDepart(stage, distance))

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
    if (arriving) void focusPanel()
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
</script>

<section class="greed-island" aria-labelledby="greed-island-title" lang="fr">
  <IslandHeader canOpen={stage !== 'eta' && !playingCalendarContest} {bookOpen} onBook={showBook} />

  <div class="island-stage">
    <IslandWalk
      {distance}
      {limit}
      minimum={onMasadoraTrail ? waypoints.square : 0}
      {walking}
      {swordOwned}
      {travellingWithGon}
      onWalk={walkTo}
      onReady={() => (ready = true)}
    />
    <IslandHud {place} {distance} {inMasadora} {travellingWithGon} />

    <div
      class="island-panel"
      class:island-walk-panel={walking && !reached}
      data-island-keyboard
      bind:this={panel}
      tabindex="-1"
    >
      {#if bookOpen}
        <IslandBook
          {stage}
          {practicedGain}
          rewards={contestRewards}
          {swordOwned}
          {spells}
          {contact}
          {cardListReading}
          {discoveryProgress}
          onAnalysis={(contest) => useDiscoverySpell(analysisSpellId, () => contest)}
          onLottery={() => useDiscoverySpell(lotterySpellId, drawLotteryPrize)}
          {trace}
          {magnetic}
          onMagnetic={(target) => teleportWithSpell(magneticSpellId, magnetic[target], target)}
          onTrace={(player) =>
            useDiscoverySpell(traceSpellId, () => (trace.nearby.includes(player) ? player : null))}
          onVision={(player) => useDiscoverySpell(visionSpellId, () => player)}
          onGuide={(contest) => useDiscoverySpell(guideSpellId, () => contest)}
          onList={useListSpell}
          onContact={handleContact}
          {paladinNecklaceMaterialized}
          onNecklaceAction={changeNecklaceForm}
          onPractice={() => (practicedGain = true)}
          onReturn={canReturnFromMasadora ? useReturnSpell : undefined}
          onDeparture={canUseDeparture
            ? () => teleportWithSpell(departureSpellId, receptionArrival)
            : undefined}
          {companionDestinations}
          onAccompany={useAccompaniment}
          onClose={leaveBook}
        />
      {:else if stage === 'eta'}
        <EtaWelcome {ready} onBook={showBook} />
      {:else if walking && !reached}
        <IslandWalkPanel
          {walkTarget}
          atTrailStart={onMasadoraTrail && distance === waypoints.square}
          arrivedWithDeparture={discoveryProgress.departureUsed && distance === waypoints.reception}
          bind:button={walkButton}
          onAdvance={() => walkTo(Math.min(limit, distance + 8))}
        />
      {:else if stage === 'plain'}
        <AntokibaNotice
          rewards={contestRewards}
          {swordOwned}
          onFollow={() => {
            stage = 'town'
            void focusPanel()
          }}
          onMasadora={startMasadoraTrail}
          onPlay={startCalendarContest}
        />
      {:else if isCalendarContest(stage)}
        <MonthlyContest
          contest={stage}
          onWin={(contest) => (contestRewards[contest] = true)}
          onBook={showContestReward}
          onLeave={returnToNotice}
        />
      {:else if stage === 'town'}
        <h2>Tournoi d’Antokiba</h2>
        <p>Remporte trois manches. Observe le geste de chaque adversaire avant de jouer.</p>
        <button class="island-primary" onclick={startSeptemberTournament}
          >S’inscrire au tournoi</button
        >
      {:else if stage === 'tournament'}
        <SeptemberRound
          {round}
          {watched}
          {played}
          onNext={nextRound}
          onWatch={() => {
            watched = true
            void focusPanel()
          }}
          onPlay={(gesture) => {
            played = gesture
            void focusPanel()
          }}
        />
      {:else if inMasadora}
        <MasadoraShop
          onEnter={onMasadoraTrail ? enterSpellShop : undefined}
          cards={spells}
          packBought={spellPackBought}
          onBuy={buySpellPack}
          offers={discoveryOffers}
          onClaim={claimDiscoverySpell}
          onBook={showBook}
          onLeave={returnToNotice}
        />
      {:else}
        <SeptemberPrize
          awaitingPrize={stage === 'prize'}
          onCollect={collectSword}
          onContinue={startMasadoraTrail}
          onNotice={returnToNotice}
          onRestart={restart}
        />
      {/if}
    </div>
  </div>

  <IslandSources />
</section>
