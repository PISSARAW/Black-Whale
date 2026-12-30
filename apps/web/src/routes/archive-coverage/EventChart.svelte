<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import Icon from './Icon.svelte'
  import { chapterTicks, eventScale } from './chart'
  import { getCoverageView } from './view'
  import './chart.css'

  let { series }: { series: PageData['report']['series'] } = $props()
  const fr = $derived($locale === 'fr')
  const first = $derived(series[0].number)
  const last = $derived(series[series.length - 1].number)
  const view = getCoverageView()
  const chapter = $derived(Math.min(last, Math.max(first, view.chapter ?? last)))
  const cumulative = $derived(view.cumulative)
  const open = $derived(view.citations)
  let hover = $state<number | null>(null)
  let width = $state(300)
  const current = $derived(series[chapter - first])
  const selected = $derived(hover ?? chapter - first)
  const count = $derived(current.citations.length)
  const values = $derived(series.map((row) => (cumulative ? row.cumulative : row.citations.length)))
  const scale = $derived(eventScale(Math.max(...values), cumulative))
  const ticks = $derived(chapterTicks(series.length, width))
  const points = $derived(values.map((value, i) => x(i) + ',' + y(value)).join(' '))
  const title = $derived(
    cumulative
      ? events(current.cumulative) + (fr ? ' au total' : ' in total')
      : fr
        ? 'Événements par chapitre'
        : 'Events by chapter',
  )
  const label = $derived(current.chapter?.title ?? (fr ? 'Chapitre ' : 'Chapter ') + chapter)
  const disclosure = $derived(
    fr
      ? (open ? 'Masquer ' : 'Voir ') + (count === 1 ? 'l’événement' : 'les ' + events(count))
      : (open ? 'Hide ' : 'Show ') + events(count),
  )

  function events(n: number) {
    if (fr) return n + (n > 1 ? ' événements' : ' événement')
    return n + (n === 1 ? ' event' : ' events')
  }

  function x(index: number) {
    return ((index + 0.5) * 100) / series.length
  }

  function y(value: number) {
    return 100 - (value / scale.top) * 100
  }

  function inspect(event: PointerEvent & { currentTarget: HTMLInputElement }) {
    if (event.pointerType === 'touch' || event.buttons) return
    const box = event.currentTarget.getBoundingClientRect()
    const n = Math.floor(((event.clientX - box.left) / box.width) * series.length)
    hover = Math.max(0, Math.min(last - first, n))
  }
</script>

<div class="event-chart">
  <div class="chart-heading">
    <h2>{title}</h2>
    <div class="chart-mode" role="group" aria-label={fr ? 'Affichage du graphique' : 'Chart view'}>
      <button
        type="button"
        aria-pressed={!cumulative}
        aria-label={fr ? 'Par chapitre' : 'By chapter'}
        onclick={() => (view.cumulative = false)}
      >
        <Icon name="bars" /><span>{fr ? 'Par chapitre' : 'Per chapter'}</span>
      </button>
      <button
        type="button"
        aria-pressed={cumulative}
        aria-label={fr ? 'Cumul' : 'Cumulative'}
        onclick={() => (view.cumulative = true)}
      >
        <Icon name="trend" /><span>{fr ? 'Cumul' : 'Cumulative'}</span>
      </button>
    </div>
  </div>

  <div class="diagram" class:cumulative>
    <div class="plot" bind:clientWidth={width}>
      <div aria-hidden="true">
        {#each scale.ticks as tick (tick)}
          <div class="gridline" style:top="{y(cumulative ? tick : tick - 0.5)}%">
            <span>{tick}</span>
          </div>
        {/each}
        {#if cumulative}
          <svg class="curve" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="coverage-wash" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="var(--bars)" stop-opacity=".36" />
                <stop offset="100%" stop-color="var(--bars)" stop-opacity=".02" />
              </linearGradient>
            </defs>
            <polygon
              points="{x(0)},100 {points} {x(series.length - 1)},100"
              fill="url(#coverage-wash)"
            />
            <polyline
              {points}
              stroke="var(--bars)"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
              fill="none"
            />
          </svg>
          <div class="marker" style:left="{x(selected)}%" style:top="{y(values[selected])}%"></div>
        {:else}
          <div class="bars">
            {#each series as row, i (row.number)}
              <div
                class="column"
                class:highlight={i === selected}
                style:grid-template-rows="repeat({scale.top}, 1fr)"
              >
                {#each row.citations as _, j (j)}
                  <span style:grid-row={scale.top - j}></span>
                {/each}
              </div>
            {/each}
          </div>
        {/if}
        {#each ticks as i (i)}
          <span class="tick" class:highlight={selected === i} style:left="{x(i)}%"
            >{series[i].number}</span
          >
        {/each}
        {#if hover !== null}
          <div
            class="chart-tip"
            style:left="clamp(5.8rem, {x(hover)}%, 100% - 5.8rem)"
            style:top="{y(values[hover])}%"
          >
            Ch. {series[hover].number} · {events(values[hover])}
          </div>
        {/if}
      </div>
      <input
        type="range"
        min={first}
        max={last}
        step="1"
        value={chapter}
        aria-label={fr ? 'Chapitre à examiner' : 'Inspect a chapter'}
        aria-valuetext="{label} · {cumulative ? title : events(count)}"
        style:--bin="{100 / series.length}%"
        onpointermove={inspect}
        onpointerleave={() => (hover = null)}
        onpointerdown={() => (hover = null)}
        oninput={(event) => {
          view.chapter = event.currentTarget.valueAsNumber
          hover = null
        }}
      />
    </div>
  </div>

  <div class="chart-selection">
    <div class="chart-arrows">
      <button
        type="button"
        aria-label={fr ? 'Chapitre précédent du graphique' : 'Previous chapter on chart'}
        disabled={chapter === first}
        onclick={() => (view.chapter = chapter - 1)}><Icon name="prev" /></button
      >
      <button
        type="button"
        aria-label={fr ? 'Chapitre suivant du graphique' : 'Next chapter on chart'}
        disabled={chapter === last}
        onclick={() => (view.chapter = chapter + 1)}><Icon name="next" /></button
      >
    </div>
    <div class="chart-chapter" aria-live="polite">
      {#if current.chapter}
        <a href={$link(current.chapter.href)}>{label}<Icon name="up-right" /></a>
      {:else}
        {label}
      {/if}
    </div>
  </div>

  {#if count}
    <details class="citations" bind:open={view.citations}>
      <summary>{disclosure}<Icon name="down" /></summary>
      <ol>
        {#each current.citations as item, i (i)}
          <li>
            {#if item}
              <a href={$link(item.href + '?chapter=' + last)}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <span>{item.title}</span><Icon name="up-right" />
              </a>
            {:else}
              <p>
                <Icon name="hide" />{fr
                  ? 'Fiche masquée par votre limite de lecture'
                  : 'Record hidden by your reading limit'}
              </p>
            {/if}
          </li>
        {/each}
      </ol>
    </details>
  {/if}
</div>
