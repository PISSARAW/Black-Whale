<script lang="ts">
  import Evidence from '../Evidence.svelte'
  import References from '../bridge/References.svelte'
  import Bookmark from '../bridge/Bookmark.svelte'
  import { pickPlace } from '../bridge/selection'
  import { onMount } from 'svelte'
  import Chronicle from '../history/Chronicle.svelte'
  import Chart from './Chart.svelte'
  import Crossing from './Crossing.svelte'
  import type { Bundle } from './bundle.server'
  import type { Viewer } from '../viewer'
  import type { Atlas, XY } from '../types'
  import type { Entry } from '../urban/powers.server'
  import { corridors } from './corridors'
  export let atlas: Atlas
  export let data: Bundle
  export let viewer: Viewer | undefined
  export let locate: (id: string) => void
  export let openCity: (e: Entry) => void
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const { places, sectors, log } = data
  export let plansOnly = false
  let tab = plansOnly ? 'places' : ''
  let region = 0,
    node = 0,
    zone = 0,
    seed = 1,
    fog = true
  $: area = places[region]
  $: sector = sectors[zone]
  $: point = area?.nodes[node]
  $: city = atlas.directory?.find((e) => e.id === point?.id && e.kind === 'city')
  function showRegion(i: number) {
    region = i
    node = 0
    viewer?.show()
    const pin = atlas.pins.find((p) => p.id === places[i]?.focus)
    if (pin) viewer?.choose(pin)
    else viewer?.home()
  }
  function history(id: string): XY[] | undefined {
    if (id === 'brion')
      return [
        [0.5, 0.19],
        [0.5, 0.09],
      ]
    if (id === 'pap')
      return [
        [0.797, 0.151],
        [0.835, 0.17],
        [0.87, 0.2],
      ]
    if (id === 'hellbell')
      return [
        [0.783, 0.848],
        [0.82, 0.82],
        [0.86, 0.791],
      ]
    return undefined
  }
  function showZone(i: number) {
    zone = i
    fog = true
    const s = sectors[i]!
    const sea = s.id === 'sea'
    const trace = history(s.id)
    viewer?.show({
      at: s.at,
      coast: s.id === 'coast',
      hours: 0,
      time: 0,
      rough: false,
      trace,
      route: sea ? corridors(atlas)[0] : undefined,
    })
    if (sea) viewer?.track([0.586, 0.424], 3.7)
    else if (s.at) viewer?.track(s.at, ['mobius', 'coast'].includes(s.id) ? 1 : 2.5)
    else viewer?.home(1)
  }
  function toggle(name: string) {
    tab = tab === name ? '' : name
    viewer?.show()
    if (tab === 'places') showRegion(region)
    if (tab === 'lake') showZone(zone)
  }
  onMount(() => {
    if (plansOnly) return
    const selected = pickPlace(new URLSearchParams(location.search).get('place'), atlas, data)
    if (selected.zone >= 0) {
      zone = selected.zone
      tab = 'lake'
    } else if (selected.region >= 0) {
      region = selected.region
      node = selected.node
      tab = 'places'
    }
    const q = new URLSearchParams(location.search)
    if (data.history?.some((r) => r.id === q.get('scene'))) tab = 'history'
    if (log.some((e) => e.id === q.get('eventId'))) tab = 'ship'
    else if (data.history?.some((r) => r.id === q.get('eventId'))) tab = 'history'
  })
</script>

{#if places.length}
  <section>
    {#if !plansOnly}
      <nav>
        <button aria-pressed={tab === 'places'} on:click={() => toggle('places')}
          >{tr('Local maps', 'Plans locaux')}</button
        >
        {#if sectors.length}<button aria-pressed={tab === 'lake'} on:click={() => toggle('lake')}
            >{tr('Expeditions', 'Expéditions')}</button
          >{/if}
        {#if log.length && viewer}<button
            aria-pressed={tab === 'ship'}
            on:click={() => toggle('ship')}>Black Whale</button
          >{/if}
        {#if data.history?.length}<button
            aria-pressed={tab === 'history'}
            on:click={() => toggle('history')}>{tr('World history', 'Chronologie mondiale')}</button
          >{/if}
        {#if places.some((p) => p.nodes.some((n) => n.id === 'he-058'))}<a href="?lab=1#lab"
            >{tr('Geography lab', 'Laboratoire géographique')} ↗</a
          >{/if}
      </nav>
      {#if data.records}<References {locate} records={data.records} fr={atlas.fr} />{/if}
    {/if}
    {#if tab === 'history' && data.history}
      <Chronicle rows={data.history} {atlas} {places} {viewer} city={openCity} />
    {:else if tab === 'places' && area && point}
      <div class="sheet">
        <Chart {atlas} {area} bind:active={node} />
        <div>
          <select
            aria-label={tr('Region', 'Région')}
            value={region}
            on:change={(e) => showRegion(+e.currentTarget.value)}
          >
            {#each places as p, i (p.name)}<option value={i}>{p.name}</option>{/each}
          </select>
          <select aria-label={tr('Stop', 'Étape')} bind:value={node}>
            {#each area.nodes as n, i (n.id)}<option value={i}>{i + 1} · {n.label}</option>{/each}
          </select>
          <button on:click={() => locate(point.id)}
            >{tr('View on globe', 'Voir sur le globe')} ↗</button
          >
          {#key point.id}<Bookmark id={point.id} fr={atlas.fr} />{/key}
          {#if city}<button on:click={() => openCity(city)}
              >{tr('City plan', 'Plan urbain')} ↗</button
            >{/if}
          <p>
            {point.ch ? 'Ch. ' + point.ch : tr('Special chapter', 'Hors série')} · {tr(
              'Illustrative placement. Numbers index the sites, without implying distances.',
              'Placement illustratif. Les numéros identifient les sites sans indiquer de distances.',
            )}
          </p>
          {#if !area.focus}<p>
              {tr('No global position established.', 'Position mondiale indéterminée.')}
            </p>{/if}
        </div>
      </div>
      <Evidence id={point.id} label={point.label} chapter={point.ch} />
    {:else if tab === 'lake' && sector}
      <div class="sheet">
        <Chart {atlas} {sector} {seed} {fog} />
        <div>
          <select
            aria-label={tr('Expedition', 'Expédition')}
            value={zone}
            on:change={(e) => showZone(+e.currentTarget.value)}
          >
            {#each sectors as s, i (s.id)}<option value={i}>{s.name}</option>{/each}
          </select>
          <button aria-pressed={fog} on:click={() => (fog = !fog)}
            >{fog
              ? tr('Lift fog', 'Lever le brouillard')
              : tr('Restore fog', 'Rétablir le brouillard')}</button
          >
          <button on:click={() => locate('sector-' + sector.id)}
            >{tr('View on globe', 'Voir sur le globe')} ↗</button
          >
          {#key sector.id}<Bookmark id={'sector-' + sector.id} fr={atlas.fr} />{/key}
          {#if sector.scene === 'wild'}<button on:click={() => seed++}
              >{tr('Next ecosystem', 'Autre écosystème')}</button
            >{/if}
          <p>
            {sector.scene === 'wild' ? tr('Simulation', 'Simulation') : 'Ch. ' + sector.chapter} · {sector.note}
            {#if history(sector.id)}{tr(
                ' Dashed lines are illustrative.',
                ' Les pointillés sont indicatifs.',
              )}{/if}
          </p>
        </div>
      </div>
      <Evidence
        id={'sector-' + sector.id}
        label={sector.name}
        chapter={sector.chapter}
        route={!!history(sector.id)}
      />
    {:else if tab === 'ship' && viewer}
      <Crossing {atlas} {viewer} {log} />
    {/if}
  </section>
{/if}

<style>
  a {
    color: #8ed8cc;
    display: inline-block;
    padding: 8px;
  }
  section {
    font-size: 14px;
    margin-bottom: 12px;
  }
  select,
  button {
    max-width: 100%;
    font: inherit;
    background: #102129;
    color: #ebeee9;
    border: 1px solid #38505c;
    padding: 9px 12px;
    border-radius: 8px;
    cursor: pointer;
    color-scheme: dark;
    margin: 0 6px 6px 0;
  }
  button[aria-pressed='true'] {
    color: #efd48c;
    border-color: #bb995a;
  }
  .sheet {
    display: grid;
    grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    margin-top: 8px;
  }
  p {
    color: #b4c6c7;
    margin: 4px 0;
    line-height: 1.45;
  }
  @media (max-width: 680px) {
    .sheet {
      grid-template-columns: 1fr;
      gap: 8px;
    }
    button,
    select {
      padding: 8px;
      font-size: 13px;
    }
  }
</style>
