<script lang="ts">
  import CreatorLinks from '$lib/components/CreatorLinks.svelte'
  import { theoryLabel } from './labels'
  import { link, locale, theoryEdition } from '$lib/i18n'
  import type { PageData } from '../$types'
  import Workspace from './Workspace.svelte'
  import type { Panel } from './panels'
  import { page } from '$app/state'
  import Cover from './Cover.svelte'
  import Icon from './Icon.svelte'
  import Portrait from './Portrait.svelte'
  import { settings, bookmark, update } from './preferences'
  import {
    selectDossiers,
    actorName,
    preferredPair,
    duelPath,
    design,
    themes,
    type Sort,
    type Shelf,
    type Theme,
  } from './library'
  import './library.css'
  let { data, panel }: { data: PageData; panel: Panel } = $props()
  const filtered = $derived(
    !!data.query ||
      !!Object.keys(data.filters).length ||
      data.page > 1 ||
      data.sort !== 'recent' ||
      page.url.searchParams.has('view'),
  )
  const fr = $derived($locale === 'fr')
  let shelf = $state<Shelf>('all')
  let sort = $state<Sort>('default')
  let index = $state(0)
  const options = $derived(
    (Object.keys(themes) as Theme[]).filter((key) =>
      data.mysteries.some((m) => design(m.slug).theme === key),
    ),
  )
  const groups = $derived(
    selectDossiers(data.mysteries, {
      shelf,
      sort,
      locale: $locale,
      language: $theoryEdition,
      favorites: $settings.favorites,
      recent: $settings.recent,
    }),
  )
  const available = $derived(
    data.mysteries.filter((m) => $settings.favorites.includes(m.slug)).length,
  )
  const count = $derived(Math.max(1, Math.ceil(groups.length / 6)))
  const current = $derived(Math.min(index, count - 1))
  const visible = $derived(groups.slice(current * 6, current * 6 + 6))
  const pair = $derived(
    preferredPair(
      data.tracks.map((t) => t.id),
      $settings.pair,
    ),
  )
  const tracks = $derived(pair.flatMap((id) => data.tracks.find((t) => t.id === id) ?? []))
  const arenaPath = $derived(pair.length ? duelPath(pair, data.chapter) : undefined)
  const menu = [
    { id: 'all', fr: 'Toutes', en: 'All', icon: 'folder' },
    { id: 'favorites', fr: 'Favoris', en: 'Favorites', icon: 'bookmark' },
    { id: 'recent', fr: 'Récents', en: 'Recent', icon: 'history' },
  ] as const
  const title = $derived(
    shelf === 'all'
      ? fr
        ? 'Théories'
        : 'Theories'
      : (menu.find((m) => m.id === shelf)?.[$locale] ?? themes[shelf as Theme][$locale]),
  )
  function filter(key: Shelf) {
    shelf = key
    index = 0
  }
</script>

<Workspace
  chapter={data.chapter}
  {arenaPath}
  query={data.query}
  tracks={data.tracks}
  {panel}
  {filtered}
  searchParams={{ ...data.params, view: data.view }}
  reference="register"
>
  <div class="bw-library">
    <nav class="bw-panel shelves" aria-label={fr ? 'Bibliothèque' : $theoryLabel('Library')}>
      <h2>{fr ? 'Bibliothèque' : 'Library'}</h2>
      {#each menu as item (item.id)}
        <button aria-pressed={shelf === item.id} onclick={() => filter(item.id)}>
          <Icon name={item.icon} />{item[$locale]}
          {#if item.id !== 'recent'}<small
              >{item.id === 'favorites' ? available : data.mysteries.length}</small
            >{/if}
        </button>
      {/each}
      {#if options.length}
        <h3>{fr ? 'Thèmes' : 'Topics'}</h3>
        {#each options as key (key)}
          <button class="category" aria-pressed={shelf === key} onclick={() => filter(key)}
            ><Icon name={themes[key].icon} />{themes[key][$locale]}</button
          >
        {/each}
        <label class="theme-select">
          <Icon name="sort" /><select
            aria-label={fr ? 'Thèmes' : $theoryLabel('Topics')}
            value={options.find((k) => k === shelf) ?? 'all'}
            onchange={(e) => filter(e.currentTarget.value as Shelf)}
          >
            <option value="all">{fr ? 'Thèmes' : 'Topics'}</option>
            {#each options as key (key)}<option value={key}>{themes[key][$locale]}</option>{/each}
          </select>
        </label>
      {/if}
      {#if arenaPath}
        <a class="last" href={$link(arenaPath)}>
          <span class="faces"
            >{#each tracks as t (t.id)}<Portrait actor={t.actor} size={31} />{/each}</span
          >
          <span
            ><b
              >{#if $settings.pair[0] === pair[0] && $settings.pair[1] === pair[1]}{fr
                  ? 'Dernier duel'
                  : 'Last duel'}{:else}{fr ? 'Duel proposé' : 'Featured duel'}{/if}</b
            >
            <small
              >{tracks
                .map((t) => (t.actor ? actorName(t.actor) : t.id.toUpperCase()))
                .join(' · ')}</small
            ></span
          ><Icon name="right" size={15} />
        </a>
      {/if}
    </nav>
    <section class="bw-panel gallery" aria-label={fr ? 'Dossiers' : $theoryLabel('Topics')}>
      <header>
        <h1>{title}</h1>
        {#if count > 1}
          <nav class="pages" aria-label={fr ? 'Pages de dossiers' : $theoryLabel('Topic pages')}>
            {#each Array(count) as _, n (n)}
              <button aria-current={current === n ? 'page' : undefined} onclick={() => (index = n)}
                >{n + 1}</button
              >
            {/each}
          </nav>
        {/if}
        <label class="order"
          ><Icon name="sort" size={16} /><span>{fr ? 'Trier' : 'Sort'}</span><Icon
            name="down"
            size={14}
          />
          <select
            aria-label={fr ? 'Trier les théories' : $theoryLabel('Sort theories')}
            bind:value={sort}
            onchange={() => (index = 0)}
          >
            <option value="default">{fr ? 'Ordre proposé' : 'Default order'}</option>
            <option value="count">{fr ? 'Nombre de pistes' : 'Theory count'}</option>
            <option value="title">{fr ? 'Titre de A à Z' : 'Title A to Z'}</option>
          </select>
        </label>
        <div class="view">
          {#each [false, true] as list (list)}
            <button
              aria-label={list
                ? fr
                  ? 'Liste'
                  : $theoryLabel('List')
                : fr
                  ? 'Grille'
                  : $theoryLabel('Grid')}
              aria-pressed={$settings.list === list}
              onclick={() => update(() => ({ list }))}
              ><Icon name={list ? 'list' : 'grid'} size={16} /></button
            >
          {/each}
        </div>
      </header>
      {#if visible.length}
        <div class="foldergrid" class:rows={$settings.list}>
          {#each visible as item (item.slug)}
            {@const saved = $settings.favorites.includes(item.slug)}
            <article class="folder">
              <a href={$link(item.path + '?chapter=' + data.chapter)}>
                <span class="picture"><Cover slug={item.slug} /></span>
                <span class="copy">
                  <strong>{item.question[$locale]}</strong>
                  <span class="meta"
                    >{item.count}
                    {fr
                      ? item.count === 1
                        ? 'piste'
                        : 'pistes'
                      : item.count === 1
                        ? 'theory'
                        : 'theories'}<span>
                      · {themes[design(item.slug).theme][$locale]}</span
                    ></span
                  >
                </span>
              </a>
              <button
                class="save"
                aria-pressed={saved}
                aria-label={(fr ? 'Favori' : $theoryLabel('Favorite topic')) +
                  ' · ' +
                  item.question[$locale]}
                onclick={() => bookmark(item.slug)}
                ><Icon name="bookmark" filled={saved} size={16} /></button
              >
            </article>
          {/each}
        </div>
      {:else}
        <div class="bw-blank" role="status">
          <Icon name={shelf === 'favorites' ? 'bookmark' : 'book'} size={30} />
          {#if !data.mysteries.length}<h2>
              {fr ? 'Aucun dossier visible à ce chapitre' : 'No topics available at this chapter'}
            </h2>
          {:else if shelf === 'favorites'}<h2>{fr ? 'Aucun favori' : 'No favorites yet'}</h2>
            <p>
              {fr
                ? 'Utilisez le marque-page sur un dossier pour le retrouver ici.'
                : 'Bookmark a topic to find it here.'}
            </p>
          {:else}<h2>{fr ? 'Aucun dossier ouvert récemment' : 'No recently opened topics'}</h2>{/if}
          {#if data.mysteries.length}<button class="bw-soft" onclick={() => filter('all')}
              >{fr ? 'Voir tous les dossiers' : 'Browse all topics'}</button
            >{/if}
        </div>
      {/if}
      <CreatorLinks
        items={data.creators}
        suffix={data.historical ? '?chapter=' + data.chapter : ''}
        expandable
      />
    </section>
  </div>
</Workspace>
