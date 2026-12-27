<script lang="ts">
  import type { Scenario } from './compare'
  import { vehicles } from './transport'
  export let value: Scenario
  export let fr: boolean
  export let name: string
  const speeds = { walk: 5, air: 120, ship: 30, nen: 1 }
  const labels = fr
    ? { walk: 'Marche', air: 'Air', ship: 'Navire', nen: 'Nen' }
    : { walk: 'Walk', air: 'Air', ship: 'Ship', nen: 'Nen' }
</script>

<fieldset>
  <legend>{name}</legend>
  <select
    aria-label={fr ? 'Transport' : 'Transport'}
    bind:value={value.vehicle}
    on:change={(e) => (value.speed = speeds[e.currentTarget.value as keyof typeof speeds])}
  >
    {#each vehicles as mode (mode)}<option value={mode}>{labels[mode]}</option>{/each}
  </select>
  {#if value.vehicle !== 'nen'}
    <label
      >{value.hours} h<input
        type="range"
        min="0"
        max="1344"
        step="1"
        bind:value={value.hours}
      /></label
    >
    <label
      >{value.speed} km/h<input type="range" min="1" max="1500" bind:value={value.speed} /></label
    >
  {:else}<span>{fr ? 'Vitesse non applicable' : 'Speed constraint disabled'}</span>{/if}
  <label
    >± {Math.round(value.tolerance * 100)} %<input
      type="range"
      min="0"
      max=".5"
      step=".01"
      bind:value={value.tolerance}
    /></label
  >
</fieldset>

<style>
  fieldset {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    border: 1px solid #375159;
    border-radius: 12px;
    padding: 12px;
  }
  legend {
    color: #eacf82;
  }
  label,
  input,
  select {
    display: block;
    width: 100%;
    margin: 2px 0;
    accent-color: #74c9b9;
  }
  select {
    color-scheme: dark;
    background: #122832;
    color: inherit;
    padding: 6px;
    border-radius: 6px;
  }
</style>
