<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import { favorites, toggleFavorite, temporary } from '../../theories/favorites'
  import {
    kinds,
    rank,
    preferences,
    storageKey,
    type Kind,
    type Mode,
    type Preferences,
  } from './feed'
  import type { PageData } from './$types'
  import './feed.css'
  export let data: PageData
  let prefs = preferences(null)
  let mode: Mode = 'personal'
  let filter: Kind | 'all' = 'all'
  let count = 12
  let transient = false
  let ready = false
  const modes = ['personal', 'latest', 'saved'] as const
  const filters = ['all', ...kinds] as const
  $: fr = $locale === 'fr'
  $: labels = fr
    ? {
        personal: 'Pour toi',
        latest: 'Actualités',
        saved: 'Abonnements et favoris',
        all: 'Tout',
        chapter: 'Chapitres',
        film: 'Cinéma',
        theory: 'Théories',
        news: 'Hunter News',
      }
    : {
        personal: 'For you',
        latest: 'Latest',
        saved: 'Following and favorites',
        all: 'All',
        chapter: 'Chapters',
        film: 'Cinema',
        theory: 'Theories',
        news: 'Hunter News',
      }
  $: rows = rank(data.rows, { ...prefs, mode, filter, favorites: $favorites })
  onMount(() => {
    ready = true
    try {
      prefs = preferences(localStorage.getItem(storageKey))
    } catch {
      transient = true
    }
  })
  function save(next: Preferences) {
    prefs = next
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      transient = true
    }
  }
  function prefer(kind: Kind) {
    const active = prefs.interests
    save({
      ...prefs,
      interests: active.includes(kind) ? active.filter((k) => k !== kind) : [...active, kind],
    })
  }
  function switchMode(next: Mode) {
    mode = next
    filter = 'all'
    count = 12
  }
  function formatDate(date: string) {
    if (!Number.isFinite(Date.parse(date))) return ''
    return new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }).format(new Date(date))
  }
</script>

<svelte:head
  ><title>Black Whale Discover</title><meta name="robots" content="noindex,follow" /></svelte:head
>
<main class="bw-feed">
  <header>
    <div>
      <small>BLACK WHALE / CH. {data.chapter}</small>
      <h1>Discover</h1>
    </div>
    <a href={$link('/alerts')}>Hunter Alerts ↗</a>
    <a href={$link('/theories/community')}
      >{fr ? 'Gérer mes abonnements' : 'Manage subscriptions'} ↗</a
    >
  </header>
  <nav aria-label={fr ? 'Choix du fil' : 'Feed selection'}>
    {#each modes as tab (tab)}
      <button disabled={!ready} aria-pressed={mode === tab} on:click={() => switchMode(tab)}
        >{labels[tab]}</button
      >
    {/each}
  </nav>
  {#if mode === 'personal'}
    <details>
      <summary
        >{fr ? 'Personnaliser mon fil' : 'Customize my feed'} · {prefs.interests.length}</summary
      >
      <p>
        {fr
          ? 'Choisis les rubriques à voir en priorité. Tes favoris et les créateurs que tu suis comptent aussi. Les préférences restent dans ce navigateur.'
          : 'Choose sections to prioritize. Favorites and followed creators also shape your feed. Preferences stay in this browser.'}
      </p>
      {#each kinds as k (k)}
        <button
          disabled={!ready}
          aria-pressed={prefs.interests.includes(k)}
          on:click={() => prefer(k)}>{prefs.interests.includes(k) ? '✓' : '+'} {labels[k]}</button
        >
      {/each}
    </details>
  {:else if mode === 'latest'}
    <p>
      {fr
        ? 'Chapitres, vidéos et théories du catalogue, par date de publication de la source.'
        : 'Chapters, videos and theories in the catalogue, ordered by source publication date.'}
    </p>
  {/if}
  <div class="filters">
    {#if mode !== 'saved'}
      {#each filters as k (k)}
        <button
          disabled={!ready}
          aria-pressed={filter === k}
          on:click={() => {
            filter = k
            count = 12
          }}>{labels[k]}</button
        >
      {/each}
    {/if}
    {#if prefs.hidden.length}
      <button disabled={!ready} on:click={() => save({ ...prefs, hidden: [] })}
        >{fr ? 'Réafficher les contenus masqués' : 'Restore hidden items'}</button
      >
    {/if}
  </div>
  {#if transient || $temporary}<p role="status">
      {fr
        ? 'Stockage local indisponible. Les changements sont temporaires.'
        : 'Local storage unavailable. Changes are temporary.'}
    </p>{/if}
  {#if data.offline}<p role="status">
      {fr ? 'Certaines sources sont indisponibles.' : 'Some sources are unavailable.'}
    </p>{/if}
  <div class="stories">
    {#each rows.slice(0, count) as item (item.path)}
      <article class={item.kind}>
        {#if item.image}<img src={item.image} alt="" loading="lazy" />{/if}
        <div class="story">
          <small
            >{labels[item.kind]}
            {#if item.chapter !== null}
              · Ch. {item.chapter}{/if}</small
          >
          <h2><a href={$link(item.path)}>{item.title}</a></h2>
          <div class="byline">{item.author ?? ''} {item.date ? formatDate(item.date) : ''}</div>
          <p>{item.text}</p>
          {#if mode === 'personal'}
            {#if item.followed}<em>{fr ? 'Abonnement' : 'Following'}</em>
            {:else if item.favorite}<em>{fr ? 'Dans tes favoris' : 'In your favorites'}</em>
            {:else if item.related}<em
                >{fr ? 'Même auteur qu’un favori' : 'By a creator in your favorites'}</em
              >
            {:else if item.interest}<em>{fr ? 'Rubrique préférée' : 'Preferred section'}</em>{/if}
          {/if}
          <footer>
            {#if item.kind === 'theory'}<button
                disabled={!ready}
                aria-pressed={item.favorite}
                on:click={() => toggleFavorite(item.id)}
                >{item.favorite ? '★' : '☆'} {fr ? 'Favori' : 'Favorite'}</button
              >{/if}
            <button
              disabled={!ready}
              on:click={() => save({ ...prefs, hidden: [...prefs.hidden, item.path].slice(-500) })}
              >{fr ? 'Masquer' : 'Hide'}</button
            >
          </footer>
        </div>
      </article>
    {:else}
      <p>
        {mode === 'saved'
          ? fr
            ? 'Suis un créateur ou ajoute une théorie à tes favoris pour la retrouver ici.'
            : 'Follow a creator or favorite a theory to see it here.'
          : fr
            ? 'Aucun contenu visible pour cette sélection et ce chapitre.'
            : 'No visible items for this selection and chapter.'}
      </p>
    {/each}
  </div>
  {#if rows.length > count}<button disabled={!ready} class="more" on:click={() => (count += 12)}
      >{fr ? 'Voir la suite' : 'Show more'} · {rows.length - count}</button
    >{/if}
</main>
