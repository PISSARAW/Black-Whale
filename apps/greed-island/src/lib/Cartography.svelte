<script lang="ts">
  import { base } from '$app/paths'
  import type { AtlasPlaceId } from './atlasModels'

  const atlas = `${base}/cartographie/index.html`
  let dialog: HTMLDialogElement
  let frameSrc = $state<string>()

  function open(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    frameSrc = atlas
    dialog.showModal()
  }

  export function openModel(id: AtlasPlaceId) {
    frameSrc = `${base}/lieux?lieu=${encodeURIComponent(id)}`
    if (!dialog.open) dialog.showModal()
  }

  function allowEscape(event: Event) {
    const frame = event.currentTarget
    if (!(frame instanceof HTMLIFrameElement)) return
    frame.contentDocument?.addEventListener('keydown', (key) => {
      if (key.key === 'Escape' && !key.defaultPrevented) dialog.close()
    })
  }
</script>

<a class="open-atlas" href={atlas} onclick={open}>Carte de Greed Island</a>

<dialog
  bind:this={dialog}
  aria-labelledby="cartography-title"
  onclose={() => (frameSrc = undefined)}
  onkeydown={(event) => event.stopPropagation()}
>
  <div class="atlas-header">
    <h2 id="cartography-title">Atlas de Greed Island</h2>
    <form method="dialog">
      <button type="submit">Fermer</button>
    </form>
  </div>
  {#if frameSrc}
    <iframe src={frameSrc} title="Carte et lieux en trois dimensions" onload={allowEscape}></iframe>
  {/if}
</dialog>

<style>
  .open-atlas,
  button {
    padding: 0.45rem 0.65rem;
    border: 1px solid #8e7650;
    border-radius: 0.4rem;
    background: var(--panel);
    color: var(--gold);
    font-size: 0.875rem;
    text-decoration: none;
  }

  .open-atlas:hover,
  button:hover {
    background: #34413a;
  }

  dialog {
    width: min(64rem, 96vw);
    height: min(54rem, 94dvh);
    max-width: none;
    max-height: none;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 0.65rem;
    background: var(--panel);
    color: inherit;
  }

  dialog[open] {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 70%);
  }

  .atlas-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.6rem 1rem;
    border-bottom: 1px solid var(--border);
  }

  h2 {
    margin: 0;
    font: 1.15rem var(--display);
  }

  iframe {
    width: 100%;
    height: 100%;
    border: 0;
  }
</style>
