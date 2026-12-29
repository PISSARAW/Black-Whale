<script lang="ts">
  import { page } from '$app/stores'
  import { cinemaGuides, guidePath } from '$lib/cinema/guides'
  import { collectionSchema } from '$lib/cinema/watch'
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import { collections } from '$lib/cinema/catalog'
  import { cinemaCopy } from '$lib/cinema/copy'
  import { matches, sortEntries, forYou, type Sort, groupOf } from '$lib/cinema/browse'
  import { resumeAt } from '$lib/cinema/library'
  import { cinemaSession } from '$lib/cinema/session.svelte'
  import CinemaCard from '$lib/cinema/CinemaCard.svelte'
  import Feature from '$lib/cinema/Feature.svelte'
  import LibraryPanel from '$lib/cinema/LibraryPanel.svelte'
  import ShortRail from '$lib/cinema/ShortRail.svelte'
  import Icon from '$lib/cinema/Icon.svelte'
  import '$lib/cinema/cinema.css'
  import './catalogue.css'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const copy = $derived(cinemaCopy[$locale])
  let query = $state('')
  let sort = $state<Sort>('collections')
  let collection = $state('')
  let personal = $derived($page.url.searchParams.get('tab') === 'library')
  let customize = $state(false)
  const entries = $derived(data.entries)
  const characters = $derived(
    [
      ...new Map(
        entries
          .filter((e) => e.seconds)
          .flatMap((e) => e.film.cast)
          .map((p) => [p.id, p]),
      ).values(),
    ].sort((a, b) => a.name.localeCompare(b.name)),
  )
  const resume = $derived(
    entries
      .filter((e) => resumeAt(library.data.progress[e.key], e.source, e.seconds))
      .sort((a, b) => library.data.progress[b.key].updated - library.data.progress[a.key].updated),
  )
  const picks = $derived(forYou(entries, library.data))
  const grouped = $derived(!query.trim() && sort === 'collections' && !collection)
  const groups = $derived(
    [
      ...Object.entries(collections).map(([id, label]) => ({
        id,
        label: label[$locale],
        items: entries.filter((e) => groupOf(e) === id),
      })),
      {
        id: 'trailers',
        label: fr ? 'Bandes-annonces' : 'Trailers',
        items: entries.filter((e) => e.status === 'trailer'),
      },
      {
        id: 'projects',
        label: copy.project,
        items: entries.filter((e) => e.status === 'project'),
      },
    ].filter((g) => g.items.length),
  )
  const filtered = $derived(
    sortEntries(
      entries.filter((entry) => {
        if (entry.status === 'project' && !collection && sort !== 'collections') return false
        if (collection && groupOf(entry) !== collection) return false
        return !query.trim() || matches(entry, query)
      }),
      sort,
    ),
  )
  const shorts = $derived(
    data.shorts.filter(
      (item) =>
        !query.trim() ||
        [item.fr, item.en].some((t) => t.toLowerCase().includes(query.toLowerCase().trim())),
    ),
  )
  function clear() {
    query = ''
    sort = 'collections'
    collection = ''
  }
</script>

<Seo
  jsonLd={data.films.length ? collectionSchema(data.films, data.trailers, $locale) : null}
  translateJsonLd={false}
  title={fr
    ? 'Cinéma Hunter × Hunter · Films de fans et bandes-annonces'
    : 'Hunter × Hunter cinema · Fan films, animation and trailers'}
  description={copy.intro}
  card={{
    app: 'cinema',
    result: entries.find((e) => e.key === 'lukso')?.key ?? data.films[0]?.slug,
  }}
/>
<svelte:head>
  <link
    rel="alternate"
    type="application/rss+xml"
    title={copy.heading}
    href={$localizedLink('/cinema.rss')}
  />
</svelte:head>

<div class="cinema-index">
  {#if entries.length && !personal}
    <Feature {entries} limited={data.spoilerFilter.limit != null} />
  {:else}
    <div class="cinema-container library-heading">
      <h1 class="cinema-kicker">{copy.heading}</h1>
      {#if !entries.length}<p>{copy.empty}</p>{/if}
    </div>
  {/if}
  <section class="cinema-container" id="catalogue" aria-label={copy.collection}>
    <div class="movie-tools">
      <nav class="tabs" aria-label={copy.heading}>
        <a
          aria-current={!personal ? 'page' : undefined}
          href={$localizedLink('/cinema#catalogue')}
          onclick={clear}><Icon name="reel" size={20} />{fr ? 'Programme' : 'Browse'}</a
        >
        <a
          aria-current={personal ? 'page' : undefined}
          href={$localizedLink('/cinema?tab=library#catalogue')}
          ><Icon name="library" />{fr ? 'Ma bibliothèque' : 'My library'}</a
        >
      </nav>
      {#if !personal}
        <label class="search-movies">
          <Icon name="search" size={19} />
          <input
            type="search"
            bind:value={query}
            aria-label={fr ? 'Rechercher une vidéo' : 'Search videos'}
            placeholder={fr ? 'Rechercher' : 'Search'}
          />
        </label>
        <label class="categories">
          <span
            >{groups.find((group) => group.id === collection)?.label ??
              (fr ? 'Catégories' : 'Categories')}</span
          >
          <Icon name="down" size={15} />
          <select bind:value={collection} aria-label={fr ? 'Catégories' : 'Categories'}>
            <option value="">{fr ? 'Toutes les catégories' : 'All categories'}</option>
            {#each groups as group (group.id)}
              <option value={group.id}>{group.label}</option>
            {/each}
          </select>
        </label>
        <label class="sort-movies">
          <Icon name="sort" size={18} />
          <span
            >{sort === 'collections'
              ? fr
                ? 'Trier'
                : 'Sort'
              : sort === 'recent'
                ? fr
                  ? 'Récentes'
                  : 'Newest'
                : sort === 'popular'
                  ? fr
                    ? 'Populaires'
                    : 'Popular'
                  : fr
                    ? 'Anciennes'
                    : 'Oldest'}</span
          >
          <select bind:value={sort} aria-label={fr ? 'Trier les vidéos' : 'Sort videos'}>
            <option value="collections">{fr ? 'Par catégorie' : 'By category'}</option>
            <option value="recent">{fr ? 'Récentes' : 'Newest'}</option>
            <option value="popular">{fr ? 'Populaires' : 'Popular'}</option>
            <option value="oldest">{fr ? 'Anciennes' : 'Oldest'}</option>
          </select>
        </label>
        <button
          class="tune"
          aria-pressed={customize}
          onclick={() => (customize = !customize)}
          title={fr ? 'Mes personnages préférés' : 'My favorite characters'}
          aria-label={fr ? 'Personnaliser les recommandations' : 'Personalize recommendations'}
          ><Icon name="tune" size={19} /></button
        >
      {/if}
    </div>
    {#if data.spoilerFilter.limit != null}<p class="limit">
        {copy.readerLimit(data.spoilerFilter.limit)}
      </p>{/if}
    {#if personal}
      <LibraryPanel {entries} {characters} />
    {:else}
      {#if customize}<LibraryPanel {entries} {characters} showCharacters />{/if}
    {/if}

    {#if (grouped || personal) && resume.length}
      <section class="screening">
        <h2>{fr ? 'Continuer à regarder' : 'Continue watching'}</h2>
        <div class="movies">
          {#each resume as entry (entry.key)}<CinemaCard {entry} continuing />{/each}
        </div>
      </section>
    {/if}
    {#if (grouped || personal) && picks.length}
      <section class="screening">
        <h2>{fr ? 'Pour vous' : 'For you'}</h2>
        <div class="movies">
          {#each picks.slice(0, personal ? picks.length : 4) as entry (entry.key)}<CinemaCard
              {entry}
            />{/each}
        </div>
      </section>
    {/if}
    {#if !personal}
      {#if grouped}
        {#each groups as group, i (group.id)}
          <section class="screening" id={'collection-' + group.id}>
            <h2>{group.label}</h2>
            <div class="movies">
              {#each group.items as entry (entry.key)}<CinemaCard {entry} />{/each}
            </div>
          </section>
          {#if !i && shorts.length}<ShortRail {shorts} />{/if}
        {/each}
      {:else}
        <section class="screening">
          <h2 aria-live="polite">
            {filtered.length}
            {fr ? 'vidéo' : 'video'}{filtered.length !== 1 ? 's' : ''}
          </h2>
          {#if sort === 'popular'}<p class="limit">
              {fr ? 'Par nombre de vues sur YouTube' : 'By YouTube view count'}
            </p>{/if}
          <div class="movies">
            {#each filtered as entry (entry.key)}<CinemaCard
                {entry}
                popular={sort === 'popular'}
              />{/each}
          </div>
          {#if !filtered.length}
            <button class="cinema-text-link" onclick={clear}
              >{fr
                ? 'Réinitialiser la recherche et les filtres'
                : 'Reset search and filters'}</button
            >
          {/if}
        </section>
        {#if !collection && query.trim() && shorts.length}<ShortRail {shorts} />{/if}
      {/if}
    {/if}
    <nav class="resources" aria-label={fr ? 'Guides et flux' : 'Guides and feeds'}>
      {#each cinemaGuides as item (item.slug)}<a
          class="cinema-text-link"
          href={$localizedLink(guidePath(item.slug))}>{item[$locale].label} →</a
        >{/each}
      <a class="cinema-text-link" href={$localizedLink('/cinema.rss')}>{copy.rss} ↗</a>
    </nav>
    <p class="cinema-notice">{copy.notice}</p>
  </section>
</div>
