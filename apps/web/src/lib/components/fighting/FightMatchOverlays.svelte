<script lang="ts">
  import FightVowLab from './FightVowLab.svelte'
  import FightCeremony from './FightCeremony.svelte'
  import FightResults from './FightResults.svelte'
  import FightRivalryRules from './FightRivalryRules.svelte'
  import type { FightState } from '@black-whale/clash/types'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { fightingCopy } from '../../../routes/fighting/fightingCopy'
  export let onEnding: (() => void) | undefined = undefined
  export let state: FightState
  export let language: 'fr' | 'en'
  export let replay = false
  export let islandDuel = false
  export let introEnabled = false
  export let startFight: () => void
  export let rematch: () => void
  export let continueMatch: () => void
  export let chooseAgain: () => void
  export let quitFight: () => void
  $: copy = fightingCopy(language)
</script>

{#if state.phase === 'ready' && !replay && !introEnabled}
  <div class="match-overlay ready-overlay" class:lab={state.mode === 'training'}>
    <FightCeremony {state} {language} />
    <p>
      {fighterDefinition(state.player.id).name} <span>VS</span>
      {fighterDefinition(state.opponent.id).name}
    </p>
    <h2>{copy.ready}</h2>
    <FightRivalryRules {state} {language} />
    {#if state.mode === 'training'}<FightVowLab bind:state {language} />{/if}
    <button type="button" onclick={startFight}>{copy.fight}</button>
  </div>
{:else if state.phase === 'finished' && !replay}
  <FightResults
    {state}
    {language}
    {islandDuel}
    {onEnding}
    onRematch={rematch}
    onContinue={continueMatch}
    onChoose={chooseAgain}
    onQuit={quitFight}
  />
{/if}

<style>
  .ready-overlay.lab {
    overflow-y: auto;
    align-content: safe center;
    padding: 0.75rem;
    box-sizing: border-box;
  }
</style>
