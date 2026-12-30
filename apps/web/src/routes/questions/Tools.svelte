<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { frequent, lookup, type Row } from './model'
  import type { Notebook } from './notebook.svelte'
  import Icon from './Icon.svelte'
  import Rows from './Rows.svelte'
  import Finder from './Finder.svelte'
  import Panel from './Panel.svelte'
  let {
    rows,
    notebook,
    cap,
    inside = false,
  }: { rows: Row[]; notebook: Notebook; cap: number | null; inside?: boolean } = $props()
  const fr = $derived($locale === 'fr')
  let panel = $state<'history' | 'stars' | 'search' | null>(null)
  const titles = $derived({
    history: fr ? 'Historique' : 'History',
    stars: fr ? 'Favoris' : 'Bookmarks',
    search: fr ? 'Rechercher' : 'Search',
  })
  const saved = $derived(lookup(rows, notebook.book.stars))
  const recent = $derived(lookup(rows, notebook.book.recent))
  const close = () => (panel = null)
</script>

<nav aria-label={fr ? 'Mes questions' : 'My questions'}>
  {#if inside}
    <a href={$link('/questions')}><Icon name="back" /> Questions</a>
    <button aria-label={titles.search} onclick={() => (panel = 'search')}
      ><Icon name="search" /><span>{titles.search}</span></button
    >
  {:else}
    <a href={$link('/chapters')}><Icon name="book" />{fr ? 'Chapitres' : 'Chapters'}</a>
  {/if}
  <button aria-label={titles.history} onclick={() => (panel = 'history')}
    ><Icon name="history" /><span>{titles.history}</span></button
  >
  <button aria-label={titles.stars} onclick={() => (panel = 'stars')}
    ><Icon name="star" fill={saved.length > 0} /><span>{titles.stars}</span></button
  >
</nav>
{#if panel}
  <Panel title={titles[panel]} {close}>
    {#if panel === 'search'}
      <Finder {rows} {cap} focus onpick={close}>
        <Rows items={frequent(rows, notebook.book.counts)} onpick={close} />
      </Finder>
    {:else}
      {@const items = panel === 'history' ? recent : saved}
      <p class="aq-muted">
        {notebook.temporary
          ? fr
            ? 'Stockage indisponible. Modifications temporaires.'
            : 'Storage unavailable. Changes are temporary.'
          : fr
            ? 'Sur cet appareil, selon ta limite de lecture.'
            : 'On this device, within your reading limit.'}
      </p>
      {#if items.length}
        <Rows {items} {notebook} onpick={close} context />
      {:else if panel === 'stars'}
        <p>
          {fr
            ? 'Utilise le marque-page d’une réponse pour la retrouver ici.'
            : 'Bookmark an answer to find it here.'}
        </p>
      {:else}
        <p>
          {fr
            ? 'Les questions que tu ouvres apparaîtront ici.'
            : 'Questions you open will appear here.'}
        </p>
      {/if}
      {#if panel === 'history' && notebook.book.recent.length}
        <button class="aq-inline" onclick={() => notebook.clear()}
          >{fr ? 'Effacer tout l’historique' : 'Clear all history'}</button
        >
      {/if}
    {/if}
  </Panel>
{/if}

<style>
  nav,
  nav a,
  nav button {
    display: flex;
    align-items: center;
  }
  nav {
    height: 64px;
    gap: 26px;
    font-size: 14px;
    font-weight: 600;
    text-shadow: 0 1px 5px black;
  }
  nav a,
  nav button {
    min-height: 44px;
    gap: 8px;
    text-shadow: inherit;
  }
  nav a {
    margin-right: auto;
  }
  p {
    padding: 10px 0 16px;
  }
  @media (max-width: 640px) {
    nav {
      gap: 2px;
      height: 54px;
    }
    nav button {
      width: 44px;
      justify-content: center;
    }
    nav span {
      display: none;
    }
  }
</style>
