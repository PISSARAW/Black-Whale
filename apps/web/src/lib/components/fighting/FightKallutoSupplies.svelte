<script lang="ts">
  import { ownedPaperScatters } from '@black-whale/clash/kallutoScatter'
  import { activePaperOwner } from '@black-whale/clash/kallutoSurveillance'
  import type { FightSide, FightState } from '@black-whale/clash/types'
  export let state: FightState
  export let side: FightSide
  export let language: 'fr' | 'en'
  $: kit = state[side].paperKit
  $: visible = side === 'player' || state.mode === 'versus-local' || state.mode === 'training'
  $: loose = ownedPaperScatters(state, activePaperOwner(state, side)).filter(
    (entry) => entry.present && entry.health > 0,
  ).length
</script>

{#if visible && kit}
  <p class="paper-supplies">
    {language === 'fr' ? 'Papier disponible' : 'Available paper'} ·
    {kit.markers}
    {language === 'fr' ? 'marques' : 'markers'} ·
    {kit.salvos}
    {language === 'fr' ? 'salves' : 'salvos'} ·
    {kit.sheets}
    {language === 'fr' ? 'feuilles' : 'sheets'}
  </p>
  {#if kit.confetti?.length}
    <p class="paper-stored">
      {language === 'fr' ? 'Confettis rangés réutilisables' : 'Stored reusable confetti'} · {kit
        .confetti.length}
    </p>
  {/if}
{/if}
{#if visible && loose}
  <p class="paper-loose">
    {language === 'fr' ? 'Papier dispersé réutilisable' : 'Reusable loose paper'} · {loose}
  </p>
{/if}

<style>
  p {
    margin: 0;
    overflow-wrap: anywhere;
  }
</style>
