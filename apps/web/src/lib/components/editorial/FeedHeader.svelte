<script lang="ts" generics="T extends string">
  import { tick, type Snippet } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import Icon from './Icon.svelte'

  let {
    title,
    searchLabel,
    customize,
    bookmarks,
    saved,
    ready,
    query,
    search,
    toggleSaved,
    shortcutLink,
    modes,
    current,
    select,
    custom,
    preferences,
    navLabel,
  }: {
    title: string
    searchLabel: string
    customize: string
    bookmarks: string
    saved: boolean
    ready: boolean
    query: string
    search: (value: string) => void
    toggleSaved: () => void
    shortcutLink: { href: string; name: string; icon: 'bell' | 'spark' }
    modes: { key: T; label: string }[]
    current: string
    select: (key: T) => void
    custom: boolean
    preferences: Snippet<[() => void, () => void]>
    navLabel: string
  } = $props()
  const fr = $derived($locale === 'fr')
  let panel: HTMLDetailsElement
  let field: HTMLInputElement
  let launch: HTMLButtonElement
  let searching = $state(false)

  function dismiss(event: Event) {
    if (panel.open && !panel.contains(event.target as Node)) panel.open = false
  }
  async function showSearch() {
    searching = true
    await tick()
    field.focus()
  }
  function closeSearch() {
    search('')
    searching = false
    if (launch.offsetWidth) launch.focus()
    else field.focus()
  }
  function shortcut(event: KeyboardEvent) {
    return (
      event.key === '/' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !(event.target as Element)?.closest('input,textarea,select,[contenteditable]')
    )
  }
  function keys(event: KeyboardEvent) {
    if (event.defaultPrevented || document.querySelector('dialog:modal')) return
    if (event.key === 'Escape' && panel.open) {
      panel.open = false
      panel.querySelector('summary')?.focus()
    } else if (event.key === 'Escape' && (searching || document.activeElement === field)) {
      event.preventDefault()
      closeSearch()
    } else if (shortcut(event)) {
      event.preventDefault()
      void showSearch()
    }
  }
  function top() {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
</script>

<svelte:window onpointerdown={dismiss} onfocusin={dismiss} onkeydown={keys} />
<header class="df-head" class:searching={searching || !!query.trim()}>
  <h1>{title}</h1>
  <div class="df-tools">
    <button
      class="df-icon df-launch"
      bind:this={launch}
      aria-label={searchLabel}
      onclick={showSearch}><Icon name="search" size={22} /></button
    >
    <form
      role="search"
      onsubmit={(e) => {
        e.preventDefault()
        field.blur()
        top()
      }}
    >
      <Icon name="search" />
      <input
        type="search"
        aria-label={searchLabel}
        placeholder={searchLabel}
        bind:this={field}
        disabled={!ready}
        autocomplete="off"
        maxlength="120"
        value={query}
        oninput={(e) => {
          search(e.currentTarget.value)
          top()
        }}
      />
      {#if query || searching}
        <button
          type="button"
          class="df-icon"
          aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
          onclick={closeSearch}><Icon name="close" /></button
        >
      {:else}<kbd>/</kbd>{/if}
    </form>
    <button
      class="df-shortcut"
      aria-label={bookmarks}
      aria-pressed={saved}
      disabled={!ready}
      onclick={() => {
        toggleSaved()
        searching = false
        top()
      }}
    >
      <Icon name="bookmark" filled={saved} /><span>{bookmarks}</span>
    </button>
    <a class="df-shortcut df-alerts" href={$link(shortcutLink.href)} aria-label={shortcutLink.name}
      ><Icon name={shortcutLink.icon} /><span>{shortcutLink.name}</span></a
    >
  </div>
  <nav aria-label={navLabel}>
    {#each modes as mode (mode.key)}
      <button
        disabled={!ready}
        aria-pressed={current === mode.key}
        onclick={() => {
          select(mode.key)
          searching = false
        }}>{mode.label}</button
      >
    {/each}
  </nav>
  <details bind:this={panel}>
    <summary aria-label={customize} title={customize}>
      <Icon name="tune" /><span>{fr ? 'Personnaliser' : 'Customize'}</span>
      {#if custom}<i></i>{/if}
    </summary>
    <div class="df-prefs">
      <div class="df-line">
        <h2>{customize}</h2>
        <button
          class="df-icon"
          aria-label={fr ? 'Fermer' : 'Close'}
          onclick={() => (panel.open = false)}><Icon name="close" /></button
        >
      </div>
      {@render preferences(() => (panel.open = false), showSearch)}
    </div>
  </details>
</header>
