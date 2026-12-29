<script lang="ts">
  import type { Editor } from './editor.svelte'
  import type { Route } from './routing'
  import { deckName, maxPins, type Layer } from './atlas'
  import ToolIcon from './ToolIcon.svelte'
  let {
    editor,
    fr,
    route,
    masked,
  }: { editor: Editor; fr: boolean; route: Route; masked: boolean } = $props()
  let layer = $derived(editor.layer)
  let modes = $derived({
    direct: fr ? 'À vol d’oiseau' : 'Straight line',
    ship: fr ? 'Itinéraire Ship' : 'Ship directions',
    manual: fr ? 'Manuel' : 'Manual',
  })
  function set(mode: Layer['mode']) {
    editor.patchLayer({ mode })
    editor.use(mode === 'manual' ? 'line' : 'pin')
  }
</script>

<div class="itinerary-head">
  <h2>
    {fr ? 'Parcours' : 'Itinerary'}
    <span>{layer.pins.filter((p) => editor.allowed(p)).length} / {maxPins}</span>
  </h2>
  {#if editor.viewing}
    <small>{modes[layer.mode]}</small>
  {:else}
    <select
      aria-label={fr ? 'Mode de tracé' : 'Route mode'}
      value={layer.mode}
      disabled={!!editor.draft.length}
      onchange={(e) => set(e.currentTarget.value as Layer['mode'])}
    >
      <option value="direct">{modes.direct}</option>
      <option value="ship" disabled={masked}>{modes.ship}</option>
      <option value="manual">{modes.manual}</option>
    </select>
  {/if}
</div>
{#if layer.mode === 'ship' && layer.pins.length < 2 && !editor.viewing}
  <p class="help">
    {fr
      ? 'Choisis deux salles sur le plan ou dans la recherche.'
      : 'Select two rooms on the plan or use search.'}
  </p>
{/if}
{#if editor.filtering}
  <p class="help">
    {fr
      ? 'Tracés suspendus pendant le filtrage des repères.'
      : 'Routes hidden while filtering pins.'}
  </p>
{:else if layer.mode !== 'manual' && layer.pins.length > 1}
  <div class="measure">
    {#if route.metres}
      <strong
        >≈ {route.metres} m {layer.mode === 'direct'
          ? fr
            ? 'à vol d’oiseau'
            : 'straight line'
          : route.missing.length || route.legs.some((l) => l.partial)
            ? fr
              ? 'mesurés sur plan'
              : 'mapped'
            : fr
              ? 'par les passages'
              : 'via passages'}</strong
      >
    {/if}
    {#if route.transfers}
      <span
        >{route.transfers}
        {fr ? 'changement' : 'deck change'}{route.transfers > 1 ? 's' : ''}{fr
          ? ' de pont'
          : ''}</span
      >
    {/if}
    {#each route.legs as leg (leg.from)}
      <div class="leg">
        <span>{leg.from + 1} → {leg.to + 1}</span>
        <div>
          {#if leg.via.length}{leg.via.join(' · ')}{:else}{fr
              ? 'Passage direct'
              : 'Direct passage'}{/if}
          {#if leg.inferred}<small>{fr ? 'Tracé reconstitué' : 'Reconstructed route'}</small>{/if}
          {#if leg.access.length}<small class="warning"
              >{fr ? 'Accès incertain' : 'Uncertain access'} · {leg.access.join(', ')}</small
            >{/if}
          {#if leg.decks.length > 1}<div class="crossings">
              {#each leg.decks as d (d)}<button
                  aria-pressed={d === editor.deck}
                  onclick={() => editor.browse(d)}>{fr ? 'Pont' : 'Deck'} {deckName(d)}</button
                >{/each}
            </div>{/if}
        </div>
      </div>
    {/each}
    {#each route.missing as i (i)}
      <p class="warning">
        <ToolIcon name="danger" size={15} />
        {i + 1} → {i + 2} · {fr
          ? 'Aucun passage identifié entre ces repères.'
          : 'No known passage between these pins.'}
      </p>
    {/each}
  </div>
{/if}

<style>
  select {
    font: inherit;
    font-size: 0.8rem;
    border: 1px solid #385360;
    border-radius: 6px;
    background: #112732;
    color: #cbe1e6;
    padding: 7px;
    max-width: 56%;
  }
  .help {
    padding: 0 18px 12px;
    color: var(--quiet);
    font-size: 0.8rem;
  }
  .measure {
    padding-top: 0;
    border-bottom: 1px solid var(--rule);
  }
  .leg {
    display: flex;
    gap: 10px;
    margin-top: 6px;
  }
  .leg > span {
    white-space: nowrap;
    color: var(--gold);
  }
  .leg small {
    display: block;
    color: var(--quiet);
    font-size: 0.75rem;
  }
  .measure .warning {
    color: #f2cb89;
  }
  .crossings {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .crossings button {
    min-height: 32px;
    color: #88e8da;
    padding: 3px 6px;
  }
  .crossings button[aria-pressed='true'] {
    background: #24404b;
  }
</style>
