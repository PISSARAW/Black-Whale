<script lang="ts">
  import type { Snippet } from 'svelte'
  import { t } from '$lib/i18n'
  import SheetHandle from '$lib/components/ship/SheetHandle.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'

  let {
    title,
    children,
    onclose,
    wide = false,
  }: {
    title: string
    children: Snippet
    onclose: () => void
    wide?: boolean
  } = $props()
  let raised = $state(false)
  function show(dialog: HTMLDialogElement) {
    dialog.showModal()
    return { destroy: () => dialog.close() }
  }
</script>

<dialog
  use:show
  class="scene-dialog"
  class:wide
  aria-labelledby="timeline-panel-title"
  {onclose}
  onclick={(event) => {
    if (event.target === event.currentTarget) event.currentTarget.close()
  }}
>
  <div class="ship-panel" class:raised>
    <SheetHandle bind:raised />
    <header>
      <h2 id="timeline-panel-title">{title}</h2>
      <form method="dialog">
        <button class="close" aria-label={$t.common.close}><ShipIcon name="close" /></button>
      </form>
    </header>
    <div class="ship-panel-content">{@render children()}</div>
  </div>
</dialog>

<style>
  :global(html:has(.scene-dialog[open])) {
    overflow: hidden;
  }
  dialog {
    position: fixed;
    inset: 0;
    max-width: none;
    max-height: none;
    width: 100%;
    height: 100dvh;
    padding: 0;
    margin: 0;
    border: 0;
    color: var(--text-primary);
    background: transparent;
  }
  dialog::backdrop {
    background: #0005;
  }
  .ship-panel {
    position: absolute;
    inset: 0.8rem 0.8rem 0.8rem auto;
    margin: 0;
    width: min(28rem, 96vw);
    height: auto;
    max-height: none;
    box-shadow: 0 6px 40px #0007;
  }
  .wide .ship-panel {
    width: min(60rem, 96vw);
  }
  .ship-panel .close {
    display: grid;
    place-items: center;
  }
  .ship-panel-content {
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    .scene-dialog .ship-panel {
      inset: auto 0 0;
      width: 100%;
      height: 73dvh;
      border-radius: 1.3rem 1.3rem 0 0;
    }
    .scene-dialog .ship-panel.raised {
      height: 96dvh;
    }
    .ship-panel-content {
      padding-bottom: calc(1.25rem + env(safe-area-inset-bottom));
    }
  }
</style>
