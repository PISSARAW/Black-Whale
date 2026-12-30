<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { tick } from 'svelte'
  import ToolIcon from './ToolIcon.svelte'
  import PlaceSearch from './PlaceSearch.svelte'
  import PinEditor from './PinEditor.svelte'
  import SceneList from './SceneList.svelte'
  import Layers from './Layers.svelte'
  import Directions from './Directions.svelte'
  import MapTools from './MapTools.svelte'
  import StoryCard from './StoryCard.svelte'
  import { contextPress } from './items.svelte'
  import { markerColor, measurement } from './narrative'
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
    remote,
    route,
  }: {
    editor: Editor
    places: Place[]
    fr: boolean
    limit: () => void
    imported: boolean
    stored: boolean
    remote: import('./online').Remote | null
    route: Route
  } = $props()
  let pins = $derived(editor.layer.pins)
  let examples = $derived(shortcuts(places, editor.deck, fr))
  let panel = $state<HTMLDivElement>()
  let threshold = $state(false)
  const chapterOptions = $derived(
    Array.from(
      { length: Math.max(1, editor.catalogue.cap - editor.catalogue.first + 1) },
      (_, i) => editor.catalogue.first + i,
    ),
  )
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
  {#if editor.time !== null && !editor.pin && !editor.art}<SceneList {fr} {editor} />{:else}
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
          {#if editor.viewing}<span>Ch. {editor.plan.chapter}</span>{:else}
            <button
              aria-expanded={threshold}
              aria-label={fr ? 'Seuil anti-spoiler de la carte' : 'Map spoiler threshold'}
              onclick={() => (threshold = !threshold)}
              >Ch. {editor.plan.chapter} <ToolIcon name="down" size={12} /></button
            >{/if}
          {#if remote}<span class="online-label"
              ><ToolIcon name="cloud" size={14} />{editor.dirty
                ? fr
                  ? 'En attente'
                  : 'Pending'
                : remote.writable
                  ? fr
                    ? 'En ligne'
                    : 'Online'
                  : fr
                    ? 'Lecture seule'
                    : 'Read only'}</span
            >
            {#if remote.present?.length}<span title={remote.present.join(', ')}
                >{fr ? 'Avec' : 'With'}
                {remote.present[0]}{remote.present.length > 1
                  ? ' +' + (remote.present.length - 1)
                  : ''}</span
              >{/if}
          {:else if imported}<span>{fr ? 'Copie partagée' : 'Shared copy'}</span>
          {:else if editor.viewing}<span>{fr ? 'Lecture seule' : 'Read only'}</span>
          {:else if editor.dirty}<span class="changed">{fr ? 'Non enregistrée' : 'Unsaved'}</span>
          {:else if stored}<span>{fr ? 'Enregistrée' : 'Saved'}</span>
          {:else}<span>{fr ? 'Brouillon' : 'Draft'}</span>{/if}
        </div>
      </div>
      {#if threshold && !editor.viewing}
        <div class="threshold">
          <label
            >{fr
              ? 'Carte et titres visibles dès le chapitre'
              : 'Map and titles visible from chapter'}
            <select
              value={editor.plan.chapter}
              onchange={(e) => editor.setThreshold(Number(e.currentTarget.value))}
            >
              {#each chapterOptions as ch (ch)}<option value={ch}>{ch}</option>{/each}
            </select></label
          >
          <small
            >{fr
              ? 'Les repères et dessins gardent leur propre seuil. Vérifie les titres avant de partager.'
              : 'Pins and drawings keep their own thresholds. Review titles before sharing.'}</small
          >
        </div>
      {/if}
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
            <button
              aria-label={fr ? 'Fermer le repère' : 'Close pin'}
              onclick={() => editor.pick(-1)}><ToolIcon name="close" /></button
            >
            <h3>{editor.pin.label || (fr ? 'Repère ' : 'Pin ') + (editor.selected + 1)}</h3>
            <small>{fr ? 'Pont' : 'Deck'} {deckName(editor.pin.deck)}</small>
            <StoryCard {editor} {fr} />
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
          <small>≈ {measurement(art, fr)}</small>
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
            <label
              >{fr ? 'Visible dès le ch.' : 'Visible from ch.'}
              <select
                value={art.chapter ?? editor.plan.chapter}
                onchange={(e) => editor.updateDrawing({ chapter: Number(e.currentTarget.value) })}
                >{#each chapterOptions as ch (ch)}<option value={ch}>{ch}</option>{/each}</select
              >
            </label>
            <Palette {fr} color={art.color} change={(patch) => editor.updateDrawing(patch)} />
            <div>
              <button
                aria-label={fr ? 'Actions du dessin' : 'Drawing actions'}
                onclick={(e) =>
                  editor.items.menu({ kind: 'drawing', index: editor.drawing }, editor.active, {
                    x: e.clientX,
                    y: e.clientY,
                  })}><ToolIcon name="more" /></button
              >
              <button onclick={() => editor.removeDrawing()}
                ><ToolIcon name="delete" />{fr ? 'Retirer' : 'Remove'}</button
              >
              <button onclick={() => editor.pick(-1)}>{fr ? 'Terminé' : 'Done'}</button>
            </div>
          {/if}
        </section>
      {/if}
      {#if !editor.draft.length && (editor.filtering || editor.plan.layers.some((l) => l.pins.length || l.drawings.length))}<MapTools
          {editor}
          {fr}
        />{/if}
      <Layers {editor} {fr} />
      {#if editor.visible(editor.active)}
        <Directions {editor} {fr} {route} masked={!places.length} />
        {#if pins.length}
          <ol class="stops">
            {#each pins as pin, i (i)}
              {@const row = { kind: 'pin' as const, index: i }}
              {#if editor.allowed(pin)}
                <li
                  class:connected={!editor.filtering &&
                    editor.layer.mode !== 'manual' &&
                    pins[i + 1]?.deck === pin.deck &&
                    !route.missing.includes(i)}
                >
                  <button
                    draggable={!editor.viewing && !editor.draft.length}
                    ondragstart={(e) => editor.items.begin(e, { layer: editor.active, row })}
                    ondragend={() => (editor.items.drag = null)}
                    use:contextPress={(pos) => editor.items.menu(row, editor.active, pos)}
                    aria-pressed={editor.items.multiple
                      ? editor.items.has(row)
                      : editor.selected === i}
                    disabled={!!editor.draft.length}
                    onclick={(e) => editor.items.choose(row, editor.active, e.shiftKey)}
                  >
                    <b style:background={colors[markerColor(editor.layer, pin)]}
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
                    {#if editor.items.multiple}<ToolIcon
                        name={editor.items.has(row) ? 'check' : 'plus'}
                      />{:else}<ShipIcon name="arrow" />{/if}
                  </button>
                </li>{/if}
            {/each}
          </ol>
        {/if}
        {#if editor.layer.drawings.length}
          <div class="quick">
            <h3>{fr ? 'Dessins' : 'Drawings'}</h3>
            {#each editor.layer.drawings as art, i (i)}
              <button
                disabled={!!editor.draft.length}
                draggable={!editor.viewing && !editor.draft.length}
                ondragstart={(e) =>
                  editor.items.begin(e, {
                    layer: editor.active,
                    row: { kind: 'drawing', index: i },
                  })}
                ondragend={() => (editor.items.drag = null)}
                use:contextPress={(pos) =>
                  editor.items.menu({ kind: 'drawing', index: i }, editor.active, pos)}
                aria-pressed={editor.items.multiple
                  ? editor.items.has({ kind: 'drawing', index: i })
                  : editor.drawing === i}
                onclick={(e) =>
                  editor.items.choose({ kind: 'drawing', index: i }, editor.active, e.shiftKey)}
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
  {/if}
</aside>
