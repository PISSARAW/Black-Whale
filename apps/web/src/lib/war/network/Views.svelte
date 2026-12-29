<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/state'
  import { link } from '$lib/i18n'
  import Icon from '../desk/Icon.svelte'
  import type { Atlas } from './atlas.svelte'
  let { atlas, fr }: { atlas: Atlas; fr: boolean } = $props()
  type View = { name: string; query: string; chapter: number }
  let list = $state<View[]>([])
  let title = $state('')
  let status = $state('')
  let copied = $state(false)
  const key = 'black-whale:network:1'
  const view = $derived($link('/war/alliances') + atlas.query())
  const address = $derived(typeof window !== 'undefined' ? window.location.origin + view : view)
  const visible = $derived(list.filter((item) => item.chapter <= atlas.range.chapter))
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (Array.isArray(data))
        list = data.filter(
          (v) =>
            typeof v?.name === 'string' &&
            typeof v?.query === 'string' &&
            v.query.startsWith('?') &&
            Number.isInteger(v.chapter),
        )
    } catch {
      status = fr ? 'Stockage local indisponible.' : 'Local storage unavailable.'
    }
  }
  onMount(read)
  function write(items: View[]) {
    try {
      localStorage.setItem(key, JSON.stringify(items))
      list = items
      title = ''
      status = ''
    } catch {
      status = fr ? 'Enregistrement impossible sur cet appareil.' : 'Cannot save on this device.'
    }
  }
  function save() {
    const name = title.trim()
    if (!name) return
    write([{ name, query: atlas.query(), chapter: atlas.range.chapter }, ...list])
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      copied = true
    } catch {
      status = fr ? 'Sélectionnez le lien pour le copier.' : 'Select the link to copy it.'
    }
  }
</script>

<div class="net-saved">
  <header>
    <h2>{fr ? 'Mes vues' : 'My views'}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => (atlas.saved = false)}
      ><Icon name="close" /></button
    >
  </header>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      save()
    }}
  >
    <label for="view-name">{fr ? 'Enregistrer sur cet appareil' : 'Save on this device'}</label>
    <div>
      <input
        id="view-name"
        bind:value={title}
        required
        maxlength="54"
        placeholder={fr ? 'Nom de la vue' : 'View name'}
      /><button disabled={!title.trim()}>{fr ? 'Enregistrer' : 'Save'}</button>
    </div>
  </form>
  {#each visible as item, i (i)}
    <div class="net-bookmark">
      <a
        data-sveltekit-reload={page.url.search === item.query}
        href={$link('/war/alliances') + item.query}
        onclick={() => (atlas.saved = false)}>{item.name}<small>Ch. {item.chapter}</small></a
      >
      <button
        aria-label={(fr ? 'Supprimer ' : 'Remove ') + item.name}
        onclick={() => write(list.filter((v) => v !== item))}
        ><Icon name="close" size={16} /></button
      >
    </div>
  {/each}
  <label for="net-share">{fr ? 'Partager la vue actuelle' : 'Share current view'}</label>
  <div>
    <input
      readonly
      id="net-share"
      value={address}
      onfocus={(e) => e.currentTarget.select()}
    /><button onclick={copy}
      ><Icon name={copied ? 'check' : 'connect'} size={16} />{copied
        ? fr
          ? 'Copié'
          : 'Copied'
        : fr
          ? 'Copier'
          : 'Copy'}</button
    >
  </div>
  <span role="status">{status}</span>
</div>
