<script lang="ts">
  import type { DeckNavigation } from './deckNavigation'
  export let nav: DeckNavigation
  export let canvas: HTMLCanvasElement
  let hovered = ''
  let pointer: [number, number] = [0, 0]
  function preview(e: PointerEvent) {
    if (e.buttons) {
      hovered = ''
      return
    }
    const box = canvas.getBoundingClientRect()
    const x = e.clientX - box.left,
      y = e.clientY - box.top
    hovered = nav.hover([x / box.width, y / box.height])
    pointer = [Math.max(8, Math.min(x + 15, box.width - 222)), Math.max(12, y - 44)]
  }
</script>

<svelte:window on:pointermove={preview} />
{#if hovered}<span class="hover" style:left={pointer[0] + 'px'} style:top={pointer[1] + 'px'}
    >{hovered}</span
  >{/if}

<style>
  .hover {
    position: absolute;
    background: #0d2435ef;
    border: 1px solid #e8c179;
    color: white;
    font-size: 13px;
    max-width: 210px;
    padding: 7px 10px;
    border-radius: 8px;
    pointer-events: none;
  }
</style>
