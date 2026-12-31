<script lang="ts">
  import { baselines, dimensions } from './measurements'
  import { basisLabel, positionBasis } from './provenance'
  import Editor from './community/Editor.svelte'
  import SurveyCard from './survey/SurveyCard.svelte'
  import type { Atlas, Pin } from './types'
  import type { Entry } from './urban/powers.server'
  import Bookmark from './bridge/Bookmark.svelte'
  import ShipHint from './ground/ShipHint.svelte'
  import ArrivalChoice from './ground/ArrivalChoice.svelte'
  import Gallery from './views/Gallery.svelte'
  import Evidence from './Evidence.svelte'
  import { categoryLabels } from './bridge/categories'
  import { locationNote } from './region-labels'
  export let atlas: Atlas
  export let chosen: Pin | null
  export let record: Entry | undefined
  export let cap: number | null
  export let room: string
  export let hidden: boolean
  export let enter: (entry: Entry) => void
  export let selectRecord: (entry: Entry) => void
  export let descend: () => void
  export let visitIsland: () => void
  const fr = atlas.fr
  const tr = (en: string, french: string) => (fr ? french : en)
  const categories = categoryLabels(fr)
  const entries = atlas.directory ?? []
  const title = (id: string) =>
    entries.find((e) => e.id === id)?.name ?? atlas.pins.find((p) => p.id === id)?.label
  $: activeId = record?.id ?? chosen?.id
  $: activePin = atlas.pins.find((pin) => pin.id === activeId)
  $: sizeNote = dimensions(activeId, cap, fr)
  $: spans = baselines(atlas, activeId)
  const groups = {
    world: tr('World', 'Monde'),
    country: tr('Country', 'Pays'),
    site: tr('Landmark', 'Repère'),
    continent: tr('Region', 'Région'),
  }
</script>

<aside class="card" hidden={hidden || !(record || chosen)}>
  <div aria-live="polite">
    {#if record}
      <article>
        <small>{categories[record.kind]}</small>
        <h2>{record.name}</h2>
        {#if record.parent}<p>{title(record.parent)}</p>{/if}
        {#if record.adjacent?.length}<p>
            {tr('Borders', 'Frontières')} · {record.adjacent.map(title).join(' · ')}
          </p>{/if}
        {#if record.focus === record.id}
          <p>
            {chosen ? locationNote(chosen, fr) : ''}
          </p>
        {:else}
          <p>
            {tr('Unmapped', 'Position indéterminée')}{#if record.focus}
              · {tr('View centred on', 'Vue centrée sur')} {title(record.focus)}{/if}
          </p>
        {/if}
        {#each entries.filter((e) => e.parent === record?.id) as child (child.id)}<button
            on:click={() => selectRecord(child)}>{child.name} ↗</button
          >{/each}
        {#if record.id === 'he-060' && (cap === null || cap >= 397)}<ArrivalChoice
            {fr}
            bind:room
          />{/if}
        {#if record.kind === 'city' || record.id === 'he-063'}<button
            on:click={() => record && enter(record)}
            >{record.id === 'he-063'
              ? tr('Explore Lukso forest', 'Explorer la forêt de Lukso')
              : tr('Explore simulated city', 'Explorer la ville simulée')} ↗</button
          >{:else}<button on:click={descend}>{tr('Descend to ground', 'Descendre au sol')} ↗</button
          >{/if}
      </article>
    {:else if chosen}
      <article>
        <small>{groups[chosen.group]}</small>
        <h2>{chosen.label}</h2>
        <p>
          {locationNote(chosen, fr)}
        </p>
        {#if chosen.id === 'he-066'}<button on:click={visitIsland}
            >{tr('Descend to Masadora', 'Descendre à Masadora')} ↗</button
          >{/if}<button on:click={descend}>{tr('Descend to ground', 'Descendre au sol')} ↗</button>
      </article>
    {/if}
    {#if activePin}<small>{basisLabel(positionBasis(activePin), fr)}</small>{/if}
    {#if sizeNote}<p>{basisLabel('reported', fr)} · {sizeNote}</p>{/if}
    {#if spans.length}
      <details>
        <summary>{tr('Model distances between pins', 'Distances simulées entre repères')}</summary>
        {#each spans as span (span.target.id)}
          <p>→ {span.target.label} · ≈ {Math.round(span.km).toLocaleString(fr ? 'fr' : 'en')} km</p>
          {#if span.flight}
            <p>
              {tr('Airship · direct path assumption', 'Dirigeable · hypothèse du trajet direct')}
              · 72 h ≈ {span.flight.required.toFixed(1)} km/h
            </p>
            {#each span.flight.scenarios as scenario (scenario.speed)}
              <p>{scenario.speed} km/h × 72 h ≈ {Math.round(scenario.reach)} km</p>
            {/each}
          {/if}
        {/each}
      </details>
    {/if}
    {#if record || chosen}{#key record?.id ?? chosen?.id}<Bookmark
          {cap}
          id={record?.id ?? chosen!.id}
          {fr}
        />{/key}{/if}
    {#if chosen?.id === 'he-115' && cap === null}<ShipHint {fr} />{/if}
    {#if !hidden && (record || chosen) && !(record?.id ?? chosen?.id)?.startsWith('free-')}
      {#key record?.id ?? chosen?.id}
        <details>
          <summary>{tr('Add a contribution', 'Ajouter une contribution')}</summary><Editor
            {atlas}
            id={record?.id ?? chosen!.id}
          />
        </details>
        <SurveyCard {atlas} id={record?.id ?? chosen!.id} />
        <Evidence
          id={record?.id ?? chosen!.id}
          label={record?.name ?? chosen!.label}
          chapter={record && record.id !== chosen?.id ? undefined : chosen?.chapter}
        />
        <Gallery id={record?.id ?? chosen!.id} label={record?.name ?? chosen!.label} {fr} {cap} />
      {/key}
    {/if}
  </div>
</aside>
