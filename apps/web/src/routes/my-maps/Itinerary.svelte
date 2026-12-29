<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import PlaceSearch from './PlaceSearch.svelte'
  import PinEditor from './PinEditor.svelte'
  import { colors, deckName, maxPins } from './atlas'
  import { routeStats, shortcuts, type Match, type Place } from './places'
  import type { Editor } from './editor.svelte'
  import './itinerary.css'

  let {
    editor,
    places,
    fr,
    limit,
    imported,
    stored,
  }: {
    editor: Editor
    places: Place[]
    fr: boolean
    limit: () => void
    imported: boolean
    stored: boolean
  } = $props()
  let pins = $derived(editor.plan.pins)
  let summary = $derived(routeStats(pins))
  let examples = $derived(shortcuts(places, editor.deck, fr))
  let panel: HTMLElement
  function select(index: number) {
    editor.pick(index)
    panel.scrollTop = 0
    if (window.innerWidth <= 780) panel.closest('.workspace')?.scrollIntoView({ block: 'start' })
  }
  function choose(row: Match) {
    if (!editor.locate(row)) return limit()
    panel.scrollTop = 0
    if (window.innerWidth <= 780) panel.closest('.workspace')?.scrollIntoView({ block: 'start' })
  }
</script>

<aside class="itinerary" bind:this={panel} aria-label={fr ? 'Ma carte' : 'My map'}>
  <div class="document">
    <label class="map-name">
      <input
        aria-label={fr ? 'Nom de la carte' : 'Map name'}
        placeholder={fr ? 'Carte sans titre' : 'Untitled map'}
        value={editor.plan.name}
        maxlength="64"
        oninput={(e) => editor.edit({ name: e.currentTarget.value }, 'name')}
        onblur={editor.endField}
      />
      <ToolIcon name="edit" size={16} />
    </label>
    <div class="status">
      <span>Ch. {editor.plan.chapter}</span>
      {#if editor.dirty}
        <span class="changed">{fr ? 'Non enregistrée' : 'Unsaved'}</span>
      {:else if imported}
        <span>{fr ? 'Copie partagée' : 'Shared copy'}</span>
      {:else if stored}
        <span>{fr ? 'Sur cet appareil' : 'On this device'}</span>
      {:else}
        <span>{fr ? 'Brouillon' : 'Draft'}</span>
      {/if}
    </div>
  </div>
  {#if imported}<p class="notice">
      {fr
        ? 'Les annotations de cette copie peuvent contenir des spoilers.'
        : 'Annotations in this copy may contain spoilers.'}
    </p>{/if}
  {#if places.length || pins.length}
    <PlaceSearch {fr} {editor} {places} {choose} />
  {/if}
  <div class="itinerary-head">
    <h2>{fr ? 'Parcours' : 'Itinerary'} <span>{pins.length} / {maxPins}</span></h2>
    <label>
      <input
        type="checkbox"
        checked={editor.plan.route}
        aria-label={fr ? 'Afficher le tracé' : 'Show route'}
        onchange={(e) => editor.edit({ route: e.currentTarget.checked })}
      />
      <span></span>{fr ? 'Tracé' : 'Route'}
    </label>
  </div>
  {#if editor.pin}<PinEditor {fr} {editor} />{/if}
  {#if pins.length}
    <ol class="stops">
      {#each pins as pin, i (i)}
        <li class:connected={editor.plan.route && pins[i + 1]?.deck === pin.deck}>
          <button aria-pressed={editor.selected === i} onclick={() => select(i)}>
            <b style:background={colors[pin.color]}>{i + 1}</b>
            <span
              >{pin.label || (fr ? 'Repère ' : 'Pin ') + (i + 1)}
              <small
                >{fr ? 'Pont' : 'Deck'}
                {deckName(pin.deck)}{#if pin.note}
                  · {pin.note}{/if}</small
              >
            </span>
            <ShipIcon name="arrow" />
          </button>
        </li>
      {/each}
    </ol>
    {#if editor.plan.route && pins.length > 1}
      <div class="measure">
        {#if summary.metres}<strong
            >≈ {summary.metres} m {fr ? 'à vol d’oiseau' : 'straight line'}</strong
          >{/if}
        {#if summary.transfers}<span
            >{summary.transfers}
            {fr ? 'changement' : 'deck change'}{summary.transfers > 1 ? 's' : ''}{fr
              ? ' de pont'
              : ''}</span
          >{/if}
        <p>
          {fr
            ? 'Le tracé relie les repères d’un même pont sans vérifier les passages.'
            : 'Lines connect pins on the same deck without checking passage access.'}
        </p>
      </div>
    {/if}
  {:else}
    <div class="empty">
      <svg viewBox="0 0 174 68" width="154" height="62" fill="none" aria-hidden="true">
        <path
          d="M5 53h160M13 44h43m-24-9h27m51-13h56m-52 10h56M46 23v38M122 8v55"
          stroke="#30434b"
        />
        <path
          d="M30 50h58q12 0 12-10t-12-10H75q-10 0-10-9t10-9h61"
          stroke="#87c7c7"
          stroke-width="2"
          stroke-dasharray="4 4"
        />
        <circle cx="30" cy="50" r="4" fill="#ffe1a0" /><circle
          cx="136"
          cy="12"
          r="5"
          fill="#78dbc9"
          stroke="#0c1a21"
          stroke-width="2"
        />
        <path
          d="M30 50c-6-8-13-15-13-23a13 13 0 0 1 26 0c0 8-7 15-13 23Z"
          fill="#ecc977"
          stroke="#0c1a21"
          stroke-width="2"
        />
        <circle cx="30" cy="27" r="4" fill="#0c1a21" />
      </svg>
      <h3>{fr ? 'Où commence ton parcours ?' : 'Where do you start?'}</h3>
      <p>
        {places.length
          ? fr
            ? 'Choisis un lieu ou pose ton premier repère sur le plan.'
            : 'Find a place or drop your first pin on the plan.'
          : fr
            ? 'Pose ton premier repère sur le plan. Les noms des lieux sont masqués par le filtre anti-spoiler.'
            : 'Place your first pin. Location names are hidden by the spoiler filter.'}
      </p>
    </div>
    {#if examples.length}
      <div class="quick">
        <h3>{fr ? 'Ajouter sur le pont' : 'Add on deck'} {deckName(editor.deck)}</h3>
        {#each examples as row (row.label)}
          <button onclick={() => choose(row)}
            ><ShipIcon name="place" /><span>{row.label}</span><ToolIcon name="plus" /></button
          >
        {/each}
      </div>
    {/if}
  {/if}
</aside>
