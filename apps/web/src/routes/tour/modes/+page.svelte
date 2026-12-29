<script lang="ts">
  import { controller, controls } from '$lib/games/gamepad'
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
  import Icon from './Icon.svelte'
  import Multiplayer from './Multiplayer.svelte'
  import PlayerProgress from './PlayerProgress.svelte'
  import { createClub } from '$lib/games/client.svelte'
  import { suggestions } from '$lib/games/platform'
  import Club from './community/Club.svelte'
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
  let hub: HTMLElement
  let pad = $state(false)
  onMount(() =>
    controller((key) => {
      if (document.querySelector('dialog[open]')) return
      pad = true
      controls(hub, key)
    }),
  )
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

<div class="games-hub showcase" bind:this={hub} class:pad>
  <header class="hub-menu">
    <h1 class="sr-only-focusable">{fr ? 'Jeux Black Whale' : 'Black Whale games'}</h1>
    <nav aria-label={$t.nav.tourModes}>
      {#each tabs as tab (tab)}
        <a
          href={$link(tab === 'discover' ? '/tour/modes' : '/tour/modes?view=' + tab)}
          aria-current={tab === view ? 'page' : undefined}
          >{#if tab === 'discover'}<Icon name="gamepad" size={21} />{/if}{tab === 'discover'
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
  {#if pad}
    <p class="controls-hint">
      {fr
        ? 'LB / RB · Onglets    A · Choisir    B · Jeux    ← → · Options'
        : 'LB / RB · Tabs    A · Choose    B · Games    ← → · Options'}
    </p>
  {/if}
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
        <Multiplayer {games} />
      {:else}
        <PlayerProgress
          {view}
          {games}
          {limit}
          {toggle}
          {recent}
          {picks}
          {favorites}
          clear={() => update({ ...readLibrary(), recent: [] })}
        />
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
