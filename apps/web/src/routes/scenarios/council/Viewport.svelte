<script lang="ts">
  import { onMount } from 'svelte'
  import type { BoardState } from './board'
  import type { Frame, mount } from './stage'
  import type { Person } from '../people'
  import type { Tie } from '$lib/scenarios/model'
  import { signed } from '../decisions'
  import Icon from '../../theories/workspace/Icon.svelte'

  let {
    shot,
    leaders,
    ties,
    select,
    relation,
    fail,
    fr,
    names,
    ready = $bindable(),
  }: {
    shot: BoardState
    leaders: Person[]
    ties: Tie[]
    select: (id: string) => void
    relation: (id: string) => void
    fail: () => void
    fr: boolean
    names: boolean
    ready: boolean
  } = $props()
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof mount>>()
  let frame = $state.raw<Frame>()
  const rows = $derived(new Map(shot.rows.map((r) => [r.id, r])))
  const people = $derived(new Map(leaders.map((p) => [p.camp, p])))
  const severed = $derived(shot.model.omitted === shot.story.id)
  $effect(() => engine?.update(shot))
  export function zoom(factor: number) {
    engine?.zoom(factor)
  }
  export function home() {
    engine?.reset()
  }
  onMount(() => {
    let cancelled = false
    ready = false
    canvas.addEventListener('webglcontextlost', fail)
    void import('./stage')
      .then(({ mount }) => {
        if (cancelled) return
        engine = mount(canvas, {
          leaders,
          ties,
          select,
          relation,
          project: (next) => {
            frame = next
            ready = true
          },
        })
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn('Hunter Scenario', err)
          fail()
        }
      })
    return () => {
      cancelled = true
      canvas.removeEventListener('webglcontextlost', fail)
      engine?.dispose()
    }
  })
</script>

<canvas
  bind:this={canvas}
  inert={shot.paused}
  tabindex="0"
  data-rendered={!!frame}
  aria-label={fr
    ? 'Table 3D · Fais glisser pour tourner, défile pour zoomer'
    : '3D table · Drag to orbit, scroll to zoom'}
></canvas>
{#if !frame}
  <div class="cb-loading" role="status">
    <Icon name="compass" size={35} />{fr ? 'Ouverture du conseil…' : 'Entering the council room…'}
  </div>
{:else if !shot.bare}
  {#each frame.pins as pin (pin.id + pin.reference)}
    {@const p = people.get(pin.id)}
    {@const row = rows.get(pin.id)}
    {#if p && row && pin.visible && (!shot.focus || shot.focus === p.camp)}
      {@const value = (pin.reference ? row.baseline : row.values)[shot.model.steps]}
      <button
        class="cb-tag"
        class:origin={p.camp === shot.model.source}
        data-camp={p.camp}
        data-side={pin.reference ? 'a' : 'b'}
        style:left={pin.x + 'px'}
        style:top={pin.y + 'px'}
        aria-label={p.name + ' · ' + p.role + ' · ' + signed(value)}
        onclick={() => select(pin.id)}
      >
        <span><span>{p.name}</span> <b class:negative={value < 0}>{signed(value)}</b></span>
        {#if names && !shot.split}<small>{p.role}</small>{/if}
      </button>
    {/if}
  {/each}
  {#if frame.link?.visible && !shot.focus && !shot.follow && !shot.split}
    {@const label = severed
      ? fr
        ? 'Rétablir le lien'
        : 'Restore link'
      : fr
        ? 'Retirer le lien'
        : 'Remove link'}
    <button
      class="cb-knot"
      style:left={frame.link.x + 'px'}
      style:top={frame.link.y + 'px'}
      title={label}
      aria-label={label}
      onclick={() => relation(shot.story.id)}
    >
      <Icon name={severed ? 'cut' : 'branch'} size={17} />
    </button>
  {/if}
{/if}
