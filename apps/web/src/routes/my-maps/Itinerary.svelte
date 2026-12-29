<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { tick } from 'svelte'
  import ToolIcon from './ToolIcon.svelte'
  import PlaceSearch from './PlaceSearch.svelte'
  import PinEditor from './PinEditor.svelte'
  import Layers from './Layers.svelte'
  import Directions from './Directions.svelte'
  import Palette from './Palette.svelte'
  import SheetHandle from './SheetHandle.svelte'
  import { colors, deckName } from './atlas'
  import { shortcuts, type Match, type Place } from './places'
  import type { Editor } from './editor.svelte'
  import type { Route } from './routing'
  import './itinerary.css'

  let {
    editor,
    places,
    fr,
    limit,
    imported,
    stored,
    route,
  }: {
    editor: Editor
    places: Place[]
    fr: boolean
    limit: () => void
    imported: boolean
    stored: boolean
    route: Route
  } = $props()
  let pins = $derived(editor.layer.pins)
  let examples = $derived(shortcuts(places, editor.deck, fr))
  let panel: HTMLDivElement
  let names = $derived({
    line: fr ? 'Ligne' : 'Line',
    zone: fr ? 'Zone' : 'Area',
    arrow: fr ? 'Flèche' : 'Arrow',
  })
  let untitled = $derived(fr ? 'Carte sans titre' : 'Untitled map')
  function choose(row: Match) {
    if (!editor.locate(row)) limit()
  }
  $effect(() => {
    const selected = editor.selected >= 0 || editor.drawing >= 0
    if (selected && panel)
      void tick().then(() => {
        if (panel) panel.scrollTop = 0
      })
  })
</script>

<aside class="itinerary" aria-label={fr ? 'Ma carte' : 'My map'}>
  <SheetHandle {editor} {fr} />
  <div class="panel-scroll" bind:this={panel}>
    <div class="document">
      {#if editor.viewing}
        <h2>{editor.plan.name || untitled}</h2>
      {:else}
        <label class="map-name">
          <input
            aria-label={fr ? 'Nom de la carte' : 'Map name'}
            placeholder={untitled}
            value={editor.plan.name}
            maxlength="64"
            oninput={(e) => editor.edit({ name: e.currentTarget.value }, 'name')}
            onblur={editor.endField}
          />
          <ToolIcon name="edit" size={16} />
        </label>
      {/if}
      <div class="status">
        <span>Ch. {editor.plan.chapter}</span>
        {#if imported}<span>{fr ? 'Copie partagée' : 'Shared copy'}</span>
        {:else if editor.viewing}<span>{fr ? 'Lecture seule' : 'Read only'}</span>
        {:else if editor.dirty}<span class="changed">{fr ? 'Non enregistrée' : 'Unsaved'}</span>
        {:else if stored}<span>{fr ? 'Enregistrée' : 'Saved'}</span>
        {:else}<span>{fr ? 'Brouillon' : 'Draft'}</span>{/if}
      </div>
    </div>
    {#if imported}<p class="notice">
        {fr
          ? 'Les annotations de cette copie peuvent contenir des spoilers.'
          : 'Annotations in this copy may contain spoilers.'}
      </p>{/if}
    {#if !editor.draft.length && ((!editor.viewing && places.length) || editor.plan.layers.some((l) => l.pins.length))}
      <PlaceSearch {editor} {fr} places={editor.viewing ? [] : places} {choose} />
    {/if}
    {#if editor.pin}
      {#if editor.viewing}
        <section class="info">
          <button aria-label={fr ? 'Fermer le repère' : 'Close pin'} onclick={() => editor.pick(-1)}
            ><ToolIcon name="close" /></button
          >
          <h3>{editor.pin.label || (fr ? 'Repère ' : 'Pin ') + (editor.selected + 1)}</h3>
          <small>{fr ? 'Pont' : 'Deck'} {deckName(editor.pin.deck)}</small>
          {#if editor.pin.note}<p>{editor.pin.note}</p>{/if}
        </section>
      {:else}<PinEditor {fr} {editor} />{/if}
    {:else if editor.art}
      {@const art = editor.art}
      <section class="info">
        <button
          aria-label={fr ? 'Fermer le dessin' : 'Close drawing'}
          onclick={() => editor.pick(-1)}><ToolIcon name="close" /></button
        >
        <h3>{names[art.kind]} · {fr ? 'Pont' : 'Deck'} {deckName(art.deck)}</h3>
        {#if editor.viewing}<p>{art.label}</p>
        {:else}
          <input
            maxlength="60"
            aria-label={fr ? 'Nom du dessin' : 'Drawing name'}
            placeholder={fr ? 'Nom du dessin' : 'Drawing name'}
            value={art.label}
            oninput={(e) => editor.updateDrawing({ label: e.currentTarget.value }, 'drawing')}
            onblur={editor.endField}
          />
          <Palette {fr} color={art.color} change={(patch) => editor.updateDrawing(patch)} />
          <div>
            <button onclick={() => editor.removeDrawing()}
              ><ToolIcon name="delete" />{fr ? 'Retirer' : 'Remove'}</button
            >
            <button onclick={() => editor.pick(-1)}>{fr ? 'Terminé' : 'Done'}</button>
          </div>
        {/if}
      </section>
    {/if}
    <Layers {editor} {fr} />
    {#if editor.visible(editor.active)}
      <Directions {editor} {fr} {route} masked={!places.length} />
      {#if pins.length}
        <ol class="stops">
          {#each pins as pin, i (i)}
            <li
              class:connected={editor.layer.mode !== 'manual' &&
                pins[i + 1]?.deck === pin.deck &&
                !route.missing.includes(i)}
            >
              <button
                aria-pressed={editor.selected === i}
                disabled={!!editor.draft.length}
                onclick={() => editor.pick(i)}
              >
                <b style:background={colors[pin.color]}
                  >{#if pin.icon === 'number'}{i + 1}{:else}<ToolIcon
                      name={pin.icon}
                      size={16}
                    />{/if}</b
                >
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
      {/if}
      {#if editor.layer.drawings.length}
        <div class="quick">
          <h3>{fr ? 'Dessins' : 'Drawings'}</h3>
          {#each editor.layer.drawings as art, i (i)}
            <button
              disabled={!!editor.draft.length}
              aria-pressed={editor.drawing === i}
              onclick={() => editor.selectDrawing(i)}
            >
              <b style:color={colors[art.color]}><ToolIcon name={art.kind} /></b>
              <span>{art.label || names[art.kind] + ' ' + (i + 1)}</span><small
                >{fr ? 'Pont' : 'Deck'} {deckName(art.deck)}</small
              >
            </button>
          {/each}
        </div>
      {/if}
      {#if !editor.viewing && !pins.length && !editor.layer.drawings.length && !editor.shape}
        {#if examples.length}
          <div class="quick">
            <h3>{fr ? 'Ajouter sur le pont' : 'Add on deck'} {deckName(editor.deck)}</h3>
            {#each examples as row (row.label)}
              <button onclick={() => choose(row)}
                ><ShipIcon name="place" /><span>{row.label}</span><ToolIcon name="plus" /></button
              >
            {/each}
          </div>
        {:else if !places.length}<p class="notice">
            {fr
              ? 'Les noms des lieux sont masqués par le filtre anti-spoiler.'
              : 'Location names are hidden by the spoiler filter.'}
          </p>{/if}
      {/if}
    {:else}
      <p class="notice">{fr ? 'Tous les calques sont masqués.' : 'All layers are hidden.'}</p>
    {/if}
  </div>
</aside>
