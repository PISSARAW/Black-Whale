<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import { goto } from '$app/navigation'
  import { base } from '$app/paths'
  import { page } from '$app/stores'
  import { atlasCategories, atlasPlaces, hasAtlasModel, loadAtlasModel } from '$lib/atlasModels'
  import sectorModels from '$lib/assets/sector-models.json'
  import type { makeAtlasViewer } from '$lib/three/atlasViewer'
  import { worldSites } from '$lib/worldPassages'

  const groupedPlaces = atlasCategories.map((label, index) => ({
    label,
    places: atlasPlaces.filter((place) => place.category === index),
  }))
  const documentaryOnly = new Set(['etapes-annoncees', 'campement-biscuit'])
  let canvas: HTMLCanvasElement
  let viewer = $state<ReturnType<typeof makeAtlasViewer>>()
  let status = $state<'loading' | 'ready' | 'missing' | 'error'>('loading')
  let selection = $derived(
    atlasPlaces.find(({ id }) => id === $page.url.searchParams.get('lieu')) ?? atlasPlaces[0],
  )
  let walkDestination = $derived(
    Object.entries(sectorModels).find(
      ([id, model]) => model === selection.id && worldSites.has(id),
    )?.[0],
  )

  function choose(event: Event & { currentTarget: HTMLSelectElement }) {
    const url = new URL($page.url)
    url.searchParams.set('lieu', event.currentTarget.value)
    void goto(url, { keepFocus: true, noScroll: true })
  }

  $effect(() => {
    const id = selection.id
    status = 'loading'
    let active = true
    let current: ReturnType<typeof makeAtlasViewer> | undefined
    const pending = loadAtlasModel(id)
    if (!pending) {
      status = 'missing'
      return
    }

    Promise.all([pending, import('$lib/three/atlasViewer'), import('$lib/three/disposeMeshes')])
      .then(([{ build }, { makeAtlasViewer }, { disposeMeshes }]) => {
        if (!active) return
        let model
        try {
          model = build()
          current = makeAtlasViewer(canvas, model)
          viewer = current
          status = 'ready'
        } catch {
          if (model) disposeMeshes(model)
          status = 'error'
        }
      })
      .catch(() => {
        if (active) status = 'error'
      })

    return () => {
      active = false
      current?.dispose()
      viewer = undefined
    }
  })
</script>

<Metadata
  path="/lieux"
  title="Atlas 3D des lieux de Greed Island"
  description="Explorez les villes et les secteurs de Greed Island en 3D, avec leurs plans et leurs liens vers le jeu de fans Hunter × Hunter."
  kind="CollectionPage"
/>

<main>
  <nav aria-label="Vues de l’atlas">
    <a href={`${base}/cartographie/index.html`}>Carte générale</a>
    <a href={`${base}/personnages`}>Registre des personnages</a>
    <a href={`${base}/cartographie/secteurs.html?lieu=${selection.id}`}>Plan du secteur</a>
    <a href={`${base}/personnages`}>Registre des personnages</a>
    {#if walkDestination}
      <a href={`${base}/?secteur=${walkDestination}`}>Y aller à pied</a>
    {/if}
    <span aria-current="page">Lieux en 3D</span>
  </nav>

  <div class="top">
    <div>
      <h1>{selection.name}</h1>
      {#if selection.category === 2 || documentaryOnly.has(selection.id)}
        <p>
          Interprétation 3D d’après une description. La forme et l’emplacement exacts restent
          indéterminés.
        </p>
      {/if}
    </div>
    <label>
      Lieu
      <select value={selection.id} onchange={choose}>
        {#each groupedPlaces as group (group.label)}
          <optgroup label={group.label}>
            {#each group.places as place (place.id)}
              <option value={place.id} disabled={!hasAtlasModel(place.id)}>{place.name}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
    </label>
  </div>

  <div class="viewport" aria-busy={status === 'loading'}>
    <canvas bind:this={canvas} aria-label={`Modèle 3D de ${selection.name}`}></canvas>
    {#if status !== 'ready'}
      <p class="status" role="status">
        {status === 'error'
          ? 'La vue 3D est indisponible sur cet appareil.'
          : status === 'missing'
            ? 'La maquette de ce lieu est en préparation.'
            : 'Chargement de la maquette…'}
      </p>
    {/if}
  </div>

  <div class="controls" aria-label="Caméra">
    <button
      disabled={!viewer}
      onclick={() => viewer?.turn(-Math.PI / 8)}
      aria-label="Tourner à gauche">↶</button
    >
    <button
      disabled={!viewer}
      onclick={() => viewer?.turn(Math.PI / 8)}
      aria-label="Tourner à droite">↷</button
    >
    <button disabled={!viewer} onclick={() => viewer?.zoom(0.82)} aria-label="Agrandir">+</button>
    <button disabled={!viewer} onclick={() => viewer?.zoom(1.22)} aria-label="Réduire">−</button>
    <button disabled={!viewer} onclick={() => viewer?.reset()}>Recentrer</button>
  </div>
</main>

<style>
  :global(body) {
    margin: 0;
    color: #e9e9da;
    background: #101b1a;
    font:
      1rem/1.5 system-ui,
      sans-serif;
  }
  main {
    max-width: 75rem;
    margin: auto;
    padding: 1rem clamp(0.65rem, 3vw, 2rem);
  }
  nav,
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
  nav {
    padding-bottom: 0.8rem;
    border-bottom: 1px solid #53635a;
  }
  nav > :not(:first-child) {
    margin-left: 0.35rem;
  }
  a {
    color: #e5c28a;
  }
  .top {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(14rem, 22rem);
    gap: 0.75rem;
    align-items: end;
    margin: 1rem 0 0.75rem;
  }
  h1 {
    font:
      500 clamp(1.55rem, 3.5vw, 3rem)/1.07 Georgia,
      serif;
    margin: 0;
  }
  p {
    color: #cad7cc;
    margin: 0.6rem 0 0;
  }
  label {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
    color: #d3ddce;
    font-size: 0.85rem;
  }
  select,
  button {
    font: inherit;
    color: #ecebdb;
    background: #263a33;
    border: 1px solid #697b6d;
    border-radius: 0.35rem;
    padding: 0.35rem 0.55rem;
  }
  select {
    width: 100%;
  }
  button {
    cursor: pointer;
    min-width: 2.45rem;
  }
  button:disabled {
    cursor: default;
    opacity: 0.45;
  }
  .viewport {
    position: relative;
    border: 1px solid #647970;
    border-radius: 0.45rem;
    overflow: hidden;
    background: #162322;
  }
  canvas {
    display: block;
    width: 100%;
    height: clamp(16rem, 62dvh, 42rem);
    touch-action: none;
  }
  .status {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 1rem;
    text-align: center;
    pointer-events: none;
  }
  .controls {
    margin-top: 0.75rem;
  }
  @media (max-width: 42rem) {
    .top {
      grid-template-columns: minmax(0, 1fr);
      align-items: start;
    }
  }
</style>
