<script lang="ts">
  import type { Atlas } from '../types'
  import { settings } from './settings'
  import { region } from '../nature/region'
  import WeatherPanel from './WeatherPanel.svelte'
  export let atlas: Atlas
  const controls = settings(region(atlas)),
    fr = atlas.fr
</script>

<details>
  <summary>{fr ? 'Monde vivant' : 'Living world'}</summary>
  <WeatherPanel {controls} {fr} />
  <button
    aria-pressed={$controls.activity}
    on:click={() => ($controls.activity = !$controls.activity)}
    >{fr ? 'Circulation et lumières' : 'Traffic and lights'}</button
  >
  <p>
    {fr
      ? 'Simulation sur le relief, le plan urbain et dans la rue. Un cycle dure trois minutes.'
      : 'Simulated on terrain, city plans and streets. One cycle lasts three minutes.'}
  </p>
</details>

<style>
  summary {
    cursor: pointer;
  }
  details {
    margin: 0.65rem 0;
  }
  details :global(button[aria-pressed='true']) {
    outline: 1px solid #e6bf77;
  }
  p {
    font-size: 0.84rem;
  }
</style>
