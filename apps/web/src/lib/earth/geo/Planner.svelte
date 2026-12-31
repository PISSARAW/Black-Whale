<script lang="ts">
  import { planet } from '../../../../../../packages/canon-compiler/src/geography/atlas/planet'
  import { onMount } from 'svelte'
  import type { Atlas, XY } from '../types'
  import type { Viewer } from '../viewer'
  import { region } from '../nature/region'
  import { speeds, type Mode } from './transit'
  import { area } from './area'
  import { plan } from './planner'
  import { leg, length } from './sphere'
  export let atlas: Atlas
  export let viewer: Viewer
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const labels = {
    air: tr('Flight', 'Vol'),
    foot: tr('Walking', 'Marche'),
    boat: tr('Boat', 'Bateau'),
    road: tr('Road network', 'Réseau routier'),
  }
  const errors: Record<string, string> = {
    water: tr('Water crossing', 'Eau à franchir'),
    land: tr('Land crossing', 'Terre à franchir'),
    border: tr('Closed border', 'Frontière fermée'),
    risk: tr('Danger zone', 'Zone dangereuse'),
    height: tr('Relief above limit', 'Relief au-dessus du seuil'),
    unknown: tr('Terrain unavailable', 'Terrain indisponible'),
  }
  const pins = atlas.pins.filter((p) => p.survey && p.survey.precision !== 'unknown')
  let box: HTMLDetailsElement,
    open = false,
    pick = false,
    polygon = false
  let selected = 0,
    stops: { at: XY; name: string }[] = []
  let mode: Mode = 'air',
    radius = planet.radiusKm,
    speed = 650,
    avoid = false,
    closed = false,
    ceiling = 100
  function add(at: XY, name = tr('Map point', 'Point libre')) {
    if (stops.length < 12) stops = [...stops, { at, name }]
  }
  function choose() {
    const p = pins[selected]
    if (p) add(p.at, p.label)
  }
  $: points = stops.map((s) => s.at)
  $: valid = radius > 0 && radius <= 1000000 && speed > 0 && speed <= 100000
  $: square = polygon ? area(points, radius, atlas.outer) : undefined
  $: result =
    open && !polygon && valid
      ? plan(atlas, points, { mode, speed, radius, avoid, closed, ceiling: ceiling / 100 })
      : undefined
  $: path =
    polygon && points.length >= 3
      ? points.flatMap((p, i) =>
          leg(p, points[(i + 1) % points.length]!, { count: 24, outer: atlas.outer }),
        )
      : (result?.points ?? [])
  $: if (viewer)
    viewer.sketch(
      open ? { points, path, blocked: !!result?.blocked, pick: pick ? add : undefined } : undefined,
    )
  onMount(() => {
    const panel = box.closest('.panel')
    const observer = new MutationObserver(() => {
      if (panel?.hasAttribute('hidden')) pick = false
    })
    if (panel) observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] })
    const timer = window.setInterval(() => {
      if (region(atlas).layers || !atlas.patches.length) {
        stops = [...stops]
        clearInterval(timer)
      }
    }, 500)
    return () => {
      observer.disconnect()
      clearInterval(timer)
      viewer.sketch()
    }
  })
</script>

<details bind:this={box} bind:open>
  <summary>{tr('Measure and plan', 'Mesures et itinéraires')}</summary>
  {#if open}
    <p>
      {tr(
        'Simulation only. Adjust the assumed planetary radius. Relief is a relative index.',
        'Simulation. Ajuste le rayon supposé de la planète. Le relief est un indice relatif.',
      )}
    </p>
    <label
      >{tr('Radius in km', 'Rayon en km')}
      <input type="number" min="1" step="any" max="1000000" bind:value={radius} /></label
    >
    <label
      ><input type="checkbox" bind:checked={polygon} />{tr(
        'Polygon area',
        'Superficie du polygone',
      )}</label
    >
    <select aria-label={tr('Waypoint', 'Étape')} bind:value={selected}
      >{#each pins as pin, i (pin.id)}<option value={i}>{pin.label}</option>{/each}</select
    >
    <button disabled={stops.length >= 12} on:click={choose}>{tr('Add place', 'Ajouter')}</button>
    <button aria-pressed={pick} on:click={() => (pick = !pick)}
      >{tr('Pick on map', 'Pointer sur la carte')}</button
    >
    <ol>
      {#each stops as stop, i (i)}<li>
          <button on:click={() => viewer.flyTo(stop.at, 9)}>{stop.name}</button>
        </li>{/each}
    </ol>
    <button disabled={!stops.length} on:click={() => (stops = stops.slice(0, -1))}
      >{tr('Undo', 'Annuler')}</button
    >
    <button
      on:click={() => {
        stops = []
        pick = false
      }}>{tr('Clear', 'Effacer')}</button
    >
    {#if polygon}
      {#if points.length >= 3}<p>
          {square == null
            ? tr('Check polygon vertices', 'Vérifie les sommets du polygone')
            : square.toFixed(2) + ' km²'}
        </p>{/if}
    {:else}
      <label
        >{tr('Transport', 'Transport')}
        <select
          value={mode}
          on:change={(e) => {
            mode = e.currentTarget.value as Mode
            speed = speeds[mode]
          }}
        >
          {#each Object.entries(labels) as [key, label] (key)}<option value={key}>{label}</option
            >{/each}
        </select></label
      >
      <label>km/h <input type="number" min="0.1" max="100000" bind:value={speed} /></label>
      {#if mode === 'foot'}<label
          >{tr('Maximum relief', 'Relief maximal')}
          {ceiling}% <input type="range" min="0" max="100" bind:value={ceiling} /></label
        >{/if}
      <label
        ><input type="checkbox" bind:checked={closed} />{tr(
          'Forbid border crossings',
          'Interdire les passages de frontière',
        )}</label
      >
      <label
        ><input type="checkbox" bind:checked={avoid} />{tr(
          'Avoid mapped threats within 2°',
          'Éviter les dangers cartographiés à moins de 2°',
        )}</label
      >
      {#if points.length > 1}
        <p>{tr('Direct', 'Direct')} · {length(points, atlas.outer).toFixed(3)}°</p>
        {#if !valid}<p>{tr('Check radius and speed', 'Vérifie le rayon et la vitesse')}</p>
        {:else if result}
          <p role="status">
            {result.distance.toFixed(2)} km · {result.blocked
              ? errors[result.blocked]
              : result.hours?.toFixed(2) + ' h'}
          </p>
          <p>
            {tr('Detours', 'Détours')} · {result.detours} · {tr('Territories', 'Territoires')} · {result.territories.join(
              ', ',
            ) || '—'}
          </p>
          {#if result.risks.length}<p>⚠ {result.risks.join(', ')}</p>{/if}
          {#if result.known}
            <p>
              {tr('Peak', 'Sommet')} · {(result.peak * 100).toFixed(1)}% · {tr('Water', 'Eau')} · {result.water.toFixed(
                3,
              )}°
            </p>
            <svg
              viewBox="0 0 300 65"
              role="img"
              aria-label={tr('Relative elevation', 'Relief relatif')}
              ><polyline
                fill="none"
                stroke="#74e4c9"
                stroke-width="2"
                points={result.heights
                  .map((h, i) =>
                    [(i * 300) / Math.max(1, result.heights.length - 1), 63 - h * 60].join(','),
                  )
                  .join(' ')}
              /></svg
            >
          {/if}
          <p>
            {tr(
              'Sampled paths only. Red marks a blocked option.',
              'Tracés échantillonnés. Le rouge signale une option bloquée.',
            )}
          </p>
        {:else}<p>{tr('No connected road', 'Pas de route continue')}</p>{/if}
      {/if}
    {/if}
  {/if}
</details>

<style>
  summary {
    cursor: pointer;
  }
  details {
    margin: 0.65rem 0;
    font-size: 0.85rem;
  }
  label,
  select {
    display: block;
    margin: 0.45rem 0;
  }
  input[type='number'] {
    width: 8em;
  }
  button {
    margin: 0.16rem;
  }
  svg {
    width: 100%;
    background: #102631;
  }
  ol {
    max-height: 22vh;
    overflow: auto;
  }
</style>
