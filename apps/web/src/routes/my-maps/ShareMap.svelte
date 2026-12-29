<script lang="ts">
  import { onMount } from 'svelte'
  import { link } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { encode, type Plan } from './atlas'
  import { withoutNotes } from './places'
  let { fr, plan, close }: { fr: boolean; plan: Plan; close: () => void } = $props()
  let dialog: HTMLDialogElement
  let field: HTMLInputElement
  let include = $state(true)
  let result = $state('')
  let hasNotes = $derived(plan.layers.some((l) => l.pins.some((p) => p.note.trim())))
  let count = $derived(plan.layers.reduce((n, l) => n + l.pins.length, 0))
  let url = $derived(
    location.origin + $link('/my-maps') + encode(include ? plan : withoutNotes(plan)),
  )
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      result = fr ? 'Lien copié.' : 'Link copied.'
    } catch {
      field.focus()
      field.select()
      result = fr
        ? 'Le lien est sélectionné. Copie-le avec ton clavier.'
        : 'The link is selected. Copy it using your keyboard.'
    }
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="share-title">
  <header>
    <h2 id="share-title">{fr ? 'Partager une copie' : 'Share a copy'}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ShipIcon name="close" /></button
    >
  </header>
  <div class="summary">
    <ShipIcon name="guide" />
    <div>
      <strong>{plan.name || (fr ? 'Carte sans titre' : 'Untitled map')}</strong><small
        >Ch. {plan.chapter} · {count}
        {fr ? 'repère' : 'pin'}{count > 1 ? 's' : ''}</small
      >
    </div>
  </div>
  <p>
    {fr
      ? 'Toute personne disposant du lien pourra lire cette version de la carte. Tous les calques, même masqués, sont inclus. Les modifications futures resteront sur ton appareil.'
      : 'Anyone with this link can read this version of your map. All layers, including hidden ones, are included. Future changes will stay on this device.'}
  </p>
  {#if hasNotes}
    <label
      ><input type="checkbox" bind:checked={include} onchange={() => (result = '')} />{fr
        ? 'Inclure les notes des repères'
        : 'Include pin notes'}</label
    >
  {/if}
  <input
    bind:this={field}
    class="url"
    aria-label="URL"
    value={url}
    readonly
    onfocus={(e) => e.currentTarget.select()}
  />
  <div class="bottom">
    <span role="status">{result}</span>
    <button class="gold" onclick={copy}
      ><ToolIcon name="copy" />{fr ? 'Copier le lien' : 'Copy link'}</button
    >
  </div>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 20px 24px;
    width: min(460px, calc(100vw - 24px));
    max-height: 92dvh;
    border: 1px solid #41545c;
    background: #10212a;
    border-radius: 13px;
    color: #eff4ed;
    box-shadow: 0 12px 52px #0009;
  }
  dialog::backdrop {
    background: #010809bb;
  }
  header,
  .summary,
  .bottom,
  label {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  header,
  .bottom {
    justify-content: space-between;
  }
  header button {
    width: 42px;
    height: 42px;
  }
  dialog h2 {
    font-size: 1.2rem;
  }
  .summary {
    padding: 14px 0;
    margin: 6px 0 16px;
    border-block: 1px solid var(--rule);
    overflow-wrap: anywhere;
  }
  .summary small {
    display: block;
    color: var(--quiet);
    margin-top: 4px;
  }
  p,
  .bottom span {
    font-size: 0.84rem;
    line-height: 1.6;
    color: #c6d6d9;
  }
  label {
    margin-top: 12px;
    min-height: 36px;
    cursor: pointer;
  }
  input[type='checkbox'] {
    accent-color: #e8c978;
    width: 17px;
    height: 17px;
  }
  .url {
    width: 100%;
    padding: 11px;
    background: #07151e;
    color: #b9d1da;
    border: 1px solid #435d65;
    border-radius: 6px;
    margin: 12px 0 16px;
    font-size: 0.85rem;
  }
  .bottom button {
    flex-shrink: 0;
  }
  @media (max-width: 500px) {
    dialog {
      padding: 14px;
    }
    .bottom {
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .url {
      font-size: 1rem;
    }
  }
</style>
