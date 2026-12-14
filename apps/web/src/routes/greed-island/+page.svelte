<script lang="ts">
  import CityExplorer from './CityExplorer.svelte'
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
  import './greed-island.css'
  import { cityAccess } from './cityMap'
  import { isCalendarContest, waypoints } from './course'
  import { drawLotteryPrize } from './lottery'
  import {
    analysisSpellId,
    departureSpellId,
    guideSpellId,
    lotterySpellId,
    magneticSpellId,
    traceSpellId,
    visionSpellId,
  } from './masadora'
  import { receptionArrival } from './teleport'
  import { createIslandGame } from './islandGame.svelte'

  const game = createIslandGame()
  let {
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
  } = $derived(game.view)
  const {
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
  } = game
</script>

<section class="greed-island" aria-labelledby="greed-island-title" lang="fr">
  <IslandHeader
    canOpen={stage !== 'eta' && !playingCalendarContest}
    {bookOpen}
    onBook={showBook}
    cityEntrance={city || bookOpen ? null : cityAccess(stage, distance)}
    onExplore={explore}
  />

  {#if city && !bookOpen}
    <CityExplorer
      initial={city}
      {swordOwned}
      onMove={moveInCity}
      onVisit={visitCity}
      onLeave={leaveCity}
    />
  {:else}
    <div class="island-stage">
      <IslandWalk
        {distance}
        {limit}
        minimum={onMasadoraTrail ? waypoints.square : 0}
        {walking}
        {swordOwned}
        {travellingWithGon}
        onWalk={walkTo}
        onReady={readyScene}
      />
      <IslandHud {place} {distance} {inMasadora} {travellingWithGon} />

      <div
        class="island-panel"
        class:island-walk-panel={walking && !reached}
        data-island-keyboard
        bind:this={game.panel}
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
              useDiscoverySpell(traceSpellId, () =>
                trace.nearby.includes(player) ? player : null,
              )}
            onVision={(player) => useDiscoverySpell(visionSpellId, () => player)}
            onGuide={(contest) => useDiscoverySpell(guideSpellId, () => contest)}
            onList={useListSpell}
            onContact={handleContact}
            {paladinNecklaceMaterialized}
            onNecklaceAction={changeNecklaceForm}
            onPractice={practice}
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
            arrivedWithDeparture={discoveryProgress.departureUsed &&
              distance === waypoints.reception}
            bind:button={game.walkButton}
            onAdvance={() => walkTo(Math.min(limit, distance + 8))}
          />
        {:else if stage === 'plain'}
          <AntokibaNotice
            rewards={contestRewards}
            {swordOwned}
            onFollow={followToTournament}
            onMasadora={startMasadoraTrail}
            onPlay={startCalendarContest}
          />
        {:else if isCalendarContest(stage)}
          <MonthlyContest
            contest={stage}
            onWin={winCalendar}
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
            onWatch={watchHand}
            onPlay={playGesture}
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
  {/if}

  <IslandSources />
</section>
