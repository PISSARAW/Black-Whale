<script lang="ts">
  import { onMount } from 'svelte'
  import { sites } from './distances'
  import { compare } from './compare'
  import { decode, encode } from './recipe'
  import { neighbours } from './bearings'
  import type { Audit } from './audit.server'
  import type { Atlas } from '../types'
  import Scenario from './Scenario.svelte'
  import Findings from './Findings.svelte'
  export let atlas: Atlas
  export let rows: Audit
  export let cap: number | null
  const fr = atlas.fr
  const tr = (a: string, b: string) => (fr ? b : a)
  const available = sites.filter((s) => cap === null || s.chapter <= cap)
  let index = 0,
    a = decode(null, 0),
    b = decode(null, 1),
    picked = 30 * 61 + 30,
    canvas: HTMLCanvasElement
  const colors = ['#142530', '#2ba79e', '#c38e52', '#d7edce']
  $: site = available[index]!
  $: result = compare(site, a, b)
  $: cell = result.cells[picked]!
  $: url =
    '?lab=1&site=' + site.id + '&a=' + encode(a) + '&b=' + encode(b) + '&cell=' + picked + '#lab'
  $: if (canvas) paint(canvas, result)
  const members = atlas.directory?.filter((e) => e.kind === 'member') ?? []
  let member = 0
  $: borders = neighbours(members, members[member]?.id ?? '')
  function paint(el: HTMLCanvasElement, grid: typeof result) {
    const c = el.getContext('2d')
    if (!c) return
    for (const p of grid.cells) {
      c.fillStyle = colors[p.mask]!
      c.fillRect(p.i * 6, p.j * 6, 5.6, 5.6)
    }
  }
  function select(e: MouseEvent) {
    const r = canvas.getBoundingClientRect()
    const axis = (n: number) => Math.min(60, Math.max(0, Math.floor(n * 61)))
    picked = axis((e.clientX - r.left) / r.width) + 61 * axis((e.clientY - r.top) / r.height)
  }
  onMount(() => {
    const q = new URLSearchParams(location.search)
    index = Math.max(
      0,
      available.findIndex((s) => s.id === q.get('site')),
    )
    a = decode(q.get('a'), 0)
    b = decode(q.get('b'), 1)
    const n = Number(q.get('cell'))
    if (q.has('cell') && Number.isInteger(n) && n >= 0 && n < 3721) picked = n
  })
</script>

<section id="lab">
  <h2>{tr('Geography lab', 'Laboratoire géographique')}</h2>
  <select aria-label={tr('Reference', 'Référence')} bind:value={index}>
    {#each available as s, i (s.id)}<option value={i}>{s.name[fr ? 1 : 0]}</option>{/each}
  </select>
  <p>
    {tr(
      'Local grid, north up. Assumed speeds and tolerances.',
      'Grille locale, nord en haut. Vitesses et tolérances hypothétiques.',
    )} ±{result.extent} km · {site.km ? '≈ ' + site.km + ' km' : ''}
  </p>
  <div class="layout">
    <div class="matrix">
      <canvas
        width="366"
        height="366"
        bind:this={canvas}
        aria-label={tr('Candidate cells', 'Zones candidates')}
      ></canvas>
      <button
        class="grid"
        aria-label={tr('Choose a cell', 'Choisir une case')}
        on:click={select}
        on:keydown={(e) => {
          const deltas: Record<string, number> = {
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: -61,
            ArrowDown: 61,
          }
          if (e.key in deltas) {
            e.preventDefault()
            picked = Math.min(3720, Math.max(0, picked + deltas[e.key]!))
          }
        }}
      ></button>
      <span
        style:left={((cell.i + 0.5) * 100) / 61 + '%'}
        style:top={((cell.j + 0.5) * 100) / 61 + '%'}
      ></span>
    </div>
    <Scenario {fr} name="A" bind:value={a} /><Scenario {fr} name="B" bind:value={b} />
  </div>
  <p>
    <b>A · {result.counts[0]}</b> / <em>B · {result.counts[1]}</em> / A ∩ B · {result.counts[2]}
    {tr('sampled cells', 'cases échantillonnées')}
  </p>
  <p aria-live="polite">
    E {cell.point.east.toFixed(1)} km · N {cell.point.north.toFixed(1)} km · {tr(
      'Simulated biome',
      'Biome simulé',
    )} · {cell.climate.cover}
  </p>
  {#each [result.first, result.second] as rules, i (i)}
    <p>
      {i ? 'B' : 'A'} · {#each rules as r (r.id)}{(i ? cell.other : cell).failed.includes(r.id)
          ? '✗'
          : '✓'}
        {r.reference}
      {/each}
    </p>
  {/each}
  <p>
    {tr(
      'Grid samples are not proof. Synthetic climate never excludes a site.',
      'L’échantillonnage ne prouve pas une localisation. Le climat simulé ne peut exclure un site.',
    )}
  </p>
  <a href={url}>{tr('Link to these settings', 'Lien vers ces paramètres')} ↗</a>
  {#if members.length}
    <h3>{tr('Shared borders · Mitene', 'Frontières communes · Mitene')}</h3>
    <select aria-label={tr('Country', 'Pays')} bind:value={member}
      >{#each members as m, i (m.id)}<option value={i}>{m.name}</option>{/each}</select
    >
    {borders.map((e) => e.name).join(' · ')}
  {/if}
  <Findings {rows} {fr} />
</section>

<style>
  section {
    margin: 18px auto 60px;
    max-width: 1100px;
    padding: clamp(14px, 3vw, 32px);
    border: 1px solid #344850;
    background: #0a151d;
    color: #cedad8;
    border-radius: 16px;
    scroll-margin-top: 80px;
  }
  h2 {
    font:
      30px Georgia,
      serif;
    color: #f6eedc;
    margin: 0 0 15px;
  }
  select {
    max-width: 100%;
    padding: 9px;
    color-scheme: dark;
    color: inherit;
    background: #152831;
    border-radius: 7px;
  }
  .layout {
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr;
    gap: 12px;
    align-items: center;
  }
  .matrix {
    position: relative;
    width: 100%;
    max-width: 366px;
    margin: auto;
  }
  canvas {
    display: block;
    width: 100%;
    height: auto;
  }
  .grid {
    position: absolute;
    inset: 0;
    background: transparent;
    border: 0;
    width: 100%;
    cursor: crosshair;
  }
  span {
    position: absolute;
    pointer-events: none;
    transform: translate(-50%, -50%);
    width: 10px;
    height: 10px;
    border: 2px solid #f48065;
    border-radius: 50%;
  }
  a,
  b {
    color: #79dcd0;
  }
  em {
    color: #e4b075;
  }
  p {
    font-size: 14px;
    line-height: 1.45;
  }
  @media (max-width: 740px) {
    .layout {
      grid-template-columns: 1fr 1fr;
    }
    .matrix {
      grid-column: span 2;
    }
  }
</style>
