<script lang="ts">
  import type { Guide, Sector } from './guide.server'
  import type { Atlas } from '../types'
  import { shoreline } from './coasts'
  import { peaks } from './pap'
  import { labyrinth } from './brion'
  import { channels } from './hellbell'
  import { hash } from '../nature/field'
  import { ecology } from './wild'
  export let atlas: Atlas
  export let area: Guide[number] | undefined = undefined
  export let sector: Sector | undefined = undefined
  export let active = 0
  export let fog = true
  export let seed = 1
  $: scene = area?.kind ?? sector?.scene
  $: cells = ecology(scene === 'wild' ? seed : (scene?.length ?? 1))
  $: shore = shoreline(atlas)
    .map(([x, y]) => [x * 300, y * 165].join(','))
    .join(' ')
</script>

<div class="chart">
  <svg viewBox="0 0 300 165" role="img" aria-label={area?.name ?? sector?.name}>
    <rect width="300" height="165" fill="#103348" />
    {#if ['lake', 'coast', 'landing', 'sea'].includes(scene ?? '')}
      <rect width="300" height="165" fill="#305947" />
      <polygon points={shore} fill="#103348" stroke="#90cdbc" />
      {#each atlas.patches.filter((p) => p.band === 'land' || p.band === 'isle') as p (p.ring)}
        <polygon
          points={p.ring.map(([x, y]) => [x * 300, y * 165].join(',')).join(' ')}
          fill="#839d68"
        />
      {/each}
    {:else}
      {#each cells as cell, i (i)}
        <rect
          x={cell.x}
          y={cell.y}
          width="10.5"
          height="11.5"
          fill={cell.color}
          opacity={scene === 'wild' ? 1 : 0.45}
        />
        {#if scene === 'forest' || scene === 'wood'}<circle
            cx={cell.x + 10 * hash(i, 8)}
            cy={cell.y + 10 * hash(7, i)}
            r={cell.r + 4}
            fill={cell.r > 3 ? '#4a8053' : cell.r > 2 ? '#305d40' : '#386f55'}
          />{/if}
      {/each}
      {#if scene === 'island'}
        <path
          d="M0 0H300V165H0Z M25 98 Q20 23 126 12 T279 90 Q272 155 140 151 T25 98"
          fill-rule="evenodd"
          fill="#123d58"
          stroke="#77b2a1"
        />
      {:else if scene === 'peak' || scene === 'ridge' || scene === 'ore'}
        {#each peaks() as p (p.x)}<path
            d={'M' + (p.x - 48) + ' 142 L' + p.x + ' ' + p.y + ' l52 ' + (p.h + 45) + 'Z'}
            fill="#59706a"
            stroke="#adc1af"
          />{/each}
      {:else if scene === 'tower'}
        <path d="M87 154L133 22H167L213 154Z" fill="#384454" stroke="#ecdaae" />
        {#each Array(12) as _, i (i)}<rect
            x={129 - i * 4}
            y={21 + i * 11}
            width={42 + i * 8}
            height="5"
            fill="#91acae"
          />{/each}
      {:else if scene === 'split'}
        <path d="M150 0V165" stroke="#edcd79" stroke-dasharray="3 5" />
      {:else if scene === 'maze'}
        {#each labyrinth() as d, i (i)}<path
            {d}
            transform="translate(70 0)"
            fill="none"
            stroke="#d7cc96"
            stroke-width="4"
          />{/each}
      {:else if scene === 'marsh'}
        {#each channels() as d, i (i)}<path
            {d}
            stroke="#498c91"
            stroke-width="12"
            fill="none"
          />{/each}
      {:else if scene === 'springs'}
        {#each [68, 150, 232] as x (x)}<ellipse
            cx={x}
            cy={x === 150 ? 48 : 107}
            rx="37"
            ry="25"
            fill="#489798"
            stroke="#95e5c4"
          />{/each}
      {:else if scene === 'city' || scene === 'palace'}
        {#each cells.filter((_, i) => i % 2 === 0) as cell, i (i)}<rect
            x={cell.x}
            y={cell.y}
            width="16"
            height="8"
            fill="#7e8d87"
          />{/each}
      {/if}
    {/if}
    {#if area}
      {#if scene === 'trail'}<polyline
          points={area.nodes
            .filter((n) => Number(n.id.slice(3)) <= 31)
            .map((n) => [n.x * 3, n.y * 1.65].join(','))
            .join(' ')}
          fill="none"
          stroke="#efd081"
          stroke-dasharray="3 3"
        />{/if}
    {:else if fog}
      <path
        d="M0 0H300V165H0Z M72 82a78 60 0 1 0 156 0a78 60 0 1 0 -156 0"
        fill="#061019bc"
        fill-rule="evenodd"
      />
    {/if}
    {#if sector?.at && ['lake', 'coast', 'landing'].includes(scene ?? '')}<circle
        cx={sector.at[0] * 300}
        cy={sector.at[1] * 165}
        r="4"
        fill="#ffda80"
      />{/if}
  </svg>
  {#if area}
    {#each area.nodes as n, i (n.id)}
      <button
        type="button"
        aria-label={n.label}
        title={n.label}
        aria-pressed={i === active}
        on:click={() => (active = i)}
        style:left={n.x + '%'}
        style:top={n.y + '%'}>{i + 1}</button
      >
    {/each}
  {/if}
</div>

<style>
  .chart {
    width: 100%;
    max-width: 300px;
    position: relative;
    margin: auto;
  }
  button {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid #dfcf91;
    background: #102432;
    color: white;
    padding: 0;
    cursor: pointer;
    font: 11px system-ui;
  }
  button[aria-pressed='true'],
  button:hover,
  button:focus-visible {
    background: #ffcf70;
    color: #15242d;
    z-index: 1;
    box-shadow: 0 0 0 3px #ffd57742;
  }
  svg {
    width: 100%;
    display: block;
    border-radius: 10px;
    max-height: 210px;
  }
</style>
