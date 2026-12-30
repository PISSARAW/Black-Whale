<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import vessel from '../archive-coverage/vessel.svg'
  import Icon from './Icon.svelte'
  let {
    query,
    search,
    ready,
  }: {
    query: string
    search: (value: string) => void
    ready: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const placeholder = $derived(fr ? 'Rechercher dans le guide' : 'Search the guide')
  let input: HTMLInputElement
  function clear() {
    search('')
    input.focus()
  }
  function canSearch({ target, key, ctrlKey, metaKey, altKey }: KeyboardEvent) {
    return (
      key === '/' &&
      !ctrlKey &&
      !metaKey &&
      !altKey &&
      !(target instanceof Element && target.closest('input, textarea, select, [contenteditable]'))
    )
  }
  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    if (event.key === 'Escape' && event.target === input) {
      clear()
      return
    }
    if (!canSearch(event) || document.querySelector('dialog:modal')) return
    event.preventDefault()
    input.focus({ preventScroll: true })
    input.scrollIntoView({ block: 'nearest' })
    input.select()
  }
  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!query.trim()) {
      input.focus()
      return
    }
    document
      .querySelector<HTMLElement>('#gd-results summary, #gd-results a, #gd-results button')
      ?.focus()
  }
</script>

<svelte:window onkeydown={keydown} />
<header class="gd-intro">
  <div class="gd-sky" aria-hidden="true">
    <img class="gd-ship" src={vessel} alt="" width="820" height="415" fetchpriority="high" />
  </div>
  <div class="gd-wide gd-hero">
    <h1>{fr ? 'Guide d’exploration' : 'Explorer’s guide'}</h1>
    <form role="search" class="gd-search" onsubmit={submit}>
      <button type="submit" class="gd-lens" aria-label={fr ? 'Rechercher' : 'Search'}
        ><Icon name="lens" /></button
      >
      <input
        type="search"
        aria-label={placeholder}
        {placeholder}
        autocomplete="off"
        maxlength="100"
        aria-controls="gd-view"
        aria-keyshortcuts="/"
        value={query}
        oninput={(event) => search(event.currentTarget.value)}
        bind:this={input}
        disabled={!ready}
      />
      {#if query}
        <button
          class="gd-empty"
          type="button"
          aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
          onclick={clear}><Icon name="close" /></button
        >
      {:else}
        <kbd aria-hidden="true">/</kbd>
      {/if}
    </form>
    <a class="gd-faq" href={$link('/cite#answers')}
      ><Icon name="help" /><span
        >{fr ? 'Questions fréquentes et sources à citer' : 'FAQ and sources to cite'}</span
      ><Icon name="open" /></a
    >
  </div>
</header>
