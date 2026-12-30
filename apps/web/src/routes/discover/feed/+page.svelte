<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import { favorites, temporary } from '../../theories/favorites'
  import { kinds } from './feed'
  import { labels } from './labels'
  import { Desk, batch } from './desk.svelte'
  import type { PageData } from './$types'
  import Masthead from './Masthead.svelte'
  import Feature from './Feature.svelte'
  import Story from './Story.svelte'
  import Options from './Options.svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import '$lib/components/editorial/feed.css'
  import './stories.css'
  import '$lib/components/editorial/mobile.css'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const desk = new Desk(() => ({ stories: data.rows, fr, favorites: $favorites }))
  onMount(() => desk.connect())
  const copy = $derived(labels[$locale])
  const filters = ['all', ...kinds] as const
  const views = ['grid', 'list'] as const
  const collection = $derived(desk.mode === 'saved' || desk.mode === 'bookmarks')
  const title = $derived(
    desk.mode === 'personal' ? (fr ? 'Ton fil' : 'Your feed') : copy[desk.mode],
  )
  const heading = $derived(desk.query ? (fr ? 'Résultats' : 'Results') : title)
  const total = $derived(desk.rows.length)
  const limited = $derived(desk.view.filter !== 'all' || !!desk.query)
  const message = $derived(fr ? 'Réafficher les contenus masqués' : 'Restore hidden items')
  export const snapshot = {
    capture: () => $state.snapshot(desk.view),
    restore: (state: typeof desk.view) => {
      desk.view = state
    },
  }
</script>

<svelte:head>
  <title>{fr ? 'Découvrir' : 'Discover'} · Black Whale</title>
  <meta name="robots" content="noindex,follow" />
</svelte:head>

<div class="bw-feed" data-hatsu-pass>
  <div class="df-wrap">
    <Masthead {desk} chapter={data.chapter} />
    {#if desk.temporary || $temporary}
      <p class="df-message" role="status">
        {fr
          ? 'Stockage local indisponible. Les changements sont temporaires.'
          : 'Local storage unavailable. Changes are temporary.'}
      </p>
    {/if}
    {#if data.offline}<p class="df-message" role="status">
        {fr ? 'Certaines sources sont indisponibles.' : 'Some sources are unavailable.'}
      </p>{/if}
    {#if desk.featured}<Feature {desk} />{/if}

    <section class="df-feed" aria-labelledby="df-feed-title">
      <div class="df-filters">
        <h2 id="df-feed-title">
          {heading}{#if desk.query || collection}<small> {total}</small>{/if}
        </h2>
        <div class="df-chips" role="group" aria-label={fr ? 'Rubriques' : 'Sections'}>
          {#each filters as kind (kind)}
            <button
              disabled={!desk.ready}
              aria-pressed={desk.view.filter === kind}
              onclick={() => {
                desk.filter(kind)
                window.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              {#if kind !== 'all'}<Icon name={kind} size={16} />{/if}{copy[kind]}
            </button>
          {/each}
        </div>
        <div class="df-layout" role="group" aria-label={fr ? 'Affichage' : 'Layout'}>
          {#each views as view (view)}
            {@const label = view === 'grid' ? (fr ? 'Grille' : 'Grid') : fr ? 'Liste' : 'List'}
            <button
              class="df-icon"
              disabled={!desk.ready}
              title={label}
              aria-label={label}
              aria-pressed={desk.books.layout === view}
              onclick={() => desk.layout(view)}><Icon name={view} size={19} /></button
            >
          {/each}
        </div>
      </div>
      {#if desk.topic && (total || desk.following)}
        <button
          class="df-text-link df-topic"
          aria-pressed={desk.following}
          onclick={() => desk.follow(desk.query)}
        >
          <Icon name={desk.following ? 'check' : 'plus'} size={18} />{desk.following
            ? fr
              ? 'Ne plus suivre'
              : 'Unfollow'
            : fr
              ? 'Suivre'
              : 'Follow'} « {desk.query} »
        </button>
      {/if}
      {#if desk.mode === 'latest'}
        <p class="df-note">
          {fr
            ? 'Par date de publication de la source, du plus récent au plus ancien.'
            : 'By source publication date, newest first.'}
        </p>
      {:else if desk.mode === 'saved'}
        <a class="df-text-link" href={$link('/theories/community')}
          >{fr ? 'Gérer mes abonnements' : 'Manage subscriptions'}<Icon name="right" size={15} /></a
        >
      {/if}
      {#if desk.hidden.length}
        <button class="df-text-link" onclick={() => desk.restore()}
          ><Icon name="hide" size={17} /><span>{message}</span> · {desk.hidden.length}</button
        >
      {/if}
      <span class="sr-only" role="status">{total} {fr ? 'résultats' : 'results'}</span>
      <div class="df-stream" class:compact={desk.books.layout === 'list'}>
        {#each desk.stream as item (item.path)}
          <Story {desk} {item} />
        {/each}
      </div>
      {#if !total}
        <div class="df-empty">
          <Icon name={limited ? 'search' : collection ? 'bookmark' : 'chapter'} size={34} />
          {#if limited}
            <h3>{fr ? 'Aucun résultat dans cette sélection' : 'No results in this selection'}</h3>
            <button class="df-text-link" onclick={() => desk.switchTo(desk.mode)}
              >{fr ? 'Effacer les filtres' : 'Clear filters'}</button
            >
          {:else if collection}
            <h3>{fr ? 'Aucun favori visible' : 'No visible favorites'}</h3>
            <p>
              {fr
                ? 'Enregistre un chapitre, un film ou une théorie avec le marque-page pour le retrouver ici.'
                : 'Bookmark a chapter, film or theory to find it here.'}
            </p>
            <button class="df-text-link" onclick={() => desk.switchTo('personal')}
              >{fr ? 'Explorer le fil' : 'Explore the feed'}<Icon name="arrow" /></button
            >
          {:else}
            <h3>
              {fr
                ? 'Aucun contenu visible pour cette sélection et ce chapitre.'
                : 'No visible items for this selection and chapter.'}
            </h3>
            <p>
              {fr
                ? 'Ta limite de lecture est fixée au chapitre '
                : 'Your reading limit is chapter '}{data.chapter}.
            </p>
          {/if}
        </div>
      {/if}
      {#if total > desk.view.count}
        <button class="df-more" disabled={!desk.ready} onclick={() => (desk.view.count += batch)}>
          {fr ? 'Voir la suite' : 'Show more'}<Icon name="plus" size={17} />
        </button>
      {/if}
    </section>
  </div>

  {#if desk.selected}<Options {desk} item={desk.selected} />{/if}
  {#if desk.notice}
    <div class="df-toast" role="status">
      <span>{desk.notice}</span>
      {#if desk.undo}<button onclick={() => desk.restore(desk.undo)}
          >{fr ? 'Annuler' : 'Undo'}</button
        >{/if}
      <button class="df-icon" aria-label={fr ? 'Fermer' : 'Dismiss'} onclick={() => desk.dismiss()}
        ><Icon name="close" size={18} /></button
      >
    </div>
  {/if}
</div>
