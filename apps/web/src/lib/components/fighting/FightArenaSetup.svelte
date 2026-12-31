<script lang="ts">
  import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
  export let environment: FightEnvironment
  export let language: 'fr' | 'en'
  export let onEnvironment: (environment: FightEnvironment) => void
  $: fr = language === 'fr'
  $: mode = environment.immersive
    ? 'immersive'
    : environment.arenaInteractions
      ? 'interactive'
      : 'competitive'
  function select(value: string) {
    onEnvironment({
      ...environment,
      arenaInteractions: value !== 'competitive',
      immersive: value === 'immersive',
    })
  }
</script>

<label>
  Terrain
  <select value={mode} onchange={(event) => select(event.currentTarget.value)}>
    <option value="competitive"
      >{fr ? 'Compétitif · sans caisses' : 'Competitive · no crates'}</option
    >
    <option value="interactive"
      >{fr ? 'Interactif · couverts destructibles' : 'Interactive · destructible cover'}</option
    >
    <option value="immersive"
      >{fr ? 'Immersif · terrain et témoins' : 'Immersive · terrain and witnesses'}</option
    >
  </select>
</label>
{#if mode === 'immersive'}
  <small
    >{fr
      ? 'Marche contre une caisse pour la pousser. Accroupis-toi derrière pour masquer ton aura ou saute pour la franchir. Les témoins surveillent les deux extrémités.'
      : 'Walk into a crate to push it. Crouch behind it to hide your aura or jump to vault it. Witnesses watch both ends.'}
    {#if environment.stageId === 'observation-deck' || environment.stageId === 'shiso-prairie'}
      {fr ? 'Les rafales dévient les sauts.' : 'Gusts affect jumps.'}
    {/if}</small
  >
{/if}

<style>
  select {
    max-width: 100%;
    min-height: 44px;
    background: #14232d;
    color: #eef6fa;
    border: 1px solid #6b8a9a;
    border-radius: 4px;
    padding: 0.4rem;
    font: inherit;
  }
  small {
    display: block;
    max-width: 52ch;
    color: #ccd9de;
    line-height: 1.45;
  }
</style>
