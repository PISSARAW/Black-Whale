<script lang="ts">
  import { names } from './placeNames'
  import { exits } from './walking'
  import { itinerary } from './itinerary'
  import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
  let {
    fr,
    current,
    select,
    travel,
  }: { fr: boolean; current: string; select: (id: string) => void; travel: (id: string) => void } =
    $props()
  const coords: Record<string, [number, number]> = {
    repetition: [2, 0],
    audiovisuel: [0, 1],
    eglise: [1, 1],
    auditorium: [2, 1],
    cimetiere: [0, 2],
    abords: [1, 2],
    usine: [2, 2],
    quartier: [1, 3],
    decharge: [1, 4],
    foret: [1, 5],
    'vallee-brumeuse': [1, 6],
    decombres: [1, 7],
  }
  const short: Record<string, string> = {
    quartier: 'Quartier',
    abords: 'Parvis',
    eglise: 'Église',
    decharge: 'Décharge',
    foret: 'Forêt',
    audiovisuel: 'Audiovisuel',
    repetition: 'Répétition',
    'vallee-brumeuse': 'Vallée',
    decombres: 'Décombres',
  }
  const label = (id: string) => (fr ? LOCATIONS.find((p) => p.id === id)!.label : names[id])
  const edges = Object.keys(coords).flatMap((id) =>
    exits[id].filter((e) => e.to > id).map((e) => [id, e.to]),
  )
  let target = $state('')
  const route = $derived(itinerary(current, target || current))
</script>

<div class="map">
  <svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
    {#each edges as [a, b] (a + b)}
      <line
        x1={50 + coords[a][0] * 100}
        y1={25 + coords[a][1] * 50}
        x2={50 + coords[b][0] * 100}
        y2={25 + coords[b][1] * 50}
        stroke={route.includes(a) && route.includes(b) ? '#efcd72' : '#707783'}
        stroke-width="2"
      />
    {/each}
  </svg>
  <span aria-hidden="true">↑ N</span>
  {#each Object.entries(coords) as [id, [x, y]] (id)}
    <button
      style:grid-column={x + 1}
      style:grid-row={y + 1}
      aria-current={current === id ? 'location' : undefined}
      aria-pressed={id === target}
      title={label(id)}
      onclick={() => (target = id)}
      >{fr ? (short[id] ?? label(id)) : names[id]}{#if id === 'cimetiere'}<small
          >{fr ? 'Salassa' : 'Sarasa'}</small
        >{/if}</button
    >
  {/each}
</div>
{#if target && target !== current}
  <p>{route.map(label).join(' → ')}</p>
  <div class="actions">
    <button onclick={() => travel(target)}>{fr ? 'Guider à pied' : 'Guide on foot'}</button>
    <button onclick={() => select(target)}>{fr ? 'Aller directement' : 'Go directly'}</button>
  </div>
{:else}
  <p>{fr ? 'Vous êtes ici' : 'You are here'} · <b>{label(current)}</b></p>
  <p>
    {fr
      ? 'Choisissez un lieu sur le plan pour voir le trajet.'
      : 'Pick a place on the map to see the route.'}
  </p>
{/if}

<style>
  .map {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(8, 1fr);
    height: clamp(380px, 55dvh, 530px);
    position: relative;
    background:
      radial-gradient(#ffffff16 1px, transparent 1px) 0 0/14px 14px,
      #101318;
    border: 1px solid var(--line-default);
    border-radius: 6px;
    align-items: center;
    justify-items: center;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  span {
    grid-row: 1;
    grid-column: 1;
    color: #c5c6c8;
    font-size: 0.74rem;
    letter-spacing: 0.15em;
  }
  button {
    position: relative;
    cursor: pointer;
    background: #20252d;
    color: var(--text-primary);
    border: 1px solid #474e58;
    border-radius: 4px;
    padding: 0.45rem 0.3rem;
    min-height: 37px;
    font-size: 0.8rem;
  }
  small {
    display: block;
    font-size: 0.72rem;
  }
  .map button {
    width: 93%;
    overflow-wrap: anywhere;
  }
  button[aria-current] {
    background: #e2c36e;
    color: #101111;
  }
  button:hover,
  button[aria-pressed='true'],
  .actions button:first-child {
    color: #ffe396;
    border-color: #e2c36e;
    background: #302819;
  }
  .actions {
    display: flex;
    gap: 0.45rem;
  }
  .actions button {
    flex: 1;
    min-height: 44px;
  }
  p {
    margin: 0.85rem 0;
    font-size: 0.87rem;
    line-height: 1.55;
    color: var(--text-secondary);
  }
</style>
