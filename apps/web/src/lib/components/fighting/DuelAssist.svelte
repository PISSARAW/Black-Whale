<script lang="ts">
  import { onMount } from 'svelte'
  import { comboChoices } from '@black-whale/clash/comboChoices'
  import { duelPreferences, loadPreferences } from '$lib/fighting/duelPreferences'
  import { vibrate } from '$lib/fighting/duelReview'
  import { useFightBindings, moveInputHint } from '$lib/fighting/fightControlHints'
  import { fightTouchBindings } from '$lib/fighting/fightTouchHints'
  import type { FightState } from '@black-whale/clash/types'
  export let state: FightState
  export let language: 'fr' | 'en'
  export let touch: boolean
  const bindings = useFightBindings()
  let previous = state.impact?.sequence
  $: if (state.impact && state.impact.sequence !== previous) {
    previous = state.impact.sequence
    if ($duelPreferences.vibration) vibrate(state.impact)
  }
  $: options = $duelPreferences.assist ? comboChoices(state) : []
  $: next = options.find((c) => c.status === 'ready') ?? options.find((c) => c.status === 'confirm')
  onMount(loadPreferences)
</script>

{#if next}
  <div class="next-input" class:touch>
    <kbd>{moveInputHint(next.move.input, touch ? fightTouchBindings(language) : $bindings)}</kbd>
    <span>{language === 'fr' ? next.move.nameFr : next.move.nameEn}</span>
  </div>
{/if}

<style>
  .next-input {
    pointer-events: none;
    position: absolute;
    z-index: 18;
    bottom: 9%;
    left: 50%;
    transform: translateX(-50%);
    background: #07141ded;
    color: #fff4d9;
    padding: 9px 16px;
    display: flex;
    align-items: center;
    gap: 14px;
    border-bottom: 2px solid #ecca87;
    font: 600 0.85rem var(--font-sans);
    max-width: 90%;
  }
  kbd {
    color: #ecca87;
    font: 600 1rem var(--font-mono);
  }
  @media (orientation: landscape) and (max-height: 600px) {
    .next-input.touch {
      bottom: 20%;
      font-size: 0.72rem;
      max-width: 43%;
      padding: 5px;
    }
  }
</style>
