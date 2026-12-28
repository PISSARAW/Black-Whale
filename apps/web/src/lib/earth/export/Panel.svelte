<script lang="ts">
  import { onMount } from 'svelte'
  import { readBook } from '../bridge/book'
  import type { Atlas } from '../types'
  import type { Trail } from '../trails/types'
  import { vector } from './map'
  import { course } from '../styles/expedition'
  import { sheet, type Scope, type Selection } from './sheet'
  import { png, svgFile, download } from './files'
  import { printAtlas } from './print'
  import { csv, register } from './register'
  import { link, shareFile, shareLink } from './share'
  export let atlas: Atlas
  export let trails: Trail[] = []
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const crossing = course(atlas)
  let open = false,
    route = false,
    busy = false,
    scope: Scope = 'world',
    index = 0
  let favorites: string[] = [],
    width: 1920 | 3840 = 1920
  let status = '',
    prepared: File | undefined,
    manual = ''
  onMount(() => {
    const refresh = () => (favorites = readBook().favorites)
    refresh()
    window.addEventListener('earth-book-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('earth-book-changed', refresh)
      window.removeEventListener('storage', refresh)
    }
  })
  $: selection = { scope, favorites, trail: trails[index] } as Selection
  $: count = sheet(atlas, selection).length
  $: svg = open && count ? vector(atlas, selection, route) : ''
  $: name = 'hunter-earth-' + scope + '-' + (atlas.limit ?? 'all')
  $: reset(svg, width, selection)
  function reset(..._changes: unknown[]) {
    prepared = undefined
    manual = ''
    status = ''
  }
  async function attempt(action: () => void | Promise<void>) {
    busy = true
    status = ''
    manual = ''
    try {
      await action()
    } catch (error) {
      status =
        error instanceof Error && error.name === 'AbortError'
          ? tr('Cancelled', 'Annulé')
          : tr(
              'Action failed. Check permissions or try a smaller file.',
              'Échec. Vérifie les autorisations ou essaie un fichier plus léger.',
            )
    } finally {
      busy = false
    }
  }
  async function prepare() {
    const before = selection
    const image = await png(svg, width)
    if (before === selection)
      prepared = new File([image], name + '-' + width + '.png', { type: 'image/png' })
  }
  async function send() {
    if (prepared && !(await shareFile(prepared))) {
      download(prepared, prepared.name)
      status = tr(
        'Sharing unavailable. Download started.',
        'Partage indisponible. Téléchargement lancé.',
      )
    }
  }
  async function sendLink() {
    const url = link(location.origin, atlas, selection)
    try {
      if ((await shareLink(url)) === 'copied') status = tr('Link copied', 'Lien copié')
    } catch (e) {
      manual = url
      throw e
    }
  }
  function save(format: 'csv' | 'json') {
    const rows = register(atlas, selection)
    const data = format === 'csv' ? csv(rows) : JSON.stringify(rows, null, 2)
    download(
      new Blob([data], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' }),
      name + '.' + format,
    )
  }
</script>

<details bind:open>
  <summary>{tr('Export & print', 'Exporter et imprimer')}</summary>
  {#if open}
    <fieldset disabled={busy}>
      <label
        >{tr('Map', 'Carte')}
        <select bind:value={scope}>
          <option value="world">{tr('World', 'Monde')}</option>
          <option value="human">{tr('Human world', 'Monde humain')}</option>
          <option value="countries">{tr('Countries', 'Pays')}</option>
          <option value="favorites">{tr('Favorites', 'Favoris')}</option>
          {#if trails.length}<option value="trail"
              >{tr('Trail locations', 'Lieux du parcours')}</option
            >{/if}
        </select></label
      >
      {#if scope === 'trail'}<select aria-label={tr('Trail', 'Parcours')} bind:value={index}
          >{#each trails as t, i (t.key)}<option value={i}>{t.name}</option>{/each}</select
        >{/if}
      {#if scope === 'world' && crossing}<label
          ><input type="checkbox" bind:checked={route} />{tr(
            'Estimated crossing',
            'Traversée estimée',
          )}</label
        >{/if}
      {#if count}
        <img
          alt={tr('Atlas preview', 'Aperçu de l’atlas')}
          src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}
        />
        <p>
          {count}
          {tr(
            'entries · XY grid from top left, 0 to 1. Unknown positions omitted on map.',
            'entrées · Grille XY de 0 à 1 depuis le coin haut gauche. Positions inconnues omises sur la carte.',
          )}
        </p>
        <button on:click={() => attempt(() => download(svgFile(svg), name + '.svg'))}>SVG</button>
        <button on:click={() => attempt(() => save('csv'))}>CSV</button>
        <button on:click={() => attempt(() => save('json'))}>JSON</button>
        <button on:click={() => attempt(() => printAtlas(atlas, selection, route))}
          >{tr('Print atlas / PDF', 'Imprimer l’atlas / PDF')}</button
        >
        <div>
          <select bind:value={width} aria-label="PNG"
            ><option value={1920}>1920 × 1080</option><option value={3840}>3840 × 2160</option
            ></select
          >
          {#if prepared}<button on:click={() => prepared && download(prepared, prepared.name)}
              >{tr('Download PNG', 'Télécharger le PNG')}</button
            ><button on:click={() => attempt(send)}>{tr('Share PNG', 'Partager le PNG')}</button>
          {:else}<button on:click={() => attempt(prepare)}
              >{tr('Prepare PNG', 'Préparer le PNG')}</button
            >{/if}
        </div>
      {:else}<p>{tr('No places in this selection', 'Aucun lieu dans cette sélection')}</p>{/if}
      <button on:click={() => attempt(sendLink)}
        >{scope === 'trail'
          ? tr('Share trail link', 'Partager le lien du parcours')
          : tr('Share edition link', 'Partager le lien de cette édition')}</button
      >
      {#if manual}<input aria-label={tr('Link', 'Lien')} readonly value={manual} />{/if}
    </fieldset>
    <p role="status">{busy ? tr('Preparing…', 'Préparation…') : status}</p>
  {/if}
</details>

<style>
  summary {
    cursor: pointer;
    color: #a6e6db;
  }
  fieldset {
    border: 0;
    padding: 0;
    min-width: 0;
  }
  select,
  input {
    max-width: 100%;
  }
  img {
    display: block;
    width: 100%;
    margin-top: 0.7rem;
    border-radius: 0.5rem;
  }
  div,
  label {
    display: block;
    margin: 0.5rem 0;
  }
  p {
    font-size: 0.85rem;
  }
  button {
    margin: 0.2rem;
  }
</style>
