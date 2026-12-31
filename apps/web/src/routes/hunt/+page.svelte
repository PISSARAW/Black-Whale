<script lang="ts">
  import { equipNen } from '$lib/nen/loadout'
  import Seo from '$lib/components/Seo.svelte'
  import HuntScene from '$lib/components/hunt/HuntScene.svelte'
  import HuntExplorationHud from '$lib/components/hunt/HuntExplorationHud.svelte'
  import HuntResult from '$lib/components/hunt/HuntResult.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import TourMinimapPanel from '$lib/components/tour/TourMinimapPanel.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { huntVerdict } from '$lib/hunt/presentation'
  import { HUNT_MANUAL_CONTROLS } from '$lib/hunt/manualControls'
  import NenVeil from '$lib/components/hunt/NenVeil.svelte'
  import DuelPanel from '$lib/components/hunt/DuelPanel.svelte'
  import HuntActions from '$lib/components/hunt/HuntActions.svelte'
  import HuntBriefing from '$lib/components/hunt/HuntBriefing.svelte'
  import HuntAudioControl from '$lib/components/hunt/HuntAudioControl.svelte'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import { contractMessages } from '$lib/hunt/contracts/messages'
  import { huntEntraves } from '$lib/hunt/hatsuPresentation'
  import { hunterProfileMessages } from '$lib/hunt/hunter/profileMessages'
  import { createHuntSession } from './HuntSession.svelte'
  import { createHuntPlay } from './HuntPlay.svelte'

  const session = createHuntSession()
  const play = createHuntPlay(session)
</script>

<Seo
  title={$t.hunt.seoTitle}
  description={$t.hunt.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.hunt.breadcrumb, path: $link('/hunt') },
  ])}
/>

<div
  class="relative h-[calc(100dvh-var(--header-height))] w-full overflow-hidden bg-black text-white"
>
  <TourModeFullscreen shiftShortcut />
  <TourMinimapPanel
    compact
    plan={session.plan}
    position={session.position}
    heading={session.heading}
    currentSpaceId={session.currentSpace?.id ?? null}
    marker={session.markedRoom && session.graph.centers.get(session.markedRoom)
      ? {
          at: session.graph.centers.get(session.markedRoom)!,
          label: session.roomName(session.markedRoom),
        }
      : undefined}
  />
  <HuntAudioControl locale={$locale} />
  <div class="sr-only" aria-live="polite" aria-atomic="true">
    {session.strikeNotice}
    {#if session.finished}
      {huntVerdict(session.game.outcome, $locale === 'fr')}
    {:else if session.inDuel}
      {$t.hunt.duel.title}
    {:else}
      {session.roomName(session.game.player.spaceId)} — {session.game.player.nen === 'zetsu'
        ? $t.hunt.hud.zetsu
        : $t.hunt.hud.ten}
    {/if}
  </div>
  <HuntScene
    active={session.briefed}
    lighting={session.activeContract.environment.lighting}
    duelling={Boolean(session.game.duel)}
    ship={session.ship}
    bind:tierId={session.tierId}
    bind:position={session.position}
    bind:heading={session.heading}
    bind:currentSpace={session.currentSpace}
    bind:engaged={session.engaged}
    bind:unavailable={session.unavailable}
    onWalkPose={session.onWalkPose}
    bind:jumpTo={session.jumpTo}
    bind:jumpAt={session.jumpAt}
    bind:jumpHeading={session.jumpHeading}
    seated={session.duelSeat}
    world={session.hatsuPresentation.world}
    tint={session.hatsuPresentation.tint}
    flash={session.activeHatsuFlash}
    nen={session.playerNen}
    collisionWalls={session.sealedWalls}
    paceMultiplier={session.capabilities.movementMultiplier}
    inputDisabled={session.manualOpen || session.finished}
    showNenControls={true}
    onNenChange={play.useStandardNen}
    onPhysicalNenAction={play.huntContext}
    modeKeyboard
    onHatsu={play.useHuntHatsu}
    hatsuAllowedInZetsu={session.game.hatsu.id === 'parallel-future'}
    extras={[...session.figures, ...huntEntraves(session.game, session.plan)]}
    touchLabels={{ move: $t.tour.touch.move, cast: $t.tour.touch.cast }}
    soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
    loadingLabel={$t.tour.loading}
    unsupportedLabel={$t.tour.unsupported}
  />

  {#if !session.finished}
    <NenVeil cues={session.cues} calm={session.calm} />
  {/if}

  {#if session.briefed && !session.finished && !session.unavailable && !session.inDuel}
    <HuntExplorationHud
      game={session.game}
      contract={session.activeContract}
      stage={session.contractStage}
      objectives={session.objectives.objectives}
      markedRoom={session.markedRoom}
      roomName={session.roomName}
      onDiversion={() => session.send({ type: 'DIVERT' })}
      onHelp={play.openManual}
    />
  {/if}

  {#if session.briefed && !session.inDuel && !session.finished && !session.unavailable}
    <HuntActions
      canLay={session.canLay}
      canTake={session.canTake}
      hatsuId={session.game.hatsu.id}
      labels={$t.hunt.actions}
      hatsuDisabled={!session.canUseHuntHatsu}
      onHatsu={play.useHuntHatsu}
      onLay={() => session.send({ type: 'LAY' })}
      onTake={() => session.send({ type: 'TAKE' })}
    />
  {/if}

  {#if session.inDuel && !session.finished}
    <DuelPanel
      duel={session.game.duel!}
      labels={$t.hunt.duel}
      canRecover={session.canTake}
      auraLabels={$t.hunt.hud}
      remaining={session.activeContract.durationSeconds - session.game.clock}
      clockLabel={$locale === 'fr' ? 'Temps restant' : 'Time remaining'}
      helpLabel={$locale === 'fr' ? 'Aide et pause' : 'Help and pause'}
      onHelp={play.openManual}
      onGuard={(zone) => play.duel({ type: 'RYU', side: 'player', setting: { guard: zone } })}
      onRyu={(attack) => play.duel({ type: 'RYU', side: 'player', setting: { attack } })}
      onGyo={() => play.duel({ type: 'GYO', side: 'player', on: !session.game.duel!.player.gyo })}
      onIn={() => play.duel({ type: 'IN', side: 'player', on: !session.game.duel!.player.in })}
      onKen={() => play.duel({ type: 'KEN', side: 'player', on: !session.game.duel!.player.ken })}
      onKo={() => play.strike()}
      onBreakAway={() => play.duel({ type: 'ZETSU', on: !session.game.duel!.player.zetsu })}
      onRecover={() => session.send({ type: 'TAKE_IN_DUEL' })}
    />
  {/if}

  {#if session.briefed && !session.engaged && !session.inDuel && !session.finished && !session.unavailable}
    <p class="pointer-events-none absolute inset-x-0 top-8 text-center text-sm text-white/70">
      {$t.hunt.enter}
    </p>
  {/if}

  {#if session.briefed && session.unavailable}
    <div class="absolute inset-0 z-[60] grid place-content-center gap-4 bg-black p-6 text-center">
      <p role="alert">{$t.tour.unsupported}</p>
      <button
        class="rounded border border-white/40 px-4 py-2"
        onclick={() => {
          session.briefed = false
          session.unavailable = false
        }}
      >
        {$locale === 'fr' ? 'Retour au briefing' : 'Back to briefing'}
      </button>
    </div>
  {/if}

  {#if session.finished}
    <HuntResult
      game={session.game}
      contract={session.activeContract}
      stage={session.contractStage}
      objectives={session.objectives.objectives}
      roomName={(id) => session.nameForDeck(id ? session.ship.spaces.get(id) : undefined)}
      onAgain={play.again}
      onBriefing={() => (session.briefed = false)}
    />
  {/if}

  {#if !session.briefed}
    <HuntBriefing
      labels={$t.hunt.briefing}
      profiles={session.availableHatsuProfiles}
      selected={session.selectedHatsu}
      hunterProfiles={session.availableHunterProfiles}
      selectedHunter={session.selectedHunter}
      hunterLabels={hunterProfileMessages($locale)}
      contracts={session.contracts}
      practice={session.practice}
      selectedContract={session.selectedContract}
      contractLabel={contractMessages($locale).choose}
      selectedVow={session.selectedVow}
      locale={$locale}
      onSelect={equipNen}
      onSelectHunter={(id) => {
        session.selectedHunter = id
        session.game = session.freshGame()
      }}
      onSelectContract={session.selectContract}
      onSelectVow={(vow) => {
        session.selectedVow = vow
        session.game = session.freshGame()
      }}
      onBegin={play.begin}
      onResume={session.checkpoint ? play.resume : undefined}
      importError={session.importError}
      ready={session.briefingReady}
    />
  {/if}

  <GameManualOverlay
    open={session.manualOpen}
    title="Hunt Mode"
    titleFr="Mode Hunt"
    objective={session.activeContract.description.en}
    objectiveFr={session.activeContract.description.fr}
    controls={HUNT_MANUAL_CONTROLS}
    onClose={() => (session.manualOpen = false)}
  />
</div>
