<script lang="ts">
  import { page } from '$app/stores'
  import { readableFighter } from '$lib/fighting/readableRoster'
  import { onMount, tick, untrack } from 'svelte'
  import Seo from '$lib/components/Seo.svelte'
  import ArenaShowcase from './ArenaShowcase.svelte'
  import './exhibition.css'
  import { DEFAULT_ARENA_FIGHTER, DEFAULT_ARENA_OPPONENT } from '$lib/arena/fighting'
  import { BANQUET_HALL_ID, type ArenaTerrainId } from '$lib/arena/terrain'
  import type { FighterId } from '@black-whale/clash/types'
  import { link, locale, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'

  import ArenaObjectives from './ArenaObjectives.svelte'
  import ArenaArcade from './ArenaArcade.svelte'
  import ArenaDuelSetup from './ArenaDuelSetup.svelte'
  import ArenaModeChoices from './ArenaModeChoices.svelte'

  type Panel = 'objectives' | 'arcade' | 'free' | 'challenges' | 'campaign'

  let panel = $state<Panel | null>(null)
  let panelHeading: HTMLHeadingElement | undefined = $state()
  let fighterId = $state<FighterId>(
    untrack(() => readableFighter($page.data.playable?.fighters, DEFAULT_ARENA_FIGHTER)),
  )
  let opponentFighterId = $state<FighterId>(
    untrack(() => readableFighter($page.data.playable?.fighters, DEFAULT_ARENA_OPPONENT)),
  )
  let terrainId = $state<ArenaTerrainId>(BANQUET_HALL_ID)
  let ready = $state(false)
  const fr = $derived($locale === 'fr')
  const headings = $derived({
    objectives: fr ? 'Objectifs alternatifs' : 'Alternative objectives',
    arcade: fr ? 'Série Arcade' : 'Arcade run',
    free: fr ? 'Prépare ton duel' : 'Set up your duel',
    challenges: fr ? 'Défis du Nen' : 'Nen challenges',
    campaign: fr ? 'Missions de campagne' : 'Campaign missions',
  })
  const modes = $derived([
    {
      id: 'free',
      label: $t.arena.ui.freeCombat,
      kind: 'Solo',
      description: fr
        ? 'Affronte l’IA en combat d’action 3D à bord du Black Whale.'
        : 'Face an AI opponent in 3D action combat aboard the Black Whale.',
      action: fr ? 'Préparer le duel' : 'Set up the duel',
    },
    {
      id: 'arcade',
      label: 'Arcade',
      kind: 'Solo',
      description: fr
        ? 'Cinq adversaires, cinq terrains et une seule vie pour décrocher le titre.'
        : 'Five opponents, five arenas and one life to claim the title.',
      action: fr ? 'Voir la série' : 'View run',
    },
    {
      id: 'challenges',
      label: headings.challenges,
      kind: fr ? 'Objectifs' : 'Objectives',
      description: fr
        ? 'Choisis un objectif de combat pour travailler ton Ryu, ta garde ou ton Gyo.'
        : 'Pick a combat objective to practice Ryu, guarding or Gyo.',
      action: fr ? 'Voir les défis' : 'View challenges',
    },
    {
      id: 'campaign',
      label: fr ? 'Campagne' : 'Campaign',
      kind: 'Progression',
      description: fr
        ? 'Réussis les missions pour débloquer les prochaines épreuves.'
        : 'Complete missions to unlock the next trials.',
      action: fr ? 'Voir les missions' : 'View missions',
    },
    {
      id: 'objectives',
      label: headings.objectives,
      kind: 'Solo',
      description: fr
        ? 'Protège une balise, fuis le casino, capture ta cible ou survis.'
        : 'Guard a beacon, escape the casino, capture your target or survive.',
      action: fr ? 'Choisir une épreuve' : 'Choose a trial',
    },
    {
      id: 'online',
      label: fr ? 'Duel privé en ligne' : 'Private online duel',
      kind: fr ? '2 joueurs' : '2 players',
      description: fr
        ? 'Crée un salon et partage le lien d’invitation avec ton adversaire.'
        : 'Create a room and send the invite link to your opponent.',
      action: fr ? 'Ouvrir le salon' : 'Open lobby',
      href: $link('/arena/pvp'),
    },
  ] as const)

  const quick = $derived(
    '/arena?play=1&difficulty=initiate&quick=1' +
      (fighterId === DEFAULT_ARENA_FIGHTER && opponentFighterId === DEFAULT_ARENA_OPPONENT
        ? ''
        : '&fighter=' + fighterId + '&enemy=' + opponentFighterId),
  )
  let showMode = $state('free')
  const description = $derived(modes.find((m) => m.id === showMode)?.description)
  onMount(() => {
    ready = true
  })

  async function togglePanel(next: Panel) {
    panel = panel === next ? null : next
    if (!panel) return
    await tick()
    panelHeading?.focus({ preventScroll: true })
    if (matchMedia('(max-width:739px)').matches)
      panelHeading?.scrollIntoView({ block: 'start', behavior: 'instant' })
    else panelHeading?.parentElement?.scrollTo(0, 0)
  }
</script>

<Seo
  title={$t.arena.title}
  description={$t.arena.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.arena.breadcrumb, path: $link('/arena') },
  ])}
/>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') panel = null
  }}
/>
<div class="arena-menu" class:expanded={!!panel}>
  <ArenaShowcase bind:fighterId bind:opponentFighterId {fr} />
  <div class="menu-shell">
    <header>
      <p class="edition"><i></i> Black Whale <i></i></p>
      <h1>Arena</h1>
    </header>
    <a class="quick-play" href={$link(quick)} aria-label={fr ? 'Jouer immédiatement' : 'Play now'}>
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"
        ><path fill="currentColor" d="M5 2L22 12 5 22Z" /></svg
      >
      {fr ? 'Jouer immédiatement' : 'Play now'}
    </a>
    <section aria-labelledby="arena-mode-heading">
      <h2 id="arena-mode-heading">{fr ? 'Choisis ton mode' : 'Choose your mode'}</h2>
      <div class="mode-grid">
        {#each modes as mode, i (mode.id)}
          {@const online = 'href' in mode}
          {#snippet content()}
            <span class="mode-index" aria-hidden="true">0{i + 1}</span>
            <strong id={'arena-mode-' + mode.id}>{mode.label}</strong>
            <span class="mode-arrow" aria-hidden="true">{online ? '↗' : '›'}</span>
          {/snippet}
          {#if 'href' in mode}
            <a
              class="mode-card"
              href={mode.href}
              aria-labelledby={'arena-mode-' + mode.id}
              onfocus={() => (showMode = mode.id)}
              onpointerenter={() => (showMode = mode.id)}>{@render content()}</a
            >
          {:else}
            <button
              type="button"
              class="mode-card"
              disabled={!ready}
              aria-expanded={panel === mode.id}
              aria-controls="arena-mode-options"
              aria-labelledby={'arena-mode-' + mode.id}
              onclick={() => togglePanel(mode.id)}
              onfocus={() => (showMode = mode.id)}
              onpointerenter={() => (showMode = mode.id)}>{@render content()}</button
            >
          {/if}
        {/each}
      </div>
      <p class="mode-hint">{description}</p>
    </section>
  </div>
  <div id="arena-mode-options" hidden={!panel} class="mode-options">
    {#if panel}
      <header>
        <h3 bind:this={panelHeading} tabindex="-1">{headings[panel]}</h3>
        <button onclick={() => (panel = null)} aria-label={fr ? 'Fermer' : 'Close'}>×</button>
      </header>
      {#if panel === 'free'}
        <ArenaDuelSetup bind:fighterId bind:opponentFighterId bind:terrainId />
      {:else if panel === 'objectives'}<ArenaObjectives bind:fighterId />
      {:else if panel === 'arcade'}<ArenaArcade bind:fighterId />
      {:else}<ArenaModeChoices {panel} />{/if}
    {/if}
  </div>
</div>
