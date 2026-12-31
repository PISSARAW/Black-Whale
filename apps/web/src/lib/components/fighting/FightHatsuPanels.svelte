<script lang="ts">
  import FightRetrospectiveArsenal from './FightRetrospectiveArsenal.svelte'
  import FightChrolloLiveBook from './FightChrolloLiveBook.svelte'
  import FightKurapikaLiveChains from './FightKurapikaLiveChains.svelte'
  import { performArsenalAction } from '@black-whale/clash/arsenalExecution'
  import { observeFightCommand } from '@black-whale/clash/commandFeedback'
  import FightKallutoPaper from './FightKallutoPaper.svelte'
  import { selectPaperTarget, selectPaperCommand } from '@black-whale/clash/kallutoPaper'
  import { speakBattleWords } from '@black-whale/clash/battleConversation'
  import { runOutsideEasterEgg } from '@black-whale/clash/easterEggs'

  import FightBashoPoem from './FightBashoPoem.svelte'
  import FightMoonlightPanel from './FightMoonlightPanel.svelte'
  import FightBloodyMary from './FightBloodyMary.svelte'
  import { composeBashoPoem } from '@black-whale/clash/bashoAction'
  import { commandMary } from '@black-whale/clash/bloodyMaryAction'
  import {
    offerMoonlightContract,
    respondMoonlightContract,
  } from '@black-whale/clash/moonlightContract'
  import type { AuraAttackOptions } from '@black-whale/clash/auraAttackAction'
  import type { FightSide, FightState } from '@black-whale/clash/types'
  import type { ReplayCommand } from '@black-whale/clash/fightReplayTypes'
  export let state: FightState
  export let language: 'fr' | 'en'
  export let paused: boolean
  export let onAction: (action: (state: FightState) => FightState) => void
  export let onEditing: () => void
  export let perform: (options: AuraAttackOptions) => FightState
  export let onCommand: ((command: ReplayCommand) => void) | undefined = undefined
  export let replay = false
  function dispatch(side: FightSide, action: (state: FightState) => FightState) {
    onAction((current) =>
      observeFightCommand(current, { side, action: 'utility' }, (next) =>
        runOutsideEasterEgg(next, side, action),
      ),
    )
  }
</script>

{#if onCommand && state.player.id === 'kurapika' && state.phase === 'fighting' && !paused}
  <FightKurapikaLiveChains
    {state}
    {language}
    {replay}
    actions={{ queueAction: onAction, queueCommand: onCommand }}
  />
{/if}

{#each ['player', 'opponent'] as seat (seat)}
  {@const side = seat as FightSide}
  {#if onCommand && state[side].id === 'chrollo' && (side === 'player' || state.mode === 'versus-local') && state.phase === 'fighting' && !paused}
    <FightChrolloLiveBook
      {state}
      {language}
      {side}
      readOnly={replay}
      actions={{ queueAction: onAction, queueCommand: onCommand }}
    />
  {/if}
{/each}

<FightRetrospectiveArsenal
  {state}
  {language}
  {paused}
  onUse={(side, command) =>
    dispatch(side, (current) => performArsenalAction({ state: current, side, command }, perform))}
/>

<FightBloodyMary
  {state}
  {language}
  {paused}
  onCommand={(side, command) =>
    dispatch(side, (current) => commandMary({ state: current, side, command }, perform))}
/>
<FightBashoPoem
  {state}
  {language}
  {paused}
  {onEditing}
  onCompose={(side, text, loan) =>
    dispatch(side, (current) => composeBashoPoem({ state: current, side, text, loan }, perform))}
/>
<FightMoonlightPanel
  {state}
  {language}
  {paused}
  onOffer={(side, clause) =>
    dispatch(side, (current) => offerMoonlightContract({ state: current, side, clause }))}
  onRespond={(side, accept) =>
    dispatch(side, (current) => respondMoonlightContract({ state: current, side, accept }))}
/>

<FightKallutoPaper
  {onEditing}
  {state}
  {language}
  {paused}
  onZone={(side, zone) => dispatch(side, (current) => selectPaperTarget(current, side, zone))}
  onCommand={(side, command) =>
    dispatch(side, (current) => selectPaperCommand(current, side, command))}
  onUse={(side, command) =>
    dispatch(side, (current) =>
      perform({
        state: current,
        side,
        kind: 'special',
        auraCharged: false,
        moveId: `kalluto:${command === 'plant' ? 'neutralSpecial' : command === 'serpent' ? 'forwardSpecial' : 'backSpecial'}`,
      }),
    )}
  onSpeak={(side, words) => dispatch(side, (current) => speakBattleWords(current, side, words))}
/>
