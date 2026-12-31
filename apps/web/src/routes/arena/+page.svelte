<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import ReplayPanel from '$lib/components/arena/ReplayPanel.svelte'
  import ArenaV3Panel from '$lib/components/arena/ArenaV3Panel.svelte'
  import ArenaHatsuFx from '$lib/components/arena/ArenaHatsuFx.svelte'
  import ArenaTools from './ArenaTools.svelte'
  import ArenaRematch from './ArenaRematch.svelte'
  import ArenaResult from './ArenaResult.svelte'
  import ArenaBriefing from '$lib/components/arena/ArenaBriefing.svelte'
  import ArenaSetupPanel from '$lib/components/arena/ArenaSetupPanel.svelte'
  import ArenaNenReadout from '$lib/components/arena/ArenaNenReadout.svelte'
  import ArenaNenDock from '$lib/components/arena/ArenaNenDock.svelte'
  import ArenaGyoSight from '$lib/components/arena/ArenaGyoSight.svelte'
  import ArenaDuelPresence from '$lib/components/arena/ArenaDuelPresence.svelte'
  import ArenaFootwork from './ArenaFootwork.svelte'
  import ArenaScore from './ArenaScore.svelte'
  import DuelTarget from './DuelTarget.svelte'
  import ArenaGoal from './ArenaGoal.svelte'
  import ArenaRecovery from './ArenaRecovery.svelte'
  import ArenaSkillHunterBook from '$lib/components/arena/ArenaSkillHunterBook.svelte'
  import ArenaWoundStatus from '$lib/components/arena/ArenaWoundStatus.svelte'
  import { enterArenaSound } from '$lib/arena/soundtrack'
  import ArenaPursuit from './ArenaPursuit.svelte'
  import { briefing } from '$lib/arena/objectiveCopy'
  import { arenaFormatGoal } from '$lib/arena/presentation'
  import { reducedMotion } from '$lib/tour/comfort'
  import { ARENA_MANUAL_CONTROLS } from '$lib/arena/manual'
  import ArenaSector from './ArenaSector.svelte'
  import { seesAcrossSector } from '$lib/combat/sector'
  import TourMinimapPanel from '$lib/components/tour/TourMinimapPanel.svelte'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import './arena.css'
  import './nen-layout.css'
  import './arenaMovement.css'
  import type { PageData } from './$types'
  import { commandGroup } from '$lib/arena/nenCommands'
  import { arenaFootworkAvailable } from '$lib/arena/rush'
  import { arenaImpactCamera } from '$lib/arena/impactCamera'
  import { createArenaSession } from './ArenaSession.svelte'
  import { createArenaControls } from './ArenaControls'
  import { createArenaMatch } from './ArenaMatch'
  import ArenaConsole from './ArenaConsole.svelte'

  let { data }: { data: PageData } = $props()
  const session = createArenaSession(() => data)
  const controls = createArenaControls(session)
  const match = createArenaMatch(session, controls)
</script>

<Seo
  title={`${$t.arena.title} — ${session.nameOf(session.terrain.space)}`}
  description={$t.arena.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.arena.breadcrumb, path: $link('/arena') },
  ])}
/>

<div
  class="arena-world"
  class:player-empowered={session.game.player.empowered > 0}
  class:opponent-bound={session.opponentVisible && session.game.opponent.bound > 0}
>
  <TourModeFullscreen />
  {#if session.arenaPanel === 'map'}
    <div
      class="arena-map-panel"
      role="dialog"
      aria-label={$locale === 'fr' ? 'Plan du navire' : 'Ship map'}
    >
      <header>
        <strong>{$locale === 'fr' ? 'Plan du navire' : 'Ship map'}</strong>
        <button
          type="button"
          onclick={() => (session.arenaPanel = null)}
          aria-label={$t.tour.plan.close}>×</button
        >
      </header>
      <TourMinimapPanel
        plan={session.plan}
        position={session.position}
        heading={session.heading}
        currentSpaceId={session.currentSpace?.id ?? null}
        decks={session.decks}
        crossings={session.crossings}
        nameOf={session.nameOf}
        marker={session.visibleOpponentAt
          ? { at: session.visibleOpponentAt, label: session.opponentDisplayName }
          : undefined}
        onSelectDeck={session.selectTier}
      />
    </div>
  {/if}
  <h1 class="sr-only">{$t.arena.title}</h1>

  {#if session.briefingOpen}
    <ArenaBriefing
      objectiveTitle={session.objective
        ? $locale === 'fr'
          ? 'Objectif alternatif'
          : 'Alternative objective'
        : undefined}
      challenge={session.selectedChallenge}
      clashKey={controls.clashKey}
      objectiveLabel={session.objectiveLabel}
      goal={session.objective
        ? briefing(session.objective, $locale === 'fr')
        : (session.arcade
            ? 'Arcade ' + session.arcade + '/5 · ' + session.opponentDisplayName + ' · '
            : '') + arenaFormatGoal(session.activeFormat, $locale === 'fr')}
      sector={session.persistentSector ? session.sectorSituation : null}
      french={$locale === 'fr'}
      onStart={() => {
        session.briefingOpen = false
        enterArenaSound()
      }}
    />
  {/if}
  {#key session.view.generation}
    <TourScene
      ship={session.ship}
      bind:tierId={session.tierId}
      bind:position={session.position}
      bind:heading={session.heading}
      bind:lookPitch={session.lookPitch}
      bind:aimedSolidAt={session.aimedSolidAt}
      bind:currentSpace={session.currentSpace}
      bind:jumpTo={session.jumpTo}
      bind:jumpAt={session.jumpAt}
      bind:jumpHeading={session.jumpHeading}
      bind:jumpPitch={session.jumpPitch}
      world={session.sceneWorld}
      nen={session.playerNen}
      keyboardNen={false}
      paceMultiplier={1.55}
      movementDisabled={session.rushTime > 0 ||
        session.game.hitstop > 0 ||
        !arenaFootworkAvailable(session.game.player)}
      {...session.view.setup({
        camera: session.camera,
        state: session.pov,
        fighter: session.fighterId,
        enemy: session.opponentFighterId,
        visible: session.opponentVisible,
        heading: session.heading,
        reduced: $reducedMotion,
        pause:
          !!session.view.problem ||
          session.briefingOpen ||
          session.manualOpen ||
          session.arenaPanel !== null,
        rush: session.rushTime > 0,
        pursuit: session.game.pursuit?.run[0],
        onStick: session.onStick,
      })}
      inputDisabled={!!session.view.problem ||
        session.briefingOpen ||
        session.manualOpen ||
        session.arenaPanel !== null ||
        session.game.outcome !== 'playing'}
      eyeHeightOffset={session.game.player.height}
      cameraImpulse={arenaImpactCamera(session.game)}
      onNenChange={controls.useStandardNen}
      onPhysicalNenAction={controls.strike}
      extras={seesAcrossSector(session.game, 'player')
        ? [...session.opponentActor, session.selfActor]
        : [session.selfActor]}
      collisionWalls={[...session.game.terrain.walls, ...session.opponentWalls]}
      aiming={true}
      castOnClick={true}
      onCast={controls.strike}
      onHatsu={() => controls.castHatsu()}
      touchLabels={{ move: $t.tour.touch.move, cast: $t.arena.action.strike }}
      soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
      loadingLabel={$t.tour.loading}
      unsupportedLabel={$t.tour.unsupported}
    />
  {/key}

  {#if session.opponentVisible && !session.briefingOpen && !session.manualOpen}
    <ArenaDuelPresence presence={session.opponentPresence} french={$locale === 'fr'} />
  {/if}

  <DuelTarget
    state={session.pov}
    visible={session.opponentVisible &&
      !session.briefingOpen &&
      !session.manualOpen &&
      !session.arenaPanel &&
      session.game.outcome === 'playing'}
    near={session.inRange}
    aimed={session.aimedZone}
    reading={session.hideOpponentIntent ? null : session.reading}
    guardKey={controls.clashKey('playerGuard')}
    lightKey={controls.clashKey('playerLight')}
  />

  {#if session.sensedOpponent && !session.briefingOpen && !session.manualOpen && session.game.outcome === 'playing'}
    <div class="arena-en-presence" role="status">
      {$locale === 'fr' ? 'Présence dans En' : 'Presence within En'}
    </div>
  {/if}

  {#if session.pov.tethers.length > 0 && (session.opponentVisible || session.pov.tethers[0].anchor)}
    <div class="elastic-readout" aria-live="polite">
      {session.pov.tethers[0].owner === 'player'
        ? 'BUNGEE GUM'
        : $locale === 'fr'
          ? 'Lien'
          : 'Link'} · {session.pov.tethers[0].anchor
        ? $t.arena.ui.scenery
        : session.opponentDisplayName}
      · {session.pov.tethers[0].remaining.toFixed(1)}s
    </div>
  {/if}

  {#if !session.briefingOpen && !session.manualOpen && !session.arenaPanel && session.game.outcome === 'playing'}
    <ArenaNenReadout
      player={session.game.player}
      guard={session.opponentVisible ? session.reading.guard : null}
      note={session.hatsuNote && session.game.clock < session.hatsuNote.until
        ? session.hatsuNote.feedback
        : null}
      command={session.commandAnimation}
      clash={session.game.nenRules === 'clash'}
      sequence={session.commandAnimationSeq}
    />
  {/if}

  {#if session.hatsuAnimationSeq > 0 && $activeHatsu}
    <ArenaHatsuFx profile={$activeHatsu} sequence={session.hatsuAnimationSeq} />
  {/if}

  <ArenaGyoSight active={session.game.player.gyo} />

  {#if session.playerMotion === 'hit' || session.playerMotion === 'down'}
    <div class="impact-wash hit" aria-hidden="true"></div>
  {:else if session.playerMotion === 'guard'}
    <div class="impact-wash blocked" aria-hidden="true"></div>
  {/if}

  <ArenaScore
    game={session.game}
    terrain={session.terrain}
    activeFormat={session.activeFormat}
    opponentGap={session.opponentGap}
    remainingSeconds={session.remainingSeconds}
    waitingForRequiredAction={session.waitingForRequiredAction}
    visible={session.opponentVisible}
  />
  {#if session.persistentSector}
    <ArenaSector
      game={session.game}
      sectorLead={session.sectorLead}
      send={controls.send}
      active={!session.briefingOpen &&
        !session.manualOpen &&
        !session.arenaPanel &&
        !session.view.problem &&
        session.game.outcome === 'playing'}
    />
  {/if}

  {#if session.game.player.openWounds > 0 || (session.opponentVisible && session.game.opponent.openWounds > 0)}
    <ArenaWoundStatus
      player={session.game.player}
      opponent={session.opponentVisible ? session.game.opponent : undefined}
      french={$locale === 'fr'}
      onToggle={(on) => controls.send({ type: 'PLUG_WOUNDS', side: 'player', on })}
    />
  {/if}

  {#if session.game.outcome === 'playing'}
    <ArenaTools
      bind:book={session.book}
      panel={session.arenaPanel}
      clashKey={controls.clashKey}
      activeGroup={commandGroup(session.commandAnimation)}
      toggle={controls.toggleArenaPanel}
      french={$locale === 'fr'}
      bind:settings={session.camera}
      help={() => {
        session.arenaPanel = null
        session.manualOpen = true
      }}
    />
  {/if}

  <ArenaSetupPanel
    terrainId={session.terrain.id}
    hrefFor={match.arenaHref}
    bind:selectedChallengeId={session.selectedChallengeId}
    bind:difficulty={session.difficulty}
    bind:opponentDoctrine={session.opponentDoctrine}
    bind:formatId={session.formatId}
    bind:opponentId={session.opponentId}
    progress={session.challengeProgress}
    objectiveLabel={session.objectiveLabel}
    onChange={match.applyOptions}
    open={session.arenaPanel === 'match'}
    onOpenChange={(open) => {
      if (open) {
        document.exitPointerLock?.()
        session.arenaPanel = 'match'
      } else if (session.arenaPanel === 'match') session.arenaPanel = null
    }}
  />

  {#if session.game.outcome === 'playing'}
    <ArenaNenDock
      player={session.game.player}
      aimed={session.aimedZone}
      objectId={session.aimedSolidAt?.id ?? null}
      ryuOpen={session.arenaPanel === 'ryu'}
      hatsuName={session.carriedHatsu?.name ?? 'Hatsu'}
      onActive={session.playerNen.on}
      onCommand={(nen) => {
        session.arenaPanel = null
        controls.command(nen.action, nen.animation)
      }}
      onGuard={(held) => {
        session.touchGuardHeld = held
        if (held) {
          session.arenaPanel = null
          controls.guard()
        }
      }}
      onRyu={() => controls.toggleArenaPanel('ryu')}
      onOn={() => {
        session.arenaPanel = null
        controls.toggleOn()
      }}
      onHatsu={() => {
        session.arenaPanel = null
        controls.castHatsu()
      }}
    />
  {/if}

  {#if !session.briefingOpen && !session.manualOpen && !session.arenaPanel && session.game.outcome === 'playing'}
    <ArenaRecovery view={session.view} recenter={controls.recenter} />
    {#if session.view.ready && !session.view.problem}
      {#if session.terrain.pursuit}<ArenaPursuit
          game={session.game}
          send={controls.send}
          nameOf={session.nameOf}
          ship={session.ship}
        />{:else if !session.objective && (!session.selectedChallenge || session.selectedChallenge.id === 'ryu')}<ArenaGoal
          lesson={session.lesson}
          training={session.selectedChallenge?.id === 'ryu'}
          hits={session.stats.hits}
          started={session.started}
          clashKey={controls.clashKey}
        />{/if}
      <ArenaFootwork
        rushAvailable={session.rushAvailable}
        rushTime={session.rushTime}
        rush={controls.rush}
        spatialEvade={controls.spatialEvade}
      />
    {/if}
  {/if}

  <ArenaConsole {session} {controls} {match} />

  {#if session.game.outcome !== 'playing'}
    <div class="verdict">
      <ArenaResult
        solo={session.solo}
        game={session.game}
        restart={match.restart}
        book={session.book}
        stats={session.stats}
        bestGrade={session.bestGrade}
      />
      {#if session.persistentSector && session.sectorSnapshot.lastResolution}
        <section class="sector-resolution" data-resolution={session.sectorSnapshot.lastResolution}>
          <strong>{session.sectorResolutionLabel()}</strong>
          <span>
            {$locale === 'fr' ? 'Hisoka a mémorisé' : 'Hisoka remembers'}
            {session.sectorSituation.opponentReads}
            {$locale === 'fr' ? 'attaques lisibles' : 'readable attacks'}
          </span>
        </section>
      {/if}
      {#if session.selectedChallenge && session.challengeResult}
        <section class="challenge-result" class:complete={session.challengeResult.complete}>
          <b>{session.challengeResult.grade}</b>
          <div>
            <strong
              >{$locale === 'fr'
                ? session.selectedChallenge.titleFr
                : session.selectedChallenge.titleEn}</strong
            >
            {#each session.selectedChallenge.objectives as objective, index (index)}
              <span
                >{session.challengeResult.satisfied[index] ? '✓' : '○'}
                {session.objectiveLabel(objective)}</span
              >
            {/each}
          </div>
        </section>
      {/if}
      {#if session.lastReplay}<details class="match-replay">
          <summary>{$locale === 'fr' ? 'Rediffusion et analyse' : 'Replay and analysis'}</summary
          ><ReplayPanel
            replay={session.lastReplay}
            locale={$locale}
            onResume={match.resumeReplay}
          />
        </details>{/if}
      <details class="match-replay">
        <summary>{$locale === 'fr' ? 'Progression' : 'Progress'}</summary><ArenaV3Panel
          replay={session.lastReplay}
          locale={$locale}
        />
      </details>
      {#if session.returnHref}
        <a class="handoff-return" href={session.returnHref}>
          {session.returnLabel()}
        </a>
      {:else if session.sectorReturnHref}
        <a class="handoff-return" href={session.sectorReturnHref}>
          {$locale === 'fr' ? 'Retourner dans la Tour' : 'Return to the Tour'}
        </a>
      {/if}
      {#if !session.arcade && !session.objective}<ArenaRematch
          bind:difficulty={session.difficulty}
          bind:opponentDoctrine={session.opponentDoctrine}
          change={() => {
            session.opponentId = 'custom'
            session.missionId = null
            match.restart()
            match.persistOptions()
          }}
        />{/if}
    </div>
  {/if}

  <GameManualOverlay
    open={session.manualOpen}
    title="Arena Mode"
    titleFr="Mode Arena"
    objective="Defeat your opponent in direct combat. Manage your aura, use Nen techniques like Ryu and Gyo, and strike when they drop their guard."
    objectiveFr="Battez votre adversaire en combat direct. Gérez votre aura, utilisez des techniques de Nen comme Ryu et Gyo, et frappez quand il baisse sa garde."
    controls={ARENA_MANUAL_CONTROLS}
    onClose={() => (session.manualOpen = false)}
  />
  {#if session.game.player.skillHunterBook}
    <ArenaSkillHunterBook book={session.game.player.skillHunterBook} />
  {/if}
</div>
