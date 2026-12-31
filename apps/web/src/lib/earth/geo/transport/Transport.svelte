<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { Atlas } from '../../types'
  import type { Viewer } from '../../viewer'
  import { transport } from './network'
  import { findRoute } from './route'
  import { ticket } from './ticket'
  import { cursor } from './cursor'
  import { connections } from './connections'
  import { schedule, stamp } from './schedule'
  import { coverage } from './coverage'
  import { colors } from './map'
  import { allowed, rates, modes, type Options } from './cost'
  import type { Mode } from './graph'

  export let atlas: Atlas
  export let viewer: Viewer
  export let walk: ((id: string) => void) | undefined = undefined
  export let closePanel: () => void = () => {}
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const graph = transport(atlas)
  const stops = [...graph.nodes.values()].sort(
    (a, b) =>
      Number(b.city) - Number(a.city) || a.label.localeCompare(b.label, atlas.fr ? 'fr' : 'en'),
  )
  const format = new Intl.NumberFormat(atlas.fr ? 'fr' : 'en', { maximumFractionDigits: 1 })
  const name = (id: number) => graph.nodes.get(id)!.label
  const labels = {
    road: tr('Road', 'Route'),
    rail: tr('Rail', 'Train'),
    ferry: tr('Ferry', 'Ferry'),
    air: tr('Airship', 'Dirigeable'),
  }
  let open = false
  let departure = 8
  let start = graph.nodes.has(47) ? 47 : stops.at(0)?.id
  const firstLine = graph.edges.find((e) => e.from === start || e.to === start)
  let end =
    graph.nodes.has(133) && start !== 133
      ? 133
      : firstLine?.from === start
        ? firstLine?.to
        : firstLine?.from
  let closed: number | undefined
  let via: number | undefined
  let enabled: Mode[] = modes.slice()
  let priority: Options['priority'] = 'time'
  let island = false
  let showAll = false
  function reverse() {
    if (start == null || end == null) return
    const from = start
    start = end
    end = from
  }
  $: options = { modes: enabled, priority, island, closed }
  $: arrival = end != null && graph.nodes.get(end)?.city ? 'he-' + String(end).padStart(3, '0') : ''
  $: stats = coverage(atlas, graph, options)
  $: result =
    open && start != null && end != null && start !== end
      ? findRoute(graph, { start, end, options, via })
      : undefined
  $: alternative =
    result && start != null && end != null
      ? findRoute(graph, {
          start,
          end,
          options: { ...options, priority: priority === 'time' ? 'distance' : 'time' },
          via,
        })
      : undefined
  let progress = 0
  $: marker = result && cursor(result, progress / 1000, atlas.outer)
  $: overlay = {
    cursor: marker?.at,
    active: result?.stages ?? [],
    background: showAll ? graph.edges.filter((e) => allowed(e, options)) : [],
  }
  $: viewer.transport(open ? overlay : undefined)
  onDestroy(() => viewer.transport())
</script>

{#if stops.length > 1}
  <details bind:open>
    <summary>{tr('Transport network', 'Réseau de transport')}</summary>
    {#if open}
      <p>
        {tr(
          'Simulated services and timetables. Some locations are speculative.',
          'Liaisons et durées simulées. Certains lieux ont une position hypothétique.',
        )}
      </p>
      <label
        >{tr('From', 'Départ')}
        <select bind:value={start}
          >{#each stops as stop (stop.id)}<option value={stop.id}>{stop.label}</option
            >{/each}</select
        >
      </label>
      {#if start != null}
        <details>
          <summary>{tr('Direct links from here', 'Liaisons directes au départ')}</summary>
          {#each connections(graph, start, options) as link (link)}
            <button
              on:click={() => {
                end = link.id
                via = undefined
              }}>{labels[link.mode]} · {name(link.id)} · {format.format(link.km)} km</button
            >
          {:else}<p>{tr('No active service', 'Aucune desserte active')}</p>{/each}
        </details>
      {/if}
      <label
        >{tr('Via', 'Étape obligatoire')}
        <select bind:value={via}
          ><option value={undefined}>{tr('None', 'Aucune')}</option>
          {#each stops as stop (stop.id)}<option value={stop.id}>{stop.label}</option>{/each}
        </select>
      </label>
      <button disabled={start == null || end == null || start === end} on:click={reverse}>
        {tr('Reverse', 'Inverser')}
      </button>
      <label
        >{tr('To', 'Arrivée')}
        <select bind:value={end}
          >{#each stops as stop (stop.id)}<option value={stop.id}>{stop.label}</option
            >{/each}</select
        >
      </label>
      <label
        >{tr('Optimize for', 'Privilégier')}
        <select bind:value={priority}>
          <option value="time">{tr('Fastest', 'Durée minimale')}</option>
          <option value="distance">{tr('Shortest', 'Distance minimale')}</option>
        </select>
      </label>
      <label
        >{tr('Simulate a closed stop', 'Simuler la fermeture d’un arrêt')}
        <select bind:value={closed}
          ><option value={undefined}>{tr('None', 'Aucune')}</option>
          {#each stops as stop (stop.id)}<option value={stop.id}>{stop.label}</option>{/each}
        </select>
      </label>
      <fieldset>
        <legend>{tr('Allowed modes', 'Modes autorisés')}</legend>
        {#each modes as mode (mode)}
          {#if graph.edges.some((edge) => edge.mode === mode)}
            <label
              ><input type="checkbox" bind:group={enabled} value={mode} />
              <span style:color={colors[mode]}>{labels[mode]}</span> · {rates[mode]} km/h
            </label>
          {/if}
        {/each}
      </fieldset>
      {#if graph.edges.some((edge) => edge.restricted)}
        <label
          ><input type="checkbox" bind:checked={island} />
          {tr(
            'Allow a fictional ferry to Greed Island',
            'Autoriser un ferry fictif vers Greed Island',
          )}
        </label>
      {/if}
      <label
        ><input type="checkbox" bind:checked={showAll} />{tr(
          'Show all enabled lines',
          'Afficher toutes les lignes activées',
        )}</label
      >
      {#if stats.possible}
        <p>
          {stats.links}
          {tr('links', 'liaisons')} · {stats.served}/{stats.total}
          {tr('cities linked to another city', 'villes reliées à une autre ville')}
          · {stats.pairs}/{stats.possible}
          {tr('city pairs', 'couples de villes')}
        </p>
      {/if}
      <label
        >{tr('Departure hour · single clock', 'Heure de départ · horloge commune')}
        <select bind:value={departure}
          >{#each Array.from({ length: 24 }, (_, i) => i) as hour (hour)}
            <option value={hour}>{stamp(hour, atlas.fr)}</option>
          {/each}</select
        >
      </label>
      <div aria-live="polite">
        {#if result}
          {#if arrival && walk}
            <button
              on:click={() => {
                open = false
                walk?.(arrival)
              }}>{tr('Walk at destination', 'Explorer l’arrivée à pied')}</button
            >
          {/if}
          <a
            download="hunter-earth.txt"
            href={'data:text/plain;charset=utf-8,' +
              encodeURIComponent(ticket(result, departure, { fr: atlas.fr, name, labels }))}
          >
            {tr('Save itinerary', 'Enregistrer l’itinéraire')}
          </a>
          <strong>{format.format(result.km)} km · {format.format(result.hours)} h</strong>
          {#if alternative}
            {#if Math.abs(result.hours - alternative.hours) > 0.001 || Math.abs(result.km - alternative.km) > 0.001}
              <p>
                {priority === 'time'
                  ? tr('Shortest', 'Distance minimale')
                  : tr('Fastest', 'Durée minimale')}
                · {format.format(alternative.km)} km · {format.format(alternative.hours)} h
              </p>
            {:else}<p>
                {tr(
                  'Both criteria give the same totals.',
                  'Les deux critères donnent les mêmes totaux.',
                )}
              </p>{/if}
          {/if}
          <p>{tr('Mode changes', 'Changements de mode')} · {result.changes}</p>
          {#if result.stages.some((s) => s.restricted)}<p>
              {tr('Includes the fictional island ferry.', 'Inclut le ferry fictif de l’île.')}
            </p>{/if}
          {#if marker}
            <label
              >{tr('Journey time', 'Heure du trajet')} · {stamp(
                departure + (result.hours * progress) / 1000,
                atlas.fr,
              )}
              <input type="range" min="0" max="1000" bind:value={progress} />
            </label>
            <p>
              {marker.waiting ? tr('Waiting', 'Attente') : labels[marker.stage.mode]} · {name(
                marker.stage.from,
              )} → {name(marker.stage.to)}
            </p>
          {/if}
          <ol>
            {#each schedule(result, departure) as { stage, depart, arrive } (stage)}
              <li>
                <span style:color={colors[stage.mode]}>{labels[stage.mode]}</span> · {name(
                  stage.from,
                )} → {name(stage.to)}
                <br />{stamp(depart, atlas.fr)} → {stamp(arrive, atlas.fr)}<br />{format.format(
                  stage.km,
                )} km · {format.format(stage.hours)} h
                <button
                  on:click={() => {
                    viewer.transport({ active: [stage], background: result?.stages ?? [] }, true)
                    closePanel()
                  }}
                >
                  {tr('View this leg', 'Voir ce tronçon')}
                </button>
                {#if stage.delay}
                  · {tr('includes', 'dont')}
                  {stage.delay * 60} min {tr('waiting', 'd’attente')}{/if}
              </li>
            {/each}
          </ol>
        {:else if start === end}<p>
            {tr('Choose two different stops.', 'Choisis deux arrêts différents.')}
          </p>
        {:else}<p>
            {tr(
              'No connection in this edition with these modes.',
              'Aucune liaison dans cette édition avec ces modes.',
            )}
          </p>{/if}
      </div>
      <button
        disabled={!result && !overlay.background.length}
        on:click={() => {
          viewer.transport(overlay, true)
          closePanel()
        }}>{tr('Frame on map', 'Cadrer sur la carte')}</button
      >
    {/if}
  </details>
{/if}

<style>
  details {
    margin: 0.65rem 0;
    font-size: 0.85rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  a {
    display: block;
    color: inherit;
    text-decoration: underline;
    padding-block: 0.4rem;
  }
  summary,
  select,
  button {
    cursor: pointer;
  }
  label,
  select {
    display: block;
    margin: 0.4rem 0;
  }
  select {
    width: 100%;
    color: inherit;
    background: #102837;
    padding: 0.45rem;
    border-radius: 0.4rem;
  }
  fieldset {
    border: 1px solid #ffffff36;
    border-radius: 0.4rem;
    min-width: 0;
  }
  li {
    margin-bottom: 0.5rem;
  }
  ol {
    padding-inline-start: 1.3rem;
    max-height: 28vh;
    overflow: auto;
  }
</style>
