<script lang="ts">
  import type { FightState } from '@black-whale/clash/types'
  import { tick } from 'svelte'
  import FightScene from '$lib/components/fighting/FightScene.svelte'
  import FightHud from '$lib/components/fighting/FightHud.svelte'
  import StagePicker from '$lib/components/fighting/StagePicker.svelte'
  import { createFightState } from '@black-whale/clash/fightState'
  import {
    createFightEnvironment,
    type FightEnvironment,
  } from '@black-whale/clash/fightEnvironment'
  import { STAGE_BACKGROUND_SCENES } from '$lib/fighting/stageBackgroundScenes'
  import { FIGHT_STAGES, type FightStageId } from '@black-whale/clash/stages'

  let environment = createFightEnvironment({ stageId: 'royal-salon' })
  let state: FightState = fresh()
  let language: 'fr' | 'en' = 'fr'
  function fresh() {
    return {
      ...createFightState('kurapika', 'hisoka', { environment, mode: 'versus-local' }),
      phase: 'fighting' as const,
    }
  }
  function choose(next: FightEnvironment) {
    environment = next
    state = fresh()
  }
  export function stages() {
    return FIGHT_STAGES
  }
  export async function showStage(id: FightStageId, view = 'normal') {
    environment = createFightEnvironment({ stageId: id })
    const biscuit = view === 'biscuit'
    const base = createFightState(
      biscuit ? 'biscuit' : 'kurapika',
      biscuit ? 'biscuit' : 'hisoka',
      {
        environment,
        mode: 'versus-local',
      },
    )
    state = {
      ...base,
      phase: 'fighting',
      previousPositions: undefined,
      player: { ...base.player, x: view === 'edges' ? 0 : 25, biscuitTrueForm: biscuit },
      opponent: { ...base.opponent, x: view === 'edges' ? 100 : 75, biscuitTrueForm: biscuit },
    }
    await tick()
  }
  export function backgroundRecipe(id: FightStageId = environment.stageId) {
    return STAGE_BACKGROUND_SCENES[id]
  }
  export async function backgroundSignal(kind: 'impact' | 'finish') {
    if (kind === 'finish') state = { ...state, phase: 'finished', winner: 'player' }
    else
      state = {
        ...state,
        impact: {
          sequence: (state.impact?.sequence ?? 0) + 1,
          attacker: 'player',
          kind: 'heavy',
          damage: 1,
          blocked: false,
          parried: false,
          critical: false,
          knockdown: false,
          counterHit: false,
          punish: false,
          antiAir: false,
          wallSplat: false,
          invulnerable: false,
          comboHits: 1,
          damageScale: 1,
          points: 0,
          zone: 'torso',
          concealed: false,
          avoided: false,
          projectileId: null,
          position: { x: 50, y: 5 },
        },
      }
    await tick()
  }
  export async function setLanguage(next: 'fr' | 'en') {
    language = next
    await tick()
  }
</script>

<main>
  <h1>{FIGHT_STAGES.find((stage) => stage.id === environment.stageId)?.nameFr}</h1>
  <div class="fight-arena">
    <FightHud {state} {language} detailed={false} />
    {#key `${environment.stageId}:${state.player.id}:${state.opponent.id}`}
      <FightScene {state} stageId={environment.stageId} {language} />
    {/key}
  </div>
  <StagePicker {environment} {language} onSelect={choose} />
</main>

<style>
  :global(body) {
    margin: 0;
    background: #080f15;
  }
  main {
    padding: 12px;
    max-width: 1200px;
    margin: auto;
  }
  h1 {
    color: #e6edf1;
    font-size: 1rem;
    margin: 0 0 12px;
  }
  .fight-arena {
    position: relative;
    overflow: hidden;
    min-height: 360px;
    height: min(68vh, 720px);
  }
  @media (max-width: 700px) {
    .fight-arena {
      height: 56vh;
    }
  }
</style>
