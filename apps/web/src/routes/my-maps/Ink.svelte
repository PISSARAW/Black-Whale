<script lang="ts">
  import ToolIcon from './ToolIcon.svelte'
  import { colors, segments, type Pin } from './atlas'
  import type { Editor } from './editor.svelte'
  import type { Route } from './routing'
  import { clamp, type Point } from './camera'

  let {
    editor,
    fr,
    routes,
    pins,
    size,
    vertex,
  }: {
    editor: Editor
    fr: boolean
    routes: Route[]
    pins: Pin[][]
    size: number
    vertex: (Point & { index: number }) | null
  } = $props()
  let deck = $derived(editor.deck)
  const points = (items: Point[]) => items.map((p) => p.x + ',' + p.y).join(' ')
  let selecting = $derived(editor.tool === 'select' && !editor.moving)
  const handles = $derived(
    editor.art?.points.map((p, i) => (vertex?.index === i ? vertex : p)) ?? [],
  )
  function nudge(event: KeyboardEvent, p: Point, index: number) {
    const delta: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }
    if (!Object.hasOwn(delta, event.key)) return
    event.preventDefault()
    const [dx, dy] = delta[event.key]
    editor.moveVertex(index, { x: clamp(p.x + dx, 0, 1000), y: clamp(p.y + dy, 0, 600) })
  }
</script>

<div class="map-ink" class:sketching={!!editor.shape}>
  <svg class="connections" viewBox="0 0 1000 600" aria-hidden="true">
    <defs>
      {#each colors as c, i (c)}
        <marker
          id={'mm-tip-' + i}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"><path d="M0 0 10 5 0 10 2 5Z" fill={c} /></marker
        >
      {/each}
    </defs>
    {#each editor.plan.layers as layer, l (l)}
      {#if editor.visible(l)}
        {@const color = colors[layer.color]}
        {#each layer.drawings as art, i (i)}
          {#if art.deck === deck}
            {@const active = editor.active === l && editor.drawing === i}
            {@const path = points(active ? handles : art.points)}
            {@const fill = colors[art.color]}
            <g
              class:chosen={active}
              stroke={fill}
              stroke-width={active ? 4 : 2.5}
              stroke-linejoin="round"
            >
              {#if art.kind === 'zone'}
                <polygon points={path} {fill} fill-opacity={active ? 0.34 : 0.21} />
              {:else}
                <polyline
                  points={path}
                  fill="none"
                  marker-end={art.kind === 'arrow' ? 'url(#mm-tip-' + art.color + ')' : undefined}
                />
              {/if}
              {#if selecting}
                <!-- The list exposes the same action to keyboard and screen reader users. -->
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
                <polyline
                  class="hit"
                  points={path}
                  stroke="transparent"
                  stroke-width="14"
                  fill={art.kind === 'zone' ? 'transparent' : 'none'}
                  onclick={() => editor.selectDrawing(i, l)}
                />
              {/if}
            </g>
          {/if}
        {/each}
        {#if layer.mode === 'direct'}
          {#each segments(pins[l], deck) as { p, next, i } (i)}
            <polyline class="road" points={points([p, next])} stroke="#051621" stroke-width="5" />
            <line
              x1={p.x}
              y1={p.y}
              x2={next.x}
              y2={next.y}
              stroke={color}
              stroke-width="2.5"
              stroke-dasharray="9 6"
            />
          {/each}
        {:else if layer.mode === 'ship'}
          {#each routes[l].legs as leg (leg.from)}
            {#each leg.segments.filter((s) => s.deck === deck) as s, j (j)}
              <polyline
                class="road"
                points={s.points}
                fill="none"
                stroke="#04171e"
                stroke-width="6.5"
              />
              <polyline
                class="passage"
                points={s.points}
                fill="none"
                stroke={color}
                stroke-width="3.5"
                stroke-dasharray={s.inferred ? '7 4' : undefined}
              />
            {/each}
          {/each}
        {/if}
      {/if}
    {/each}
    {#if editor.draft.length}
      {@const color = colors[editor.layer.color]}
      <polyline
        points={points(editor.draft)}
        fill={editor.shape === 'zone' ? color : 'none'}
        fill-opacity="0.22"
        stroke={color}
        stroke-width="2.5"
        stroke-dasharray="6 4"
      />
      {#each editor.draft as p, i (i)}
        <circle
          cx={p.x}
          cy={p.y}
          r={4600 / size}
          fill={color}
          stroke="#09181f"
          stroke-width="1.5"
        />
      {/each}
    {/if}
  </svg>
  {#if !editor.viewing}
    {#each handles as point, i (i)}
      <button
        class="vertex"
        aria-label={(fr ? 'Sommet ' : 'Vertex ') + (i + 1)}
        data-vertex
        data-index={i}
        style:left={point.x / 10 + '%'}
        style:top={point.y / 6 + '%'}
        onkeydown={(e) => nudge(e, point, i)}><span></span></button
      >
    {/each}
  {/if}
  {#each pins as rows, l (l)}
    {#if editor.visible(l)}
      {#each rows as pin, index (index)}
        {#if pin.deck === deck}
          {@const name = pin.label || (fr ? 'Repère ' : 'Pin ') + (index + 1)}
          <button
            class="pin"
            data-index={!editor.viewing && l === editor.active ? index : undefined}
            aria-label={name}
            aria-pressed={editor.active === l && editor.selected === index}
            style:left={pin.x / 10 + '%'}
            style:top={pin.y / 6 + '%'}
            style:--pin={colors[pin.color]}
            title={name}
            onclick={() => editor.pick(index, l)}
          >
            <span class="waypoint"
              >{#if pin.icon === 'number'}{index + 1}{:else}<ToolIcon
                  name={pin.icon}
                  size={17}
                />{/if}</span
            >
          </button>
        {/if}
      {/each}
    {/if}
  {/each}
</div>

<style>
  .vertex {
    position: absolute;
    width: 26px;
    height: 26px;
    cursor: move;
    touch-action: none;
    transform: translate(-50%, -50%);
    z-index: 3;
  }
  .vertex span {
    border: 2px solid #0b1c25;
    border-radius: 3px;
    background: #fff8df;
    width: 11px;
    height: 11px;
    box-shadow: 0 1px 5px #0007;
  }
  .vertex:hover span,
  .vertex:focus-visible span {
    background: var(--gold);
    width: 14px;
    height: 14px;
  }
  .connections :is(polygon, circle) {
    vector-effect: non-scaling-stroke;
  }
  .hit {
    pointer-events: painted;
    cursor: pointer;
  }
  .sketching .pin {
    pointer-events: none;
  }
  .connections polyline {
    stroke-linejoin: round;
  }
  .pin:not([data-index]) {
    cursor: pointer;
  }
</style>
