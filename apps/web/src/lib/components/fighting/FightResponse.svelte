<script lang="ts">
  import { moveResponse } from '$lib/fighting/moveResponse'
  import type { FighterId } from '@black-whale/clash/types'
  import type { FighterMove } from '@black-whale/clash/movesetTypes'
  export let fighterId: FighterId
  export let move: FighterMove
  export let language: 'fr' | 'en'
  $: advice = moveResponse(fighterId, move)
</script>

{#if advice}
  <small data-move-response={move.id}
    >{language === 'fr' ? 'Défense' : 'Defense'} · {advice.text[language === 'fr' ? 0 : 1]}</small
  >
{/if}

<style>
  small {
    grid-column: 1/-1;
    color: #92dbcb;
    font-size: 0.72rem;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
</style>
