<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Scene } from './navigation'
  import { sceneDay } from './navigation'
  import type { Person } from './tracks'
  import {
    closestMark,
    markTitle,
    maxLevel,
    voyageScale,
    type Mark,
    type Zoom,
  } from './voyageScale'
  import { minuteOfDay } from './timeScale'
  import ShipPointer from './ShipPointer.svelte'
  let {
    items,
    active,
    tracks,
    step,
  }: { items: Scene[]; active: Scene; tracks: Person[]; step: (id: string) => void } = $props()
  let zoom = $state<Zoom>(0)
  let fr = $derived($locale === 'fr')
  let limit = $derived(maxLevel(active.event))
  let level = $derived(Math.min(zoom, limit) as Zoom)
  let scale = $derived(voyageScale(items, active, { level, locale: $locale }))
  let here = $derived(scale.marks[scale.current])
  let hover = $state<number>()
  let preview = $derived(hover === undefined ? undefined : closestMark(scale.marks, hover))
  let peak = $derived(Math.max(1, ...scale.cells.map((c) => c.count)))
  let day = $derived(sceneDay(active.event))
  let hour = $derived(Math.floor((minuteOfDay(active.event) ?? 0) / 60))
  let title = $derived(
    ['Voyage', (fr ? 'Jour ' : 'Day ') + day, String(hour).padStart(2, '0') + ' h'][level],
  )
  let zoomIn = $derived(
    level === 0
      ? fr
        ? 'Voir la journée'
        : 'Zoom to day'
      : fr
        ? 'Voir cette heure'
        : 'Zoom to hour',
  )
  let zoomOut = $derived(fr ? 'Dézoomer' : 'Zoom out')
  function resize(delta: number) {
    hover = undefined
    zoom = Math.max(0, Math.min(limit, level + delta)) as Zoom
  }
  function move(e: PointerEvent & { currentTarget: HTMLInputElement }) {
    const box = e.currentTarget.getBoundingClientRect()
    hover = ((e.clientX - box.left) * 100) / box.width
  }
  function choose(mark?: Mark) {
    if (mark && mark.scene.event.id !== active.event.id) step(mark.scene.event.id)
  }
  function keys(e: KeyboardEvent) {
    const i = scale.current
    const positions: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowUp: i + 1,
      ArrowLeft: i - 1,
      ArrowDown: i - 1,
      Home: 0,
      End: scale.marks.length - 1,
    }
    const position = positions[e.key]
    if (position === undefined) return
    e.preventDefault()
    hover = undefined
    choose(scale.marks[position])
  }
</script>

{#if here}
  <div class="time-rail">
    <div class="zoom">
      <button onclick={() => resize(-1)} disabled={level === 0} aria-label={zoomOut} title={zoomOut}
        >−</button
      >
      <span>{title}</span>
      <button
        onclick={() => resize(1)}
        disabled={level === limit}
        aria-label={zoomIn}
        title={level === limit && limit < 2
          ? fr
            ? 'Horaire non précisé'
            : 'Time not specified'
          : zoomIn}>+</button
      >
    </div>
    <div
      class="ruler"
      class:day={level === 1}
      class:clock={level > 0}
      style:--now={here.position + '%'}
    >
      {#each scale.cells as cell, i (cell.label)}
        <span
          class="cell"
          class:empty={!cell.count}
          class:current={here.position >= cell.start && here.position < cell.start + cell.width}
          class:other={cell.extra}
          class:minor={i % 2 !== 0 && !cell.extra}
          class:thin={i % 4 !== 0 && !cell.extra}
          style:left={cell.start + '%'}
          style:width={cell.width + '%'}
        >
          <i
            style:height={(cell.count ? Math.round(Math.sqrt(cell.count / peak) * 10) + 2 : 0) +
              'px'}
          ></i>
          <small>{cell.label}</small>
        </span>
      {/each}
      {#each scale.marks as m (m.scene.event.id)}
        <i
          class="tick"
          class:estimated={m.estimated}
          class:key={m.landmark}
          style:left={m.position + '%'}
        ></i>
      {/each}
      {#if here.width}<span class="range" style:width={here.width + '%'}></span>{/if}
      <i class="cursor" class:estimated={here.estimated}></i>
      <input
        type="range"
        min="0"
        max="100"
        step="any"
        value={here.position}
        aria-label={fr ? 'Frise du voyage' : 'Voyage timeline'}
        aria-valuetext={markTitle(here, $locale)}
        oninput={(e) => choose(closestMark(scale.marks, e.currentTarget.valueAsNumber))}
        onpointermove={move}
        onpointerdown={move}
        onpointerleave={() => (hover = undefined)}
        onpointercancel={() => (hover = undefined)}
        onpointerup={(e) => {
          if (e.pointerType !== 'mouse') hover = undefined
        }}
        onkeydown={keys}
      />
      {#if preview}
        <div
          class="rail-hint"
          style:left={preview.position + '%'}
          style:--shift={-preview.position + '%'}
        >
          {#if preview.landmark}◆
          {/if}{markTitle(preview, $locale)}
        </div>
      {/if}
    </div>
    <ShipPointer {active} {tracks} />
  </div>
{/if}

<style>
  .time-rail,
  .zoom {
    display: flex;
    align-items: center;
  }
  .time-rail {
    gap: 1.1rem;
    background: var(--surface-deep);
    border-block: 1px solid var(--line);
    padding: 0 0.7rem;
    min-height: 48px;
    color: var(--text-secondary);
  }
  .zoom {
    font: 500 0.78rem var(--font-sans);
    white-space: nowrap;
    gap: 0.22rem;
  }
  .zoom span {
    min-width: 3.25rem;
    text-align: center;
  }
  button {
    color: inherit;
    border: 0;
    background: none;
    font: 1.15rem var(--font-sans);
    height: 44px;
    width: 34px;
    padding: 0;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    color: var(--accent-gold-bright);
  }
  button:disabled {
    opacity: 0.33;
    cursor: default;
  }
  .time-rail :global(.ship-pointer) {
    width: clamp(8.5rem, 15vw, 15rem);
  }
  .ruler {
    position: relative;
    flex: 1;
    min-width: 0;
    height: 46px;
    isolation: isolate;
  }
  .ruler:before,
  .ruler:after {
    content: '';
    position: absolute;
    top: 24px;
    left: 0;
    right: 0;
    height: 1px;
    background: #425058;
  }
  .ruler:after {
    right: auto;
    width: var(--now);
    background: var(--accent-gold);
  }
  .cell,
  .tick,
  .cursor,
  .range {
    position: absolute;
    pointer-events: none;
  }
  .cell {
    bottom: 0;
    height: 100%;
    text-align: center;
  }
  .cell i {
    position: absolute;
    bottom: 22px;
    left: 2px;
    right: 2px;
    background: #24353d;
    border-radius: 1px 1px 0 0;
  }
  .cell small {
    font: 0.66rem var(--font-mono);
    position: absolute;
    bottom: 4px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .clock .cell:not(.other) small {
    left: 0;
  }
  .cell.current small {
    color: var(--accent-gold-bright);
  }
  .cell.empty small {
    color: #72818a;
  }
  .cell.current i {
    background: #595137;
  }
  .cell.other i,
  .range {
    background: repeating-linear-gradient(120deg, #78868c55 0 1px, transparent 1px 4px);
  }
  .range {
    height: 13px;
    top: 11px;
    border-inline: 1px dashed var(--accent-gold);
  }
  .tick {
    height: 7px;
    top: 17px;
    width: 1px;
    background: #90a2ac;
    transform: translateX(-50%);
  }
  .tick.key {
    height: 13px;
    top: 11px;
    background: var(--accent-gold);
  }
  .tick.key:after {
    content: '';
    position: absolute;
    top: -2px;
    left: -1.5px;
    width: 4px;
    height: 4px;
    background: var(--accent-gold);
    transform: rotate(45deg);
  }
  .tick.estimated {
    background: transparent;
    border-left: 1px dashed #9ba8ac;
  }
  .cursor,
  .range {
    left: var(--now);
    transform: translateX(-50%);
  }
  .cursor {
    top: 5px;
    height: 22px;
    width: 2px;
    background: var(--accent-gold-bright);
    z-index: 1;
  }
  .cursor:after {
    content: '';
    position: absolute;
    bottom: 0;
    left: -3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent-gold-bright);
    box-shadow: 0 0 0 2px var(--surface-deep);
  }
  .cursor.estimated:after {
    background: var(--surface-deep);
    border: 1.5px solid var(--accent-gold-bright);
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    margin: 0;
    appearance: none;
    cursor: ew-resize;
    touch-action: none;
    z-index: 2;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    width: 1px;
    height: 44px;
  }
  input::-moz-range-thumb {
    width: 1px;
    height: 44px;
    border: 0;
  }
  .ruler:has(input:focus-visible) {
    outline: 2px solid var(--accent-gold);
  }
  .rail-hint {
    position: absolute;
    bottom: 100%;
    width: max-content;
    max-width: min(100%, 25rem);
    padding: 0.52rem 0.76rem;
    transform: translateX(var(--shift));
    color: var(--text-primary);
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    font-size: 0.77rem;
    line-height: 1.4;
    border-radius: 0.42rem;
    pointer-events: none;
  }
  @media (max-width: 970px) {
    .day .cell.minor small {
      display: none;
    }
    .time-rail {
      gap: 0.65rem;
    }
  }
  @media (max-width: 650px) {
    .time-rail {
      gap: 0.42rem;
      padding: 0 0.24rem;
      min-height: 42px;
    }
    .zoom {
      gap: 0;
      font-size: 0.68rem;
    }
    .zoom span {
      min-width: 2.48rem;
    }
    button {
      height: 42px;
      width: 28px;
    }
    .ruler {
      height: 42px;
    }
    .cell i {
      bottom: 18px;
    }
    .cell small {
      bottom: 2px;
      font-size: 0.57rem;
    }
    .day .cell.thin small,
    .cell.minor small {
      display: none;
    }
    .rail-hint {
      font-size: 0.7rem;
      max-width: 100%;
    }
  }
</style>
