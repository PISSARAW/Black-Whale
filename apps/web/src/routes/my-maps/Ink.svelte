<script lang="ts">
  import { clusterColors, type Group } from './cartography'
  import { contextPress } from './items.svelte'
  import { evidence } from './investigation'
  import { markerColor, measurement } from './narrative'
  import { passengerPhoto } from '$lib/photos'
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
    groups,
    hidden,
    showGroup,
  }: {
    editor: Editor
    fr: boolean
    routes: Route[]
    pins: Pin[][]
    size: number
    groups: Group[]
    hidden: Set<Pin>
    showGroup: (g: Group) => void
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
            {@const active =
              editor.active === l &&
              (editor.drawing === i || editor.items.has({ kind: 'drawing', index: i }))}
            {@const path = points(
              editor.active === l && editor.drawing === i ? handles : art.points,
            )}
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
              {#if selecting || editor.items.multiple}
                <!-- The list exposes the same action to keyboard and screen reader users. -->
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
                <polyline
                  class="hit"
                  points={path}
                  stroke="transparent"
                  stroke-width="14"
                  fill={art.kind === 'zone' ? 'transparent' : 'none'}
                  use:contextPress={(pos) =>
                    editor.items.menu({ kind: 'drawing', index: i }, l, pos)}
                  onclick={(e) => editor.items.choose({ kind: 'drawing', index: i }, l, e.shiftKey)}
                  ><title>{art.label ? art.label + ' · ' : ''}{measurement(art, fr)}</title
                  ></polyline
                >
              {/if}
            </g>
          {/if}
        {/each}
        {#if !editor.filtering && layer.mode === 'direct'}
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
        {:else if !editor.filtering && layer.mode === 'ship'}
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
  {#each groups as group, i (i)}
    <button
      class="cluster"
      class:chosen={group.members.some(
        (m) =>
          m.layer === editor.active &&
          (m.index === editor.selected || editor.items.has({ kind: 'pin', index: m.index })),
      )}
      aria-label={group.members.length + (fr ? ' repères proches' : ' nearby pins')}
      style:background={clusterColors(group, editor.plan.layers, colors)}
      style:left={group.x / 10 + '%'}
      style:top={group.y / 6 + '%'}
      onclick={() => showGroup(group)}
    >
      <b class="waypoint">×{group.members.length}</b>
    </button>
  {/each}
  {#each pins as rows, l (l)}
    {#if editor.visible(l)}
      {#each rows as pin, index (index)}
        {#if pin.deck === deck && editor.allowed(pin)}
          {@const person = editor.catalogue.characters.find((c) => c.id === pin.character)}
          {@const photo = pin.photo || (person && passengerPhoto(person.id))}
          {@const item = { kind: 'pin' as const, index }}
          {@const name = pin.label || (fr ? 'Repère ' : 'Pin ') + (index + 1)}
          <button
            class="pin"
            class:grouped={hidden.has(pin)}
            use:contextPress={(pos) => editor.items.menu(item, l, pos)}
            data-index={!editor.viewing && !editor.items.multiple && l === editor.active
              ? index
              : undefined}
            aria-label={name}
            aria-pressed={editor.active === l &&
              (editor.selected === index || editor.items.has(item))}
            style:left={pin.x / 10 + '%'}
            style:top={pin.y / 6 + '%'}
            style:--pin={colors[markerColor(editor.plan.layers[l], pin)]}
            onclick={(e) => editor.items.choose(item, l, e.shiftKey)}
          >
            <span class="waypoint"
              >{#if photo && pin.icon === 'person'}<img
                  src={photo}
                  alt=""
                  width="22"
                  height="22"
                />{:else if pin.icon === 'number'}{index + 1}{:else}<ToolIcon
                  name={pin.icon}
                  size={17}
                />{/if}</span
            >
            <strong
              class="tip"
              class:edge={pin.y < 140}
              class:west={pin.x < 210}
              class:east={pin.x > 790}
              >{name}
              {#if person && person.name !== name}<small>{person.name}</small>{/if}
              {#if pin.status}<small>{evidence(pin, fr)} · Ch. {editor.dateOf(pin)}</small>{/if}
            </strong>
          </button>
        {/if}
      {/each}
    {/if}
  {/each}
</div>

<style>
  .pin.grouped {
    display: none;
  }
  .cluster {
    position: absolute;
    transform: translate(-50%, -50%);
    min-width: 39px;
    height: 33px;
    padding: 3px;
    border-radius: 9px;
    border: 2px solid #071c26;
    box-shadow:
      3px -3px #8da7ae,
      4px -4px 0 1px #0a1d24;
    touch-action: none;
    z-index: 2;
  }
  @media (pointer: coarse) {
    .cluster {
      min-width: 40px;
      min-height: 40px;
    }
  }
  .cluster b {
    width: 100%;
    height: 100%;
    padding-inline: 3px;
    border-radius: 5px;
    font-weight: 750;
    background: #112734;
    color: #fff;
    display: grid;
    place-items: center;
    font-size: 0.8rem;
  }
  .cluster:is(.chosen, :hover) {
    outline: 2px solid #fff;
    outline-offset: 1px;
  }
  .sketching .cluster,
  .pin[aria-pressed='true'] .tip {
    pointer-events: none;
  }
  .pin[aria-pressed='true'] .tip {
    display: none;
  }

  .waypoint img {
    border-radius: 50%;
    object-fit: cover;
  }
  .tip {
    position: absolute;
    bottom: calc(100% + 3px);
    padding: 6px 10px;
    display: none;
    background: #06161ef5;
    color: #f4f6ed;
    border: 1px solid #536a73;
    border-radius: 6px;
    width: max-content;
    max-width: 180px;
    overflow-wrap: anywhere;
    box-shadow: 0 3px 14px #0008;
    font-size: 0.78rem;
    font-weight: 600;
    pointer-events: none;
  }
  .tip.edge {
    top: calc(100% + 3px);
    bottom: auto;
  }
  .tip.west {
    left: 50%;
  }
  .tip.east {
    right: 50%;
  }
  .tip small {
    display: block;
    color: #a6d9d4;
    font-weight: 500;
  }
  .pin:focus-visible .tip {
    display: block;
  }
  @media (hover: hover) {
    .pin:hover .tip {
      display: block;
    }
  }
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
