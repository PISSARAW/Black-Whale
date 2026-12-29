<script lang="ts">
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let start = 0
  let initial: Editor['sheet'] = 'medium'
  let dragged = false
  function down(e: PointerEvent) {
    if (!(e.currentTarget instanceof HTMLElement)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start = e.clientY
    initial = editor.sheet
    dragged = false
  }
  function move(e: PointerEvent) {
    if (
      !(e.currentTarget instanceof HTMLElement) ||
      !e.currentTarget.hasPointerCapture(e.pointerId)
    )
      return
    const delta = e.clientY - start
    if (Math.abs(delta) < 20) return
    dragged = true
    if (delta < 0) editor.sheet = initial === 'small' && delta > -160 ? 'medium' : 'large'
    else editor.sheet = initial === 'large' && delta < 160 ? 'medium' : 'small'
  }
  function cycle(e: MouseEvent) {
    if (dragged && e.detail) return
    editor.sheet =
      editor.sheet === 'medium' ? 'large' : editor.sheet === 'large' ? 'small' : 'medium'
  }
</script>

<button
  class="grip"
  aria-label={fr ? 'Redimensionner le panneau' : 'Resize panel'}
  onpointerdown={down}
  onpointermove={move}
  onclick={cycle}><span></span></button
>

<style>
  .grip {
    display: none;
  }
  @media (max-width: 780px) {
    .grip {
      display: flex;
      width: 100%;
      height: 24px;
      touch-action: none;
      cursor: ns-resize;
      background: #122831;
      border-top: 1px solid #38515d;
    }
    .grip span {
      background: #87a3ad;
      width: 44px;
      height: 4px;
      border-radius: 3px;
    }
  }
</style>
