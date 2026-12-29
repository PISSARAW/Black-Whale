<script lang="ts">
  import Icon from './Icon.svelte'
  import { onMount } from 'svelte'
  import { drawLicense, editions, editionFor, serial, type Edition } from './license'
  export let id: string
  export let alias: string
  export let fr: boolean
  let preview: HTMLCanvasElement
  let dialog: HTMLDialogElement
  let expanded = false
  let face: HTMLCanvasElement
  let trigger: HTMLButtonElement
  let edition: Edition = '2011'
  let back = false
  let temporary = false
  $: storageKey = 'ebw.license.' + id
  onMount(() => {
    try {
      edition = editionFor(localStorage.getItem(storageKey))
    } catch {
      temporary = true
    }
  })
  $: if (preview) drawLicense(preview, { edition, id, alias }, false)
  $: if (expanded && face) drawLicense(face, { edition, id, alias }, back)
  function openLicense() {
    back = false
    expanded = true
    dialog.showModal()
  }
  function closeLicense() {
    expanded = false
    trigger.focus({ preventScroll: true })
  }
  function choose(next: Edition) {
    edition = next
    back = false
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      temporary = true
    }
  }
  function download() {
    const link = document.createElement('a')
    link.download = 'hunter-' + edition + (back ? '-verso' : '-recto') + '.png'
    link.href = face.toDataURL('image/png')
    link.click()
  }
</script>

<button
  class="license-link"
  type="button"
  bind:this={trigger}
  aria-haspopup="dialog"
  on:click={openLicense}
>
  <canvas class="preview" width="135" height="219" bind:this={preview} aria-hidden="true"></canvas>
  <span class="mobile-only">{fr ? 'Ma licence' : 'My license'}</span>
  <span class="desktop-only">{fr ? 'Voir ma licence' : 'View my license'}</span>
  <span class="desktop-only arrow"><Icon name="next" size={18} /></span>
  <span class="sr-only">{fr ? 'Édition' : 'Edition'} {edition}</span>
</button>

<dialog bind:this={dialog} closedby="any" aria-labelledby="license-title" on:close={closeLicense}>
  <header>
    <h2 id="license-title">{fr ? 'Ma licence' : 'My license'}</h2>
    <button
      class="close"
      type="button"
      aria-label={fr ? 'Fermer' : 'Close'}
      on:click={() => dialog.close()}
    >
      <Icon name="close" />
    </button>
  </header>
  {#if expanded}
    <div class="segmented" role="group" aria-label={fr ? 'Édition' : 'Edition'}>
      {#each editions as item (item)}
        <button type="button" aria-pressed={edition === item} on:click={() => choose(item)}
          >{item}</button
        >
      {/each}
    </div>
    <button
      class="stage"
      type="button"
      aria-label={fr ? 'Retourner la licence' : 'Flip license'}
      aria-pressed={back}
      on:click={() => (back = !back)}
    >
      <canvas width="1350" height="2190" bind:this={face}></canvas>
    </button>
    <output
      >{back ? (fr ? 'Verso' : 'Back') : fr ? 'Recto' : 'Front'} · {serial(id)
        .match(/.{4}/g)
        ?.join(' ')}</output
    >
    <div class="tools">
      <button type="button" on:click={() => (back = !back)}
        ><Icon name="flip" size={18} />{fr ? 'Retourner' : 'Flip'}</button
      >
      <button type="button" on:click={download}
        ><Icon name="download" size={18} />{fr ? 'Exporter' : 'Export'} PNG</button
      >
    </div>
    {#if back && edition !== '1999'}<small
        >{fr
          ? 'Le verso exporté contient ton pseudo.'
          : 'The exported back includes your alias.'}</small
      >{/if}
    {#if temporary}<small>{fr ? 'Choix temporaire' : 'Temporary selection'}</small>{/if}
  {/if}
</dialog>

<style>
  .license-link {
    display: flex;
    flex: none;
    align-items: center;
    gap: 0.625rem;
    margin-left: auto;
    color: var(--sky);
    font: 600 0.9375rem var(--font-sans);
  }
  .license-link:hover {
    color: white;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .preview {
    width: 2.3125rem;
    height: auto;
  }
  .arrow {
    line-height: 0;
  }
  @media (max-width: 700px) {
    .license-link {
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.8125rem;
    }
    .preview {
      width: 1.8125rem;
    }
  }
  dialog {
    margin: auto;
    width: min(25rem, calc(100vw - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 1rem 1.25rem 1.5rem;
    color: inherit;
    background: var(--sheet);
    border: 1px solid var(--outline);
    border-radius: 1rem;
    text-align: center;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #02060bc9;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  header h2 {
    font-size: 1.3rem;
  }
  .close {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-right: -0.5rem;
    border-radius: var(--radius-md);
  }
  .segmented {
    display: flex;
    border-bottom: 1px solid var(--outline);
  }
  .segmented button {
    flex: 1;
    color: var(--secondary);
    font-size: 0.91rem;
    font-weight: 600;
    min-height: 44px;
    border-bottom: 2px solid transparent;
  }
  .segmented button:hover {
    color: white;
  }
  .segmented button[aria-pressed='true'] {
    color: var(--sky);
    border-color: currentColor;
  }
  .tools {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    flex-wrap: wrap;
  }
  .tools button {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.55rem 0.75rem;
    min-height: 44px;
    color: var(--sky);
    font-weight: 600;
    font-size: 0.9rem;
    border-radius: var(--radius-md);
  }
  .tools button:hover,
  .close:hover {
    background: #203347;
  }
  .stage {
    margin: 1.5rem auto 1rem;
    display: block;
    width: clamp(8.5rem, 27svh, 13.5rem);
    aspect-ratio: 450/730;
    border-radius: 7.1% / 4.4%;
  }
  output {
    display: block;
    font: 0.82rem/1.5 var(--font-mono);
    color: var(--secondary);
    letter-spacing: 0.04em;
    margin-bottom: 0.65rem;
  }
  .stage canvas {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }
  small {
    display: block;
    color: var(--secondary);
    margin-top: 0.6rem;
  }
  @media (max-width: 390px) {
    dialog {
      padding-inline: 0.85rem;
    }
    .tools button {
      font-size: 0.82rem;
      padding-inline: 0.3rem;
    }
  }
</style>
