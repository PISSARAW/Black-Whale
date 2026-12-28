<script lang="ts">
  import { daylight, clockText } from './life/solar'
  import { scenarios, sphereModel } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
  let day = 8
  let height = 100
  $: models = scenarios.map(km => sphereModel(km))
  import type { Atlas, Pose } from './types'
  import { centres, geographic, rad } from './geography'
  export let atlas: Atlas
  export let pose: Pose
  const tr = (en: string, fr: string) => atlas.fr ? fr : en
  function change(latitude: string) {
    const url = new URL(location.href)
    url.searchParams.set('latitude', latitude)
    location.assign(url.href)
  }
  $: position = geographic([pose.x, pose.y], atlas.outer, atlas.centre)
  $: sun = daylight(position[1], day)
</script>

<details class="model">
  <summary>{tr('World simulation', 'Simulation du monde')}</summary>
  <label>{tr('Human centre · reloads map', 'Centre humain · recharge la carte')}
    <select value={atlas.centre ?? 30} on:change={(e) => change(e.currentTarget.value)}>
      {#each centres as value}
        <option {value}>{Math.abs(value)}° {value > 0 ? 'N' : value < 0 ? 'S' : ''}</option>
      {/each}
    </select>
  </label>
  <p>{tr('Camera latitude', 'Latitude de la caméra')} ≈ {(position[1]/rad).toFixed(2)}°</p>
  <label>{tr('Compare day of year', 'Comparer le jour de l’année')} · {day}
    <input type="range" min="1" max="365" bind:value={day} />
  </label>
  <p>{tr('Daylight', 'Durée du jour')} ≈ {sun.hours.toFixed(2)} h
    {#if sun.rise !== null && sun.set !== null}
      · {tr('Local solar time', 'Heure solaire locale')} {clockText(sun.rise)} – {clockText(sun.set)}
    {/if}
  </p>
  <label>{tr('Observer height', 'Hauteur de l’observateur')} · {height} m
    <input type="range" min="0" max="5000" bind:value={height} />
  </label>
  <p>{tr('Horizon without refraction · drop at 5 km', 'Horizon sans réfraction · écart à la tangente à 5 km')}</p>
  {#each models as model}
    <p>{model.circumferenceKm / 1000000} M km · {model.horizonKm(height / 1000).toFixed(1)} km
      · {(model.dropKm(5) * 100000).toFixed(1)} cm</p>
  {/each}
</details>

<style>
  .model { padding: .65rem 1rem; font-size: .85rem; line-height: 1.5; }
  summary, select { cursor: pointer; }
  label { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-top: .5rem; }
  input { max-width: 40%; }
  select { font: inherit; color: inherit; background: #142a39; padding: .3rem; border-radius: .4rem; }
  p { margin: .4rem 0; }
</style>
