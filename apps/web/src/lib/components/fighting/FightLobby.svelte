<script lang="ts">
  import type { FightSelectionMode } from '$lib/fighting/fightSetupDraft'
  import type { ReplayReviewActions } from '$lib/fighting/fightReplayReview'
  import { goto } from '$app/navigation'
  import { link } from '$lib/i18n'
  import type { FightScreen } from '$lib/fighting/fightNavigation'
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  import type { FightFormatId } from '@black-whale/clash/formats'
  import type { FighterId, FightState } from '@black-whale/clash/types'
  import type { FightSide } from '@black-whale/clash/types'
  import type { KameoPicks } from '@black-whale/clash/kameos/state'
  import type { KameoId } from '@black-whale/clash/kameos/types'
  import type { FightLessonsController } from '$lib/fighting/fightLessonController'
  import type { LessonId } from '$lib/fighting/fightLessons'
  import type { CombatSchool } from '$lib/fighting/combatSchool'
  import type { ClashPractice } from '$lib/fighting/clashPractice'
  import type { FightReplayController } from '$lib/fighting/fightReplayController'
  import type { FightControls } from '../../../routes/fighting/fightingControls'
  import FightMainMenu from './FightMainMenu.svelte'
  import FightCharacterSelection from './FightCharacterSelection.svelte'
  import FightStageSelection from './FightStageSelection.svelte'
  import FightRulesSelection from './FightRulesSelection.svelte'
  import FightAcademy from './FightAcademy.svelte'
  import FightReplays from './FightReplays.svelte'
  import FightHistoricalSetup from './FightHistoricalSetup.svelte'
  import {
    duelFormat,
    historicalEnvironment,
    historicalSeats,
  } from '$lib/fighting/heavensDeathMatch/historicalSetup'
  import { DEATH_MATCH_FORMAT } from '@black-whale/clash/heavensDeathMatch/loadout'
  import type { DeathMatchOptions } from '@black-whale/clash/heavensDeathMatch/scenario'
  import './clashLobby.css'
  export let language: 'fr' | 'en'
  export let screen: FightScreen
  export let player: FighterId
  export let opponent: FighterId
  export let environment: FightEnvironment
  export let format: FightFormatId
  export let mode: FightSelectionMode
  export let controls: FightControls
  export let kameos: KameoPicks = {}
  export let onKameo: (side: FightSide, id?: KameoId) => void = () => {}
  export let lessons: FightLessonsController
  export let school: CombatSchool
  export let practice: ClashPractice
  export let replays: FightReplayController
  export let onPlayer: (id: FighterId) => void
  export let onOpponent: (id: FighterId) => void
  export let onEnvironment: (next: FightEnvironment) => void
  export let onFormat: (id: FightFormatId) => void
  export let onMode: (mode: FightSelectionMode) => void
  export let onLaunch: () => void
  export let onLesson: (id: LessonId) => void
  export let onPractice: (next: FightState | null) => void
  export let onExit: () => void
  export let replayActions: {
    onOpen: (id: string) => void
    onClose: () => void
    onRestart: () => void
    review?: ReplayReviewActions
  }
  function navigate(destination: string) {
    void goto($link(`/fighting/${destination}`))
  }
  function quick() {
    onMode('versus-ai')
    onFormat(duelFormat(format))
    onLaunch()
  }
  function chooseMode(next: FightSelectionMode) {
    onMode(next)
    onFormat(duelFormat(format))
    navigate('characters')
  }
  /** The historical fight: Hisoka and Chrollo, the death-match format, the Tower. */
  function setHistorical(options: Partial<DeathMatchOptions>) {
    const next = historicalEnvironment(environment, options)
    const seats = historicalSeats(next.deathMatch?.chrolloSide ?? 'opponent')
    onEnvironment(next)
    onPlayer(seats.player)
    onOpponent(seats.opponent)
    onFormat(DEATH_MATCH_FORMAT)
    onMode('versus-ai')
  }
  // Reached by its address too: the screen always installs its own fight.
  $: if (screen === 'historical' && format !== DEATH_MATCH_FORMAT) setHistorical({})
  function chooseHistorical() {
    setHistorical({})
    navigate('historical')
  }
</script>

{#if screen === 'historical'}
  <FightHistoricalSetup
    {language}
    {player}
    {opponent}
    {environment}
    onOptions={setHistorical}
    onLibraryStart={onPractice}
    {onLaunch}
  />
{:else if screen === 'characters'}
  <FightCharacterSelection
    {language}
    {player}
    {opponent}
    {onPlayer}
    {onOpponent}
    onDemo={(id, demo) => {
      practice.exit()
      onPractice(school.start(id, demo))
    }}
    onContinue={() => navigate('stage')}
  />
{:else if screen === 'stage'}
  <FightStageSelection
    {language}
    {player}
    {opponent}
    {environment}
    {onEnvironment}
    onContinue={() => navigate('options')}
  />
{:else if screen === 'options' || screen === 'battle'}
  <FightRulesSelection
    {language}
    {player}
    {opponent}
    {environment}
    {format}
    {mode}
    {controls}
    {onEnvironment}
    {onFormat}
    {onLaunch}
    {kameos}
    {onKameo}
  />
{:else if screen === 'academy'}
  <FightAcademy
    {language}
    {player}
    {lessons}
    {school}
    {practice}
    {onPlayer}
    {onLesson}
    onLaunch={onPractice}
    {onExit}
  />
{:else if screen === 'replays'}
  <section class="clash-page replay-page">
    <h1 class="clash-title">{language === 'fr' ? 'Salle des replays' : 'Replay room'}</h1>
    <p class="clash-subtitle">
      {language === 'fr'
        ? 'Les cinq derniers combats sont conservés sur cet appareil.'
        : 'Your last five fights are saved on this device.'}
    </p>
    <FightReplays {replays} {language} {...replayActions} expanded />
  </section>
{:else}
  <FightMainMenu
    {language}
    {player}
    {opponent}
    {environment}
    {onEnvironment}
    {onPlayer}
    {onOpponent}
    {quick}
    onMode={chooseMode}
    onHistorical={chooseHistorical}
  />
{/if}

<style>
  .replay-page {
    min-height: 65vh;
    padding-bottom: 3rem;
  }
  .replay-page :global(.fight-replays) {
    background: #0c1b27;
    border-color: #304754;
    border-radius: 0;
    padding: 1.5rem;
  }
</style>
