<script lang="ts">
  import Publishing from './Publishing.svelte'
  import type { Remote } from './online'
  import type { Cloud } from './cloud.svelte'
  import { onMount } from 'svelte'
  import { link } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { encode, layerName, type Plan } from './atlas'
  import { withoutNotes } from './places'
  let {
    fr,
    plan,
    close,
    cloud,
    published,
    deleted,
  }: {
    fr: boolean
    plan: Plan
    close: () => void
    cloud: Cloud
    published: (plan: Plan, info: Remote) => void
    deleted: () => void
  } = $props()
  let dialog: HTMLDialogElement
  let field: HTMLInputElement = $state()!
  let permanent = $state(true)
  let include = $state(true)
  let result = $state('')
  let selected = $state<boolean[]>([])
  let subset = $derived({
    ...plan,
    layers: plan.layers
      .filter((l, i) => selected[i] ?? l.visible)
      .map((l) => ({ ...l, visible: true })),
  })
  let hasNotes = $derived(subset.layers.some((l) => l.pins.some((p) => p.note.trim())))
  let count = $derived(subset.layers.reduce((n, l) => n + l.pins.length, 0))
  let shared = $derived(include ? subset : withoutNotes(subset))
  let encoded = $derived(subset.layers.length ? encode(shared) : '')
  let url = $derived(
    encoded && encoded.length <= 2000000 ? location.origin + $link('/my-maps') + encoded : '',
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
    <h2 id="share-title">{fr ? 'Partager la carte' : 'Share map'}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ShipIcon name="close" /></button
    >
  </header>
  {#if cloud.map}
    <nav>
      <button aria-pressed={permanent} onclick={() => (permanent = true)}
        >{fr ? 'Accès en ligne' : 'Online access'}</button
      >
      <button aria-pressed={!permanent} onclick={() => (permanent = false)}
        >{fr ? 'Copie sélective' : 'Selective copy'}</button
      >
    </nav>
  {/if}
  {#if cloud.map && permanent}
    <Publishing {fr} {cloud} plan={shared} {published} {deleted} />
  {:else}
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
        ? 'Le lien ouvre une copie en lecture seule. Seuls les calques cochés sont inclus.'
        : 'The link opens a read-only copy. Only checked layers are included.'}
    </p>
    <fieldset>
      <legend>{fr ? 'Calques à partager' : 'Layers to share'}</legend>
      {#each plan.layers as l, i (i)}
        <label
          ><input
            type="checkbox"
            checked={selected[i] ?? l.visible}
            onchange={(e) => {
              selected[i] = e.currentTarget.checked
              result = ''
            }}
          />
          {layerName(l, i, fr)}{!l.visible ? (fr ? ' (masqué)' : ' (hidden)') : ''}
        </label>
      {/each}
    </fieldset>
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
      <button class="gold" disabled={!url} onclick={copy}
        ><ToolIcon name="copy" />{fr ? 'Copier le lien' : 'Copy link'}</button
      >
    </div>
    {#if encoded && !url}<p>
        {fr
          ? 'Carte trop volumineuse pour un lien direct. Exporte le fichier JSON.'
          : 'Map too large for a direct link. Export JSON instead.'}
      </p>{/if}
    {#if !cloud.map}<hr />
      <Publishing {fr} {cloud} plan={shared} {published} {deleted} />{/if}
  {/if}
</dialog>

<style>
  nav {
    display: flex;
    gap: 15px;
    margin-bottom: 10px;
  }
  nav button {
    min-height: 40px;
  }
  nav button[aria-pressed='true'] {
    color: var(--gold);
    box-shadow: inset 0 -2px;
  }
  hr {
    border: none;
    border-top: 1px solid var(--rule);
    margin: 14px 0;
  }

  fieldset {
    margin-top: 12px;
    border: 1px solid #385360;
    border-radius: 7px;
    max-height: 30dvh;
    overflow: auto;
    padding: 5px 12px;
  }
  legend {
    font-size: 0.8rem;
    color: var(--quiet);
    padding: 0 6px;
  }
  fieldset label {
    margin: 0;
    overflow-wrap: anywhere;
  }
  fieldset input {
    flex-shrink: 0;
  }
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
