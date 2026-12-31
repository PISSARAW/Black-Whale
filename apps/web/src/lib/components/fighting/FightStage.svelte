<script lang="ts">
  export let director: import('$lib/fighting/replayDirector').ReplayDirector | undefined = undefined
  import { onMount } from 'svelte'
  import { createVictoryPlayback } from '$lib/fighting/victory/playback'
  import { mountVictoryClock } from '$lib/fighting/victory/clock'
  import FightVictoryOverlay from './FightVictoryOverlay.svelte'
  import FightVictoryNarration from './FightVictoryNarration.svelte'
  import FightVictoryAudio from './FightVictoryAudio.svelte'
  import FightIntroduction from './FightIntroduction.svelte'
  import { createIntroPlayback } from '$lib/fighting/presentation/introPlayback'
  import { clashCareer } from '$lib/fighting/career/profile'
  import { DEFAULT_FIGHT_AUDIO } from '$lib/fighting/audio/director'
  import FightEssentialStatus from './FightEssentialStatus.svelte'
  import FightTouchControls from './FightTouchControls.svelte'
  import FightDecisionReadout from './FightDecisionReadout.svelte'
  import { defaultFightComfort } from '@black-whale/clash/fightComfort'
  export let comfort = defaultFightComfort()
  import { parallelFutureMain } from '$lib/fighting/parallelFutureCamera'
  import FightParallelFuture from './FightParallelFuture.svelte'
  import FightBlinkyPanel from './FightBlinkyPanel.svelte'
  import type { BlinkyTarget, BlinkyCommand } from '@black-whale/clash/blinky'
  import FightLiveScene from './FightLiveScene.svelte'
  import FightEasterEggs from './FightEasterEggs.svelte'
  import FightEasterEggCaptions from './FightEasterEggCaptions.svelte'
  import { defaultEasterEggPreferences } from '$lib/fighting/easterEggPreferences'
  import type { EasterEggSlot } from '@black-whale/clash/easterEggCatalogue'
  import FightSaiyuSenses from './FightSaiyuSenses.svelte'
  import DuelAssist from './DuelAssist.svelte'
  import FightHud from './FightHud.svelte'
  import FightCatsName from './FightCatsName.svelte'
  import FightResources from './FightResources.svelte'
  import FightTrainingOverlay from './FightTrainingOverlay.svelte'
  import FightAudio from './FightAudio.svelte'
  import FightSoundCaptions from './FightSoundCaptions.svelte'
  import { isThrowTech } from '@black-whale/clash/reactionMotion'
  import { resolveImpactCallout } from '$lib/fighting/perception/tacticalCallout'
  import { DEFAULT_FIGHT_STAGE, type FightStageId } from '@black-whale/clash/stages'
  import type { FightHudMode } from '$lib/fighting/perception/hudMode'
  import type { AttackKind, FightInput, FightState, FightSide } from '@black-whale/clash/types'

  export let audioSeek = 0
  export let audioState: FightState | null = null
  export let audioPaused: boolean | undefined = undefined
  export let victoryEnabled = true
  export let victoryPaused = false
  export let introEnabled = false
  export let onIntroComplete: () => void = () => {}
  let descriptionSpeaking = false
  export let victoryActive = false
  const victory = createVictoryPlayback()
  const intro = createIntroPlayback(
    () => onIntroComplete(),
    () => paused,
  )
  $: victory.observe(audioState ?? state, victoryEnabled)
  $: victoryActive = Boolean($victory?.active)
  onMount(() => mountVictoryClock({ playback: victory, paused: () => victoryPaused }))
  export let minimal = false
  export let audioSettings = { ...DEFAULT_FIGHT_AUDIO }
  export let state: FightState
  export let onMoves: (() => void) | undefined = undefined
  export let language: 'fr' | 'en'
  export let stageId: FightStageId = DEFAULT_FIGHT_STAGE
  export let onAttack: (kind: AttackKind) => void
  export let onThrow: () => void
  export let onCall: () => void
  export let onFinisher: () => void
  export let onEmperor: () => void = () => {}
  export let onControl: (key: keyof FightInput, active: boolean) => void
  export let onTalk: (side: FightSide) => void = () => {}
  export let onBattleAction: (side: FightSide, moveId: string) => void = () => {}
  export let onBlinkyTarget: (side: FightSide, target: BlinkyTarget) => void = () => {}
  export let onBlinkyCommand: (side: FightSide, command: BlinkyCommand) => void = () => {}
  export let onOpponentControl: (key: keyof FightInput, active: boolean) => void = () => {}
  export let detailed = false
  export let hudMode: FightHudMode = 'omniscient'
  export let showControls = false
  export let training = false
  export let showRecovery = false
  export let paused = false
  export let easterEggPreferences = defaultEasterEggPreferences()
  export let onEasterEgg: (side: FightSide, slot: EasterEggSlot) => void = () => {}
  let sensoryViewer: 'player' | 'opponent' = 'player'
  let futureViewer: 'player' | 'opponent' = 'player'
  let futurePreview: number | null = null
  $: visibleState = parallelFutureMain(state, futureViewer, futurePreview)
  $: sceneKey = `${stageId}:${state.stageTransition?.sequence ?? 0}:${state.player.id}:${state.opponent.id}:${comfort.graphics ?? 'quality'}`
  $: if (sceneKey) {
    victory.sceneLoading()
    intro.sceneLoading()
  }
  $: intro.observe(state, { enabled: introEnabled, mode: $clashCareer.appearance.intro })
  $: throwTech = isThrowTech(visibleState)
  function sceneReady() {
    victory.sceneReady()
    intro.sceneReady()
  }
  function sceneFailed() {
    victory.sceneFailed()
    intro.sceneFailed()
  }
</script>

<FightAudio
  state={audioState ?? state}
  {language}
  paused={audioPaused ?? paused}
  viewer={sensoryViewer}
  cinematic={victoryActive}
  {audioSeek}
  showSettings={!minimal}
  bind:settings={audioSettings}
/>
<section
  class="fight-stage"
  data-clash-theme={$clashCareer.appearance.theme}
  class:high-contrast={comfort.highContrast}
  data-shake={comfort.shake}
  data-flashes={comfort.flashes}
  aria-label={language === 'fr' ? 'Arène de combat' : 'Fight arena'}
>
  <div class="fight-arena">
    {#if !paused && state.phase === 'fighting' && !$intro && !victoryActive}<DuelAssist
        state={visibleState}
        {language}
        touch={showControls}
      />{/if}
    {#if !victoryActive && !$intro}<FightHud state={visibleState} {language} {detailed} {hudMode} />
      <FightCatsName state={visibleState} {language} />
      <FightEasterEggCaptions state={visibleState} {language} />{/if}
    {#key sceneKey}
      <FightLiveScene
        {director}
        active={!paused}
        showRecovery={showRecovery && !victoryActive}
        {state}
        {stageId}
        {language}
        {comfort}
        viewer={state.parallelFuture ? futureViewer : sensoryViewer}
        previewIndex={futurePreview}
        appearance={$clashCareer.appearance}
        victoryFrame={$victory}
        introFrame={$intro}
        onSceneReady={sceneReady}
        onSceneFailed={sceneFailed}
      />
    {/key}

    {#if !victoryActive && !$intro}
      {#if training}
        <FightTrainingOverlay state={visibleState} {language} />
      {/if}

      {#if visibleState.impact}
        {#key visibleState.impact.sequence}
          {#if comfort.flashes && !visibleState.impact.avoided && !visibleState.impact.invulnerable}<div
              class:blocked={visibleState.impact.blocked}
              class="impact-flash"
            ></div>{/if}
          <div class="damage-callout" class:from-player={visibleState.impact.attacker === 'player'}>
            {resolveImpactCallout({ state: visibleState, language, mode: hudMode })}
          </div>
        {/key}
      {/if}
      {#if throwTech}<div class="damage-callout">THROW TECH</div>{/if}
      {#if state.burst && state.frame - state.burst.frame < 20}
        {#key state.burst.sequence}
          <div class:from-player={state.burst.side === 'player'} class="burst-release"></div>
          <div class:from-player={state.burst.side === 'player'} class="burst-callout">BURST</div>
        {/key}
      {/if}
      <FightSaiyuSenses {state} {language} bind:viewer={sensoryViewer} />
      {#if minimal}<FightEssentialStatus state={visibleState} {language} {hudMode} />{/if}
      <slot />
    {/if}
    {#if state.stageTransition}
      {#key state.stageTransition.sequence}
        <div
          class="stage-breach"
          class:left={state.stageTransition.direction === 'left'}
          class:right={state.stageTransition.direction === 'right'}
          aria-live="polite"
        >
          <div class="stage-breach-flash"></div>
          {#each Array(12) as _, shard (shard)}<i style={`--shard:${shard}`}></i>{/each}
          <strong>{language === 'fr' ? 'MUR DÉTRUIT' : 'WALL BREACH'}</strong>
          <span
            >{language === 'fr'
              ? state.stageTransition.toNameFr
              : state.stageTransition.toNameEn}</span
          >
        </div>
      {/key}
    {/if}
    <FightVictoryOverlay frame={$victory} {state} {language} onSkip={victory.skip} />
    <FightVictoryNarration
      frame={$victory}
      settings={audioSettings}
      {language}
      paused={victoryPaused}
      bind:speaking={descriptionSpeaking}
    />
    <FightVictoryAudio
      frame={$victory}
      settings={audioSettings}
      {language}
      paused={victoryPaused}
      ducked={descriptionSpeaking}
    />
    {#if introEnabled && state.phase === 'ready'}
      <FightIntroduction playback={intro} {state} {language} {paused} settings={audioSettings} />
    {/if}
  </div>
  <FightSoundCaptions
    state={audioState ?? state}
    {language}
    paused={audioPaused ?? paused}
    viewer={sensoryViewer}
    seek={audioSeek}
    enabled={audioSettings.captions}
  />
  {#if !victoryActive}
    {#if !minimal || state.parallelFuture}<FightParallelFuture
        {state}
        {language}
        bind:viewer={futureViewer}
        bind:scrub={futurePreview}
        onOpenEyes={() => onAttack('special')}
      />{/if}
    {#if !minimal}<FightDecisionReadout state={visibleState} {language} />{/if}
    {#if showControls && !paused && !$intro}<FightTouchControls
        state={visibleState}
        {language}
        {onAttack}
        {onThrow}
        {onCall}
        {onFinisher}
        {onMoves}
        {onEmperor}
        {onControl}
      />{/if}
    {#if !minimal}
      <FightBlinkyPanel
        state={visibleState}
        {language}
        onTarget={onBlinkyTarget}
        onCommand={onBlinkyCommand}
        onHold={(side, key, active) =>
          side === 'player' ? onControl(key, active) : onOpponentControl(key, active)}
      />
      <FightResources
        {hudMode}
        {onOpponentControl}
        {onTalk}
        {onBattleAction}
        {onControl}
        state={visibleState}
        {language}
        {detailed}
        {showControls}
        {onEmperor}
        onAura={(active) => onControl('aura', active)}
      />
      <FightEasterEggs
        {state}
        {language}
        {paused}
        bind:preferences={easterEggPreferences}
        onPlay={onEasterEgg}
      />
    {/if}
  {/if}
</section>

<style>
  .fight-stage[data-clash-theme='heavens'] {
    border-color: #a6e5ff;
  }
  .fight-stage[data-clash-theme='nocturne'] {
    border-color: #d3a9ff;
  }
  .fight-stage {
    --hud-font: calc(0.75rem * var(--hud-scale, 1));
    display: flex;
    flex-direction: column;
    min-height: 0;
    border: 1px solid #31404c;
    background: #080f15;
  }
  .fight-arena {
    position: relative;
    overflow: hidden;
    min-height: 360px;
    height: min(68vh, 720px);
    flex: 1 0 auto;
    border: 1px solid #31404c;
    border-radius: 3px;
    background: linear-gradient(#07121a 0 58%, #14202a 58% 61%, #0a0d10 61%);
    box-shadow:
      inset 0 0 80px #000,
      0 30px 80px rgb(0 0 0 / 45%);
    isolation: isolate;
    touch-action: none;
    user-select: none;
  }
  .impact-flash {
    position: absolute;
    z-index: 12;
    inset: 0;
    background: #fff;
    pointer-events: none;
    animation: flash 130ms ease-out forwards;
  }
  .impact-flash.blocked {
    background: #55b8ff;
  }
  .damage-callout {
    position: absolute;
    z-index: 13;
    top: 43%;
    left: 38%;
    color: #fff;
    font:
      italic 700 clamp(1.35rem, 2.1vw, 2.5rem)/1 'Barlow Condensed',
      sans-serif;
    paint-order: stroke;
    -webkit-text-stroke: 0.12em #050d1c;
    text-shadow: 2px 3px #d46224;
    pointer-events: none;
    animation: callout 600ms ease-out forwards;
  }
  .damage-callout.from-player {
    left: 62%;
  }
  .burst-release {
    position: absolute;
    z-index: 12;
    top: 50%;
    left: 73%;
    width: 34vmin;
    aspect-ratio: 1;
    border: 5px solid #bff7ff;
    border-radius: 50%;
    background: radial-gradient(circle, #fff 0 5%, #69e8ff99 18%, transparent 62%);
    box-shadow:
      0 0 50px #51dfff,
      inset 0 0 32px #fff;
    pointer-events: none;
    animation: burst-release 420ms cubic-bezier(0.1, 0.7, 0.2, 1) forwards;
  }
  .burst-release.from-player {
    left: 27%;
  }
  .burst-callout {
    position: absolute;
    z-index: 14;
    top: 38%;
    left: 70%;
    color: #d9fbff;
    font: 900 2rem/1 var(--font-display);
    letter-spacing: 0.14em;
    text-shadow:
      0 0 16px #42dfff,
      0 3px 4px #000;
    pointer-events: none;
    animation: callout 700ms ease-out forwards;
  }
  .burst-callout.from-player {
    left: 20%;
  }
  .stage-breach {
    position: absolute;
    z-index: 18;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    display: grid;
    place-content: center;
    color: #f5e7c3;
    text-align: center;
    text-shadow: 0 3px 8px #000;
    animation: breach-fade 1.35s ease-out forwards;
  }
  .stage-breach-flash {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 44%;
    background: radial-gradient(ellipse at center, #fff 0 4%, #e6bb6999 18%, transparent 68%);
    filter: contrast(1.3);
  }
  .stage-breach.left .stage-breach-flash {
    left: -8%;
  }
  .stage-breach.right .stage-breach-flash {
    right: -8%;
  }
  .stage-breach i {
    --angle: calc(var(--shard) * 30deg);
    position: absolute;
    top: 48%;
    left: 50%;
    width: calc(7px + var(--shard) * 0.8px);
    height: calc(14px + var(--shard) * 1.1px);
    background: #827466;
    clip-path: polygon(50% 0, 100% 100%, 0 72%);
    animation: breach-shard 900ms cubic-bezier(0.12, 0.62, 0.3, 1) forwards;
    transform: rotate(var(--angle)) translateY(-24px);
  }
  .stage-breach strong {
    z-index: 1;
    font: 900 clamp(1.6rem, 5vw, 3.5rem) / 0.95 var(--font-display);
    letter-spacing: 0.12em;
  }
  .stage-breach span {
    z-index: 1;
    margin-top: 0.55rem;
    font: 700 clamp(0.8rem, 2vw, 1.1rem) / 1.2 var(--font-sans);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .high-contrast .fight-arena {
    filter: contrast(1.25);
  }
  @media (prefers-reduced-motion: reduce) {
    .impact-flash {
      display: none;
    }
    .damage-callout {
      animation-name: callout-fade;
    }
  }
  @keyframes callout-fade {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes flash {
    from {
      opacity: 0.42;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes burst-release {
    from {
      opacity: 1;
      transform: translate(-50%, -50%) scale(0.05);
    }
    to {
      opacity: 0;
      transform: translate(-50%, -50%) scale(2.8);
    }
  }
  @keyframes breach-shard {
    to {
      opacity: 0;
      transform: rotate(calc(var(--angle) + 160deg)) translateY(-42vmin);
    }
  }
  @keyframes breach-fade {
    0%,
    55% {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes callout {
    from {
      opacity: 1;
      transform: scale(0.7);
    }
    to {
      opacity: 0;
      transform: translateY(-50px) scale(1.2);
    }
  }
  @media (max-width: 700px) {
    .fight-arena {
      height: 56vh;
      min-height: 360px;
    }
    .damage-callout {
      top: 49%;
    }
  }
</style>
