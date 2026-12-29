<script lang="ts">
  import { locale } from '$lib/i18n'
  let { raised = $bindable(false), onclose }: { raised: boolean; onclose?: () => void } = $props()
  let start = 0
  let dragged = false

  function down(event: PointerEvent) {
    start = event.clientY
    dragged = false
    ;(event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId)
  }
  function up(event: PointerEvent) {
    const delta = event.clientY - start
    if (Math.abs(delta) < 18) return
    dragged = true
    if (!raised && delta > 60) onclose?.()
    else raised = delta < 0
  }
</script>

<button
  class="sheet-handle"
  aria-expanded={raised}
  aria-label={raised
    ? $locale === 'fr'
      ? 'Réduire le panneau'
      : 'Collapse panel'
    : $locale === 'fr'
      ? 'Développer le panneau'
      : 'Expand panel'}
  onpointerdown={down}
  onpointerup={up}
  onclick={(event) => {
    if (!dragged || !event.detail) raised = !raised
  }}
>
  <span></span>
</button>

<style>
  button {
    display: none;
  }
  @media (max-width: 760px) {
    button {
      display: grid;
      place-items: center;
      flex: none;
      width: 100%;
      height: 28px;
      touch-action: none;
      cursor: ns-resize;
      background: none;
      border: 0;
    }
    span {
      width: 2.6rem;
      height: 4px;
      border-radius: 4px;
      background: var(--text-muted);
    }
  }
</style>
