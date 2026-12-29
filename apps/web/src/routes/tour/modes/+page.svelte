<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import { link, locale, t } from '$lib/i18n'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { absoluteUrl } from '$lib/seo/config'
  import { GUIDE_PATH, guideLabel } from '$lib/seo/discovery'
  import {
    emptyLibrary,
    libraryKey,
    readLibrary,
    saveLibrary,
    type GameId,
    type Library,
  } from '$lib/games/library'
  import { catalogue, collection, sections, sectionOf, type Section } from '$lib/games/catalog'
  import Launcher from './Launcher.svelte'
  import GameList from './GameList.svelte'
  import Icon from './Icon.svelte'
  import Multiplayer from './Multiplayer.svelte'
  import PlayerProgress from './PlayerProgress.svelte'
  import { createClub } from '$lib/games/client.svelte'
  import { suggestions } from '$lib/games/platform'
  import Club from './community/Club.svelte'
  import Cloud from './community/Cloud.svelte'
  import Alerts from './community/Alerts.svelte'
  import './games.css'
  import './community/club.css'

  const fr = $derived($locale === 'fr')
  const limit = $derived($page.data.spoilerFilter?.limit ?? null)
  const games = $derived(catalogue($t.tour.modes, $locale, limit))
  const view = $derived(sectionOf($page.url.searchParams.get('view')))
  const tabs = Object.keys(sections) as Section[]
  let library = $state<Library>(emptyLibrary())
  let saved = $state(true)
  const model = createClub()
  const alias = $derived(model.user?.alias)
  const picks = $derived(suggestions(games, library, model.boards?.ratings ?? {}))
  const favorites = $derived(collection(games, library.favorites))
  const recent = $derived(collection(games, library.recent))
  const grid = $derived({ favorites: library.favorites, toggle })

  function update(next: Library) {
    saved = saveLibrary(next)
    library = next
    if (saved) model.changed()
  }
  function toggle(id: GameId) {
    const current = readLibrary()
    const ids = current.favorites
    update({
      ...current,
      favorites: ids.includes(id) ? ids.filter((key) => key !== id) : [id, ...ids],
    })
  }
  function refresh(event?: StorageEvent) {
    if (!event?.key || event.key === libraryKey) library = readLibrary()
  }
  onMount(() => {
    refresh()
    return model.start()
  })
</script>

<svelte:window onstorage={refresh} />

<Seo
  title={$t.tour.modes.seoTitle}
  description={$t.tour.modes.seoDescription}
  image={absoluteUrl('/voyage/la-traversee-affiche.webp')}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
    { name: $t.nav.tourModes, path: $link('/tour/modes') },
  ])}
/>

<div class="games-hub">
  <header class="hub-menu">
    <h1 class="sr-only-focusable">{fr ? 'Jeux Black Whale' : 'Black Whale games'}</h1>
    <nav aria-label={$t.nav.tourModes}>
      {#each tabs as tab (tab)}
        <a
          href={$link(tab === 'discover' ? '/tour/modes' : '/tour/modes?view=' + tab)}
          aria-current={tab === view ? 'page' : undefined}
          >{tab === 'discover'
            ? fr
              ? 'Jeux'
              : 'Games'
            : sections[tab][$locale]}{#if tab === 'community' && model.unread}<b>{model.unread}</b
            >{/if}</a
        >
      {/each}
    </nav>
    <a
      class="player"
      href={$link('/hunter')}
      aria-label={alias ? 'Hunter ID · ' + alias : 'Hunter ID'}
    >
      <Icon name="user" size={17} /><span>{alias || 'Hunter ID'}</span>
    </a>
  </header>
  <Alerts />
  {#if model.cloud === 'conflict' && view !== 'community' && view !== 'library'}
    <a class="club-ui notification" href={$link('/tour/modes?view=library')}
      >{fr
        ? 'Deux sauvegardes différentes. Choisir la version à conserver →'
        : 'Save conflict. Choose which version to keep →'}</a
    >
  {/if}

  {#if !saved}
    <p role="status">
      {fr
        ? 'Stockage indisponible. Tes favoris restent dans cet onglet.'
        : 'Storage unavailable. Favorites are kept in this tab.'}
    </p>
  {/if}

  {#if view === 'discover'}
    <Launcher {games} {recent} {limit} {...grid} />
  {:else}
    <div class="personal">
      {#if view === 'community'}
        <Club {games} />
      {:else if view === 'online'}
        <Multiplayer />
      {:else}
        <PlayerProgress {view} {games} {limit} {...grid} />
        {#if view === 'library'}
          <Cloud />
          <section>
            <div class="section-head">
              <h2>
                {fr ? 'Mes favoris' : 'Favorites'} <span class="count">{favorites.length}</span>
              </h2>
            </div>
            {#if favorites.length}
              <GameList games={favorites} {...grid} />
            {:else}
              <div class="empty">
                <p>
                  {fr
                    ? 'Sélectionne le cœur sur un jeu pour le retrouver ici.'
                    : 'Tap the heart on a game to save it here.'}
                </p>
                <a class="action primary" href={$link('/tour/modes')}
                  >{fr ? 'Découvrir les jeux' : 'Browse games'}</a
                >
              </div>
            {/if}
          </section>
          <section>
            <div class="section-head">
              <h2>{fr ? 'Jeux récents' : 'Recently opened'}</h2>
              {#if recent.length}
                <button
                  class="text-action"
                  type="button"
                  onclick={() => update({ ...readLibrary(), recent: [] })}
                  >{fr ? 'Effacer l’historique' : 'Clear history'}</button
                >
              {/if}
            </div>
            {#if recent.length}
              <GameList games={recent} {...grid} />
            {:else}
              <p class="note">
                {fr
                  ? 'Les derniers jeux ouverts sur cet appareil apparaîtront ici.'
                  : 'Games opened on this device will appear here.'}
              </p>
            {/if}
          </section>
          {#if picks.length}
            <section>
              <div class="section-head">
                <h2>{fr ? 'Selon tes jeux préférés' : 'Based on your games'}</h2>
              </div>
              <GameList games={picks} {...grid} />
            </section>
          {/if}
        {/if}
      {/if}
    </div>
  {/if}

  <footer class="resources">
    <div>
      <a href={$link(GUIDE_PATH + '#tour-modes')}>{guideLabel[$locale]}</a>
      <a href={$link('/clash')}
        >{fr ? 'Clash · Combattants et techniques' : 'Clash · Fighters and moves'}</a
      >
      <a href={$link('/tour')}>{$t.nav.virtualTour}</a>
      <a href="/pt-br/black-whale/tour" hreflang="pt-BR" lang="pt-BR" data-sveltekit-reload
        >Visita em português</a
      >
      <a href="/es/black-whale/tour" hreflang="es" lang="es" data-sveltekit-reload
        >Visita en español</a
      >
      <a href="/ar/black-whale/tour" hreflang="ar" lang="ar" dir="rtl" data-sveltekit-reload
        >دليل الجولة ثلاثية الأبعاد بالعربية</a
      >
    </div>
    {#if view === 'discover'}<Recommendations target="/fighting" />{/if}
  </footer>
</div>
