<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import AppIcon from '$lib/search/AppIcon.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import Icon from '../guide/Icon.svelte'
  import { canSearch } from './search'
  import book from './art/book.webp'
  let {
    ready,
    query,
    search,
    submit,
  }: { ready: boolean; query: string; search: (value: string) => void; submit: () => void } =
    $props()
  const fr = $derived($locale === 'fr')
  let input: HTMLInputElement
  function clear() {
    search('')
    input.focus()
  }
  function keydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && event.target === input) {
      event.preventDefault()
      clear()
    }
    if (!canSearch(event)) return
    event.preventDefault()
    input.focus({ preventScroll: true })
    input.scrollIntoView({ block: 'center' })
    input.select()
  }
</script>

<svelte:window onkeydown={keydown} />
<header class="cp-cover">
  <div class="cp-horizon" aria-hidden="true"></div>
  <div class="cp-intro cp-wrap">
    <img class="cp-book" src={book} alt="" width="984" height="552" fetchpriority="high" />
    <div class="cp-shelf">
      <p class="cp-kicker">Hunter × Hunter <span>·</span> Black Whale 01</p>
      <h1>{fr ? 'Guide des chapitres' : 'Chapter guide'}</h1>
      <form
        class="cp-search"
        role="search"
        onsubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <button type="submit" disabled={!ready} aria-label={fr ? 'Rechercher' : 'Search'}
          ><Icon name="lens" /></button
        >
        <input
          bind:this={input}
          type="search"
          disabled={!ready}
          id="cp-q"
          aria-label={fr
            ? 'Rechercher un chapitre, un personnage ou une scène'
            : 'Search chapters, characters or scenes'}
          placeholder={fr ? 'Chapitre, personnage, scène…' : 'Chapter, character, scene…'}
          autocomplete="off"
          aria-controls="cp-list"
          aria-keyshortcuts="/"
          maxlength="100"
          value={query}
          oninput={(e) => search(e.currentTarget.value)}
        />
        {#if query}
          <button
            type="button"
            id="cp-empty"
            aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
            onclick={clear}><Icon name="close" /></button
          >
        {:else}
          <kbd aria-hidden="true">/</kbd>
        {/if}
      </form>
      <nav class="cp-shortcuts" aria-label={fr ? 'Explorer le Black Whale' : 'Explore Black Whale'}>
        <a href={$link('/timeline')}
          ><span class="cp-logo"><AppIcon href="/timeline" /></span><span
            >{fr ? 'Chronologie' : 'Timeline'}</span
          ></a
        >
        <a href={$link('/questions')}
          ><Icon name="help" /><span>{fr ? 'Questions par thème' : 'Questions by topic'}</span></a
        >
        <a href={$link('/black-whale')} data-sveltekit-reload
          ><span class="ico"><VoyageIcon name="globe" size={17} /></span><span
            >{fr ? '12 langues' : '12 languages'}</span
          ></a
        >
      </nav>
    </div>
  </div>
</header>
