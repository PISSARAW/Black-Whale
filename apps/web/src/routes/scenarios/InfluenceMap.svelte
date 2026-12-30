<script lang="ts">
  import { untrack } from 'svelte'
  import { Tween, prefersReducedMotion } from 'svelte/motion'
  import { cubicOut } from 'svelte/easing'
  import { locale, link } from '$lib/i18n'
  import { directed, hunt, troupe, type Model, type Row, type Tie } from '$lib/scenarios/model'
  import Icon from '../theories/workspace/Icon.svelte'
  import type { Person } from './people'
  import Face from './Face.svelte'
  import { clamp, layout, thread, wire } from './network'

  let {
    model,
    people,
    rows,
    ties,
    detail,
    zoom,
    center,
    focus,
    select,
    restore,
    evidence,
  }: {
    model: Model
    people: Person[]
    rows: Row[]
    ties: Tie[]
    detail: boolean
    zoom: number
    center: number
    focus: string
    select: (id: string) => void
    restore: () => void
    evidence: (t: Tie) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  let width = $state(1024),
    height = $state(640)
  let dx = $state(0),
    dy = $state(0)
  let drag = $state<{ x: number; y: number }>()
  const space = $derived({ width, height, detail })
  const target = $derived(layout(space, { model, people, rows, ties }))
  const scene = new Tween(
    untrack(() => target),
    { easing: cubicOut },
  )
  const positions = $derived(scene.current.positions)
  const transform = $derived(
    'translate(' +
      (dx + ((1 - zoom) * width) / 2) +
      'px,' +
      (dy + ((1 - zoom) * height) / 2) +
      'px) scale(' +
      zoom +
      ')',
  )
  const cut = $derived(ties.find((t) => t.id === model.omitted))
  const leaders = $derived(people.filter((p) => !p.minor))
  const members = $derived(people.filter((p) => p.minor))
  const camp = $derived(people.find((p) => p.id === focus)?.camp)
  const pulse = $derived.by(() => {
    const step = model.steps
    const affected = new Set(
      rows
        .filter(
          (r) =>
            step > 0 &&
            r.values[step] - r.baseline[step] !== r.values[step - 1] - r.baseline[step - 1],
        )
        .map((r) => r.id),
    )
    return ties.filter((t) => affected.has(t.from) || affected.has(t.to)).map((t) => t.id)
  })
  let lastSize = ''
  $effect(() => {
    const size = [width, height].join('/')
    void scene.set(target, {
      duration: prefersReducedMotion.current || lastSize !== size ? 0 : 510,
    })
    lastSize = size
  })
  $effect(() => {
    // Recenter after a resize or an explicit action, without resetting pan between steps.
    void center
    void width
    dx = dy = 0
  })
  function start(e: PointerEvent & { currentTarget: HTMLElement }) {
    if (e.button !== 0 || !e.isPrimary || width <= 649) return
    if (e.target instanceof Element && e.target.closest('button,a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag = { x: e.clientX - dx, y: e.clientY - dy }
  }
  function pan(e: PointerEvent) {
    if (!drag || !e.isPrimary) return
    dx = clamp(e.clientX - drag.x, -width * 0.65, width * 0.65)
    dy = clamp(e.clientY - drag.y, -height * 0.65, height * 0.65)
  }
  function labelWidth(p: Person) {
    return (
      Math.max(p.name.length * (width <= 649 ? 7 : 9), width > 765 ? p.role.length * 6.5 : 0) + 10
    )
  }
</script>

<section
  class="field"
  class:drag={!!drag}
  data-zoom={zoom > 1}
  bind:clientWidth={width}
  bind:clientHeight={height}
  aria-label={fr
    ? 'Carte politique des alliances et des conflits'
    : 'Political map of alliances and conflicts'}
  onpointerdown={start}
  onpointermove={pan}
  onlostpointercapture={() => (drag = undefined)}
>
  <div class="space"></div>
  <div class="planet"></div>
  <div class="cam" style:transform>
    <svg
      class="connections"
      {width}
      {height}
      role="group"
      aria-label={fr ? 'Relations documentées' : 'Documented relationships'}
    >
      <defs>
        <mask id="label-space" maskUnits="userSpaceOnUse" x="0" y="0" {width} {height}>
          <rect {width} {height} fill="white" />
          {#each leaders as p (p.id)}
            {@const at = positions[p.camp]}
            <rect
              x={at.x - labelWidth(p) / 2}
              y={at.y + at.d / 2 + 3}
              width={labelWidth(p)}
              height={width > 765 ? 42 : 19}
              rx="6"
              fill="black"
            />
          {/each}
        </mask>
      </defs>
      <g mask="url(#label-space)">
        {#each members as p (p.id)}
          <path class="member" d={thread(positions[p.camp], positions[p.id])} />
        {/each}
        {#each ties as t (t.id)}
          {@const w = wire(t, scene.current, space)}
          {@const removed = t.id === model.omitted}
          <a
            class="relation"
            class:lost={removed}
            class:dim={!!camp && t.from !== camp && t.to !== camp}
            class:conflict={t.type === 'conflict'}
            href={$link('/war?view=network&since=' + t.chapter + '&chapter=' + t.chapter)}
            aria-label={t.label + ' · Ch. ' + t.chapter}
            style:--c={t.type === 'conflict' ? 'var(--rust)' : 'var(--water)'}
            onclick={(e) => {
              e.preventDefault()
              evidence(t)
            }}
          >
            <path class="under" d={w.path} />
            <path class="strand" d={w.path} />
            {#if directed(t) && !removed}
              <path
                d="M-5 -3 0 0 -5 3"
                transform={'translate(' + w.mark.x + ' ' + w.mark.y + ') rotate(' + w.angle + ')'}
                stroke="var(--c)"
                stroke-width="2"
              />
            {/if}
            {#if !removed && pulse.includes(t.id)}
              {#key model.steps}<path class="impulse" d={w.full} pathLength="1" />{/key}
            {/if}
            <path class="hit" d={w.full} />
          </a>
        {/each}
      </g>
    </svg>
    <div class="pins">
      {#each people as p (p.id)}
        {@const at = positions[p.minor ? p.id : p.camp]}
        <button
          class="pin"
          class:minor={p.minor}
          class:chosen={p.id === focus}
          class:near-left={at.x < 54}
          class:near-right={width - at.x < 54}
          data-person={p.camp === troupe ? 'troop' : p.camp}
          data-source={!p.minor && p.camp === model.source}
          style:left={at.x + 'px'}
          style:top={at.y + 'px'}
          style:--d={at.d + 'px'}
          aria-pressed={p.id === focus}
          aria-label={p.minor ? p.name : p.name + ' · ' + p.role}
          onclick={() => select(p.id)}
        >
          <Face id={p.id} size={at.d} />
          {#if !p.minor}<strong>{p.name}</strong>{/if}
          <span class="who">{p.role}</span>
        </button>
      {/each}
      {#if cut}
        {@const mark = wire(cut, scene.current, space).mark}
        <button
          class="cut"
          style:left={mark.x + 'px'}
          style:top={mark.y + 'px'}
          aria-label={(fr ? 'Rétablir le lien · ' : 'Restore link · ') + cut.label}
          onclick={restore}
        >
          <Icon name="cut" />
          {#if cut.id === hunt && width >= 870 && !detail}<span
              >{fr ? 'Traque suspendue' : 'Hunt suspended'}</span
            >{/if}
        </button>
      {/if}
    </div>
  </div>
</section>
