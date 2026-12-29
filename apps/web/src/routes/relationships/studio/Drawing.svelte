<script lang="ts">
  import { untrack } from 'svelte'
  import { bounds, inks, type Piece } from './document'
  import type { Gestures } from './gestures.svelte'
  import Glyph from './Glyph.svelte'
  let {
    gestures: g,
    inspect,
    fr,
  }: { gestures: Gestures; inspect: (i: Piece) => void; fr: boolean } = $props()
  let width = $state(0),
    height = $state(0)
  let svg: SVGSVGElement
  const e = $derived(g.edit)
  const boardId = $derived(e.active?.id)
  const items = $derived(g.busy ?? e.items)
  const selected = $derived(items.filter((i) => e.selected.includes(i.id)))
  const b = $derived(selected.length ? bounds(selected) : undefined)
  const camera = $derived(g.camera)
  const x = $derived(width / 2 + camera.pan.x),
    y = $derived(height / 2 + camera.pan.y)
  const z = $derived(camera.zoom)
  $effect(() => {
    if (!width || !height || !boardId) return
    g.svg = svg
    if (!g.presenting) untrack(() => g.fit())
  })
  $effect(() => {
    if (!width || !height || !e.shared) return
    const frame = g.viewport()
    if (frame) g.edit.live.frame(frame)
  })
  $effect(() => {
    if (!g.following) return
    const peer = e.peers.find((p) => p.slot === g.following)
    if (peer?.frame) untrack(() => g.look(peer.frame!))
    if (!peer) g.following = undefined
  })
  function open(event: MouseEvent) {
    if (g.presenting) return
    const id = (event.target as Element).closest('[data-object]')?.getAttribute('data-object')
    const item = e.items.find((p) => p.id === id)
    if (item) inspect(item)
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<svg
  class="drawing"
  bind:this={svg}
  bind:clientWidth={width}
  bind:clientHeight={height}
  role="application"
  aria-label={fr ? 'Espace de dessin' : 'Drawing surface'}
  tabindex="0"
  style:background-position={x + 'px ' + y + 'px'}
  style:background-size={22 * z + 'px ' + 22 * z + 'px'}
  class:inking={e.tool !== 'move' && !e.readOnly}
  onpointerdown={(ev) => g.down(ev)}
  onpointermove={(ev) => g.move(ev)}
  onpointerleave={() => e.live.track()}
  onpointerup={(ev) => g.up(ev)}
  onpointercancel={(ev) => g.up(ev)}
  onwheel={(ev) => {
    g.following = undefined
    camera.wheel(ev)
  }}
  ondblclick={open}
  onkeydown={(ev) => camera.key(ev)}
>
  <g data-plane transform={'translate(' + x + ' ' + y + ') scale(' + z + ')'}>
    {#each items as item (item.id)}<Glyph {item} />{/each}
    {#each e.peers as peer (peer.slot)}
      {@const item = peer.selection && items.find((i) => i.id === peer.selection)}
      {#if item}
        {@const rect = bounds([item])}
        <rect
          data-handle
          pointer-events="none"
          x={rect.x - 8 / z}
          y={rect.y - 8 / z}
          width={rect.w + 16 / z}
          height={rect.h + 16 / z}
          rx={4 / z}
          stroke={inks[2 + (peer.slot % 4)]}
          stroke-width={2 / z}
          stroke-dasharray={6 / z + ' ' + 3 / z}
          fill="none"
        />
      {/if}
    {/each}
    {#if b}
      <g data-handle>
        <rect
          x={b.x - 5 / z}
          y={b.y - 5 / z}
          width={b.w + 10 / z}
          height={b.h + 10 / z}
          fill="none"
          pointer-events="none"
          stroke="#1b65d8"
          stroke-width={1.6 / z}
          rx="4"
        />
        {#if selected.length === 1 && !selected[0].locked && selected[0].kind !== 'arrow' && !e.readOnly}
          <circle
            data-resize
            cx={b.x + b.w + 4 / z}
            cy={b.y + b.h + 4 / z}
            r={8 / z}
            fill="white"
            stroke="#1b65d8"
            stroke-width={2 / z}
            style="cursor:nwse-resize"
          />
        {/if}
      </g>
    {/if}
    {#if g.region}<rect
        data-handle
        x={g.region.x}
        y={g.region.y}
        width={g.region.w}
        height={g.region.h}
        fill="#1372ff16"
        stroke="#1b65d8"
        stroke-width={1 / z}
      />{/if}
  </g>
</svg>

<style>
  .drawing {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    user-select: none;
    touch-action: none;
    cursor: grab;
    background-image: radial-gradient(circle, #bbc4d0aa 0.8px, transparent 1px);
  }
  .drawing:active {
    cursor: grabbing;
  }
  .drawing :global([data-object]) {
    cursor: move;
  }
  .drawing.inking,
  .drawing.inking :global([data-object]) {
    cursor: crosshair;
  }
</style>
