<script lang="ts">
  import NenButton from './NenButton.svelte'
  import { browser } from '$app/environment'
  import { onMount } from 'svelte'
  import { trackEvent } from '$lib/analytics/client'
  import {
    activeHatsu,
    activateHatsu,
    deactivateHatsu,
    forcedZetsuUntil,
    hatsuGate,
    hatsuIsBlocked,
    hatsuPanelOpen,
    hydrateHatsuSession,
    refreshForcedZetsu,
    setReadableHatsus,
    voyageHatsuAction,
  } from './hatsuState.js'
  import { HATSU_PROFILES, hatsuById } from './hatsuRegistry.js'
  import HatsuPicker from './HatsuPicker.svelte'
  import HatsuActive from './HatsuActive.svelte'
  import { locale, routePath, t } from '$lib/i18n'
  import { localizeHatsu, localizeHatsuList } from '$lib/i18n/hatsu'
  import { page } from '$app/stores'
  import type { NenSurface } from './surface'
  import NenPractice from './NenPractice.svelte'

  export let surface: NenSurface
  export let floating: boolean
  export let inlinePower = false
  let practice: ReturnType<typeof NenPractice> | undefined
  let showActive = false
  let now = Date.now()

  $: readableIds = $page.data.playable?.hatsus ?? null
  $: if (browser) setReadableHatsus(readableIds)
  $: readableProfiles = HATSU_PROFILES.filter(
    ({ id }) => readableIds === null || readableIds.includes(id),
  )
  $: localizedProfiles = localizeHatsuList(readableProfiles, $locale)
  $: activeProfile = $activeHatsu ? localizeHatsu($activeHatsu, $locale) : null
  $: zetsuRemaining = Math.max(0, $forcedZetsuUntil - now)
  $: canTrain = !$hatsuGate && (surface === 'practice' || surface === 'site' || surface === 'map')
  $: train = canTrain ? ($routePath === '/' ? $voyageHatsuAction : practice?.train) : undefined

  $: blockedIds = new Set(
    localizedProfiles.filter((profile) => hatsuIsBlocked(profile, $hatsuGate)).map(({ id }) => id),
  )

  function formatRemaining(milliseconds: number) {
    const totalSeconds = Math.ceil(milliseconds / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    return `${String(minutes).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`
  }

  onMount(() => {
    setReadableHatsus(readableIds)
    hydrateHatsuSession()
    const remembered = hatsuById(sessionStorage.getItem('black-whale:hatsu'))
    if (remembered && readableIds !== null && !readableIds.includes(remembered.id)) {
      deactivateHatsu()
    } else if (remembered) activateHatsu(remembered, 'restore')
    let panelWasOpen = false
    const stopPanel = hatsuPanelOpen.subscribe((open) => {
      if (open && !panelWasOpen) trackEvent('hatsu_panel_open')
      if (!open) showActive = false
      panelWasOpen = open
    })

    const clock = window.setInterval(() => {
      now = Date.now()
      refreshForcedZetsu()
    }, 1000)

    const handleActivate = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const profile = hatsuById(id)
      if (profile) activateHatsu(profile)
    }
    window.addEventListener('black-whale:activate-hatsu', handleActivate)
    return () => {
      stopPanel()
      clearInterval(clock)
      window.removeEventListener('black-whale:activate-hatsu', handleActivate)
    }
  })
</script>

<div class="hatsu-dock" class:on-ship={surface === 'map'} data-hatsu-ui>
  {#if zetsuRemaining > 0}
    <section class="zetsu-card" aria-live="polite">
      <span class="zetsu-mark">絶</span>
      <div>
        <span class="eyebrow">{$t.nen.forcedZetsu}</span>
        <strong>{$t.nen.nenSealed(formatRemaining(zetsuRemaining))}</strong>
        <small>{$t.nen.zetsuCost}</small>
      </div>
    </section>
  {:else if activeProfile && !inlinePower}
    <HatsuActive
      profile={activeProfile}
      {floating}
      {train}
      inspect={() => {
        showActive = true
        hatsuPanelOpen.set(true)
      }}
    />
  {:else if floating}
    <NenButton floating />
  {/if}

  {#if $hatsuPanelOpen}
    <HatsuPicker profiles={localizedProfiles} {blockedIds} {showActive} {surface} {train} />
  {/if}
</div>

{#if canTrain && $routePath !== '/'}
  <NenPractice bind:this={practice} />
{/if}

<style>
  .hatsu-dock {
    position: fixed;
    z-index: 100;
    right: 1rem;
    bottom: 1rem;
    font-family: var(--font-sans);
  }
  @media (max-width: 760px), (max-aspect-ratio: 11/10), (max-height: 500px) {
    :global(body:has(.hero #bw-list:not([hidden]))) .hatsu-dock:not(:has(:global(.picker))) {
      visibility: hidden;
    }
  }
  .hatsu-dock.on-ship {
    bottom: max(5rem, calc(4.5rem + env(safe-area-inset-bottom)));
  }
  .zetsu-card {
    display: flex;
    width: min(25rem, calc(100vw - 2rem));
    align-items: center;
    gap: 0.8rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid #52606b;
    border-radius: 1rem;
    background: #080d12f5;
    box-shadow: 0 18px 55px #000c;
  }
  .zetsu-card > div {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }
  .zetsu-card .eyebrow {
    color: #a8b0b5;
  }
  .zetsu-card strong {
    margin-top: 0.15rem;
    color: #eef0eb;
    font-size: 0.8rem;
  }
  .zetsu-card small {
    margin-top: 0.15rem;
    color: #758087;
    font-size: 0.6rem;
  }
  .zetsu-mark {
    display: grid;
    width: 2.8rem;
    height: 2.8rem;
    flex: none;
    place-items: center;
    border: 1px solid #52606b;
    border-radius: 50%;
    color: #a8b0b5;
    font-size: 1rem;
  }
  @media (max-width: 600px) {
    .hatsu-dock.on-ship {
      bottom: max(8.25rem, calc(7.75rem + env(safe-area-inset-bottom)));
    }
  }
</style>
