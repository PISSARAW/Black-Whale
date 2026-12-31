<script lang="ts">
  import OnlineLibrary from './OnlineLibrary.svelte'
  import { onMount } from 'svelte'
  import { foldSearch } from '@black-whale/archive/search/text'
  import {
    deckName,
    firstDeck,
    initialLayer,
    maxPlans,
    maxFileSize,
    readPlan,
    type Plan,
  } from './atlas'
  import Thumbnail from './Thumbnail.svelte'
  import { fromCSV } from './csv'
  import type { Route } from './routing'
  import type { Layer } from './atlas'
  import type { Shelf } from './shelf'
  import type { Story } from './narrative'
  import { project } from './narrative'
  import ToolIcon from './ToolIcon.svelte'
  let {
    fr,
    plans,
    cap,
    index,
    open,
    close,
    load,
    route,
    story,
    shelf,
    favorite,
    restore,
    visit,
  }: {
    fr: boolean
    plans: Plan[]
    cap: number
    index: number
    open: (slot: number) => void
    close: () => void
    load: (plan: Plan) => void
    route: (l: Layer) => Route
    story: Story
    shelf: Shelf
    favorite: (slot: number) => void
    visit: (id: string) => void
    restore: (slot: number, plan: Plan) => void
  } = $props()
  let dialog: HTMLDialogElement
  let input: HTMLInputElement = $state()!
  let text = $state('')
  let error = $state('')
  let revisions = $state(-1)
  let tab = $state(0)
  let order = $state('recent')
  function star(i: number) {
    return !!shelf.entries[i]?.favorite
  }
  let rows = $derived(
    plans
      .map((plan, slot) => ({ plan, slot }))
      .filter(({ plan }) => plan.chapter <= cap && foldSearch(plan.name).includes(foldSearch(text)))
      .filter(({ slot }) => order !== 'favorites' || star(slot))
      .map(({ slot, plan }) => ({ slot, plan: project(plan, story) }))
      .sort((a, b) =>
        order === 'name'
          ? a.plan.name.localeCompare(b.plan.name)
          : (b.plan.modified ?? 0) - (a.plan.modified ?? 0),
      ),
  )
  let date = $derived(
    new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
  )
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
  async function read(file?: File) {
    if (!file) return
    error = ''
    try {
      if (file.size > maxFileSize) throw Error('size')
      const raw = await file.text()
      const plan = /\.csv$/i.test(file.name)
        ? fromCSV(raw, file.name.slice(0, -4), cap)
        : readPlan(JSON.parse(raw))
      if (plan.chapter > cap) {
        error =
          (fr ? 'Carte masquée jusqu’au chapitre ' : 'Map hidden until chapter ') + plan.chapter
        return
      }
      if (dialog.open) load(plan)
    } catch {
      error = fr
        ? 'Fichier invalide. Choisis une carte Hunter My Maps JSON ou un CSV de repères.'
        : 'Invalid file. Choose a Hunter My Maps JSON file or a pin CSV.'
    } finally {
      input.value = ''
    }
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="maps-library">
  <header>
    <h2 id="maps-library">{fr ? 'Mes cartes' : 'My maps'}</h2>
    <small>{plans.length} / {maxPlans}</small>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ToolIcon name="close" /></button
    >
  </header>
  <nav>
    {#each fr ? ['Sur cet appareil', 'En ligne', 'Galerie'] : ['This device', 'Online', 'Gallery'] as name, i (i)}
      <button aria-pressed={tab === i} onclick={() => (tab = i)}>{name}</button>
    {/each}
  </nav>
  {#if tab !== 0}<OnlineLibrary {fr} mine={tab === 1} {visit} />{:else}
    <div class="actions">
      <input
        type="search"
        bind:value={text}
        placeholder={fr ? 'Rechercher une carte' : 'Search maps'}
        aria-label={fr ? 'Rechercher une carte' : 'Search maps'}
      />
      <input
        type="file"
        accept=".json,application/json,.csv,text/csv"
        hidden
        bind:this={input}
        onchange={() => read(input.files?.[0])}
      />
      <button onclick={() => input.click()}
        ><ToolIcon name="import" />{fr ? 'Importer' : 'Import'}</button
      >
      <button class="gold" onclick={() => open(-1)}
        ><ToolIcon name="plus" />{fr ? 'Nouvelle carte' : 'New map'}</button
      >
    </div>
    <div class="sort">
      <select aria-label={fr ? 'Classer les cartes' : 'Sort maps'} bind:value={order}>
        <option value="recent">{fr ? 'Modifications récentes' : 'Recently modified'}</option>
        <option value="name">{fr ? 'Nom de la carte' : 'Map name'}</option>
        <option value="favorites">{fr ? 'Favoris' : 'Favorites'}</option>
      </select>
      <small>{fr ? 'Sur cet appareil' : 'On this device'}</small>
    </div>
    <details>
      <summary>{fr ? 'Format CSV des repères' : 'Pin CSV format'}</summary>
      <p>
        {fr ? 'Colonnes requises' : 'Required columns'} · deck, x, y<br />deck,x,y,label,layer<br
        />2,350,240,Entrée,Patrouille<br />x ∈ [0,1000] · y ∈ [0,600]
      </p>
    </details>
    {#if error}<p class="notice" role="alert">{error}</p>{/if}
    {#each rows as { plan, slot } (slot)}
      {@const deck = firstDeck(plan.layers[initialLayer(plan)]) ?? 'tier-1'}
      {@const name = plan.name || (fr ? 'Carte sans titre ' : 'Untitled map ') + (slot + 1)}
      {@const versions =
        plan !== plans[slot]
          ? []
          : (shelf.entries[slot]?.versions ?? []).filter(
              (v) => v.chapter <= cap && project(v, story) === v,
            )}
      <div class="record">
        <button
          class="entry"
          aria-label={name}
          aria-current={slot === index}
          onclick={() => open(slot)}
        >
          <Thumbnail {deck} {plan} {route} />
          <span
            ><strong>{name}</strong><small
              >{fr ? 'Pont' : 'Deck'}
              {deckName(deck)} · {plan.layers.length}
              {fr ? 'calque' : 'layer'}{plan.layers.length > 1 ? 's' : ''} · Ch. {plan.chapter}</small
            >
            {#if plan.modified}<small>{date.format(plan.modified)}</small>{/if}
          </span>
          {#if slot === index}<ToolIcon name="check" />{/if}
        </button>
        <button
          class="star"
          aria-label={(fr ? 'Favori · ' : 'Favorite · ') + name}
          aria-pressed={star(slot)}
          onclick={() => favorite(slot)}><ToolIcon name="star" /></button
        >
        <button
          aria-label={(fr ? 'Historique · ' : 'History · ') + name}
          disabled={!versions.length}
          aria-expanded={revisions === slot}
          onclick={() => (revisions = revisions === slot ? -1 : slot)}
          ><ToolIcon name="past" /></button
        >
      </div>
      {#if revisions === slot}
        <div class="history-list">
          {#each versions as version, i (i)}
            <button onclick={() => restore(slot, version)}>
              <span
                >{version.name || name}<small
                  >{version.modified ? date.format(version.modified) : '—'} · {version.layers.reduce(
                    (n, l) => n + l.pins.length,
                    0,
                  )}
                  {fr ? 'repère(s)' : 'pin(s)'}</small
                ></span
              >
              {fr ? 'Restaurer' : 'Restore'}
            </button>
          {/each}
        </div>
      {/if}
    {:else}
      <p>
        {text
          ? fr
            ? 'Aucun résultat.'
            : 'No results.'
          : fr
            ? 'Aucune carte disponible sur cet appareil.'
            : 'No maps available on this device.'}
      </p>
    {/each}
    {#if plans.some((p) => p.chapter > cap)}<p>
        {fr
          ? 'Le filtre anti-spoiler masque certaines cartes.'
          : 'Some maps are hidden by your spoiler settings.'}
      </p>{/if}
  {/if}
</dialog>

<style>
  nav {
    display: flex;
    gap: 10px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--rule);
  }
  nav button {
    padding: 8px 6px;
    min-height: 40px;
    color: var(--quiet);
    font-size: 0.84rem;
  }
  nav button[aria-pressed='true'] {
    color: var(--gold);
    box-shadow: inset 0 -2px;
  }

  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 16px 22px 22px;
    width: min(610px, calc(100vw - 20px));
    max-height: 88dvh;
    border: 1px solid #41545c;
    background: #10212a;
    border-radius: 12px;
    color: #eff4ed;
    box-shadow: 0 12px 52px #0009;
  }
  dialog::backdrop {
    background: #010809bb;
  }
  header,
  .actions,
  .entry {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  h2 {
    font-size: 1.2rem;
  }
  header button {
    width: 40px;
    height: 40px;
    margin-left: auto;
  }
  .actions {
    margin: 12px 0 18px;
    flex-wrap: wrap;
  }
  .actions button {
    gap: 7px;
    min-height: 40px;
    color: var(--gold);
    font-size: 0.87rem;
  }
  input[type='search'] {
    flex: 1;
    min-width: 120px;
    padding: 10px 12px;
    border: 1px solid #39525d;
    border-radius: 6px;
    color: white;
    background: #091921;
    font-size: 1rem;
  }
  .sort,
  .record,
  .history-list button {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .sort select {
    font: inherit;
    font-size: 0.81rem;
    padding: 6px;
    border: 1px solid var(--rule);
    border-radius: 5px;
    color: white;
    background: #091921;
  }
  .record {
    border-top: 1px solid var(--rule);
  }
  .record > button:not(.entry) {
    width: 34px;
    height: 40px;
    color: var(--quiet);
  }
  .record .star[aria-pressed='true'] :global(svg) {
    fill: var(--gold);
    color: var(--gold);
  }
  .history-list button {
    padding: 9px 10px;
    width: 100%;
    text-align: left;
    color: var(--gold);
    gap: 10px;
  }
  .history-list span {
    overflow-wrap: anywhere;
    color: white;
  }
  details summary {
    font-size: 0.77rem;
    justify-content: flex-start;
    padding: 0;
    color: var(--quiet);
  }
  .entry {
    flex: 1;
    min-width: 0;
    padding: 10px 4px;
    justify-content: flex-start;
    text-align: left;
  }
  .entry[aria-current='true'] {
    color: var(--gold);
  }

  .entry > span:not(.mini) {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  small,
  p {
    display: block;
    color: var(--quiet);
    font-size: 0.78rem;
  }
  p {
    padding: 10px 0;
  }
  @media (max-width: 540px) {
    dialog {
      padding: 10px 14px;
    }
    .actions {
      justify-content: space-between;
    }
    input[type='search'] {
      flex-basis: 100%;
    }
  }
</style>
