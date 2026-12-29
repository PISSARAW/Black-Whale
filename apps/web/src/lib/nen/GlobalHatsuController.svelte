<script lang="ts">
  import { iconForHatsu } from '$lib/nen/hatsuIcons'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import './home-picker.css'
  import { cycleNavigationFocus } from '$lib/components/navigationDialog'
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
  } from './hatsuState.js'
  import { HATSU_PROFILES, hatsuById } from './hatsuRegistry.js'
  import HatsuPickerHeader from './HatsuPickerHeader.svelte'
  import { locale, routePath, t } from '$lib/i18n'
  import { localizeHatsu, localizeHatsuList } from '$lib/i18n/hatsu'
  import GlobalHatsuActiveDetails from './GlobalHatsuActiveDetails.svelte'
  import { page } from '$app/stores'
  import { nenSurface, surfaceHint } from './surface'
  import NenPractice from './NenPractice.svelte'

  let query = ''
  let now = Date.now()
  let surface: ReturnType<typeof nenSurface>

  $: readableIds = $page.data.playable?.hatsus ?? null
  $: if (browser) setReadableHatsus(readableIds)
  $: readableProfiles = HATSU_PROFILES.filter(
    ({ id }) => readableIds === null || readableIds.includes(id),
  )
  $: localizedProfiles = localizeHatsuList(readableProfiles, $locale)
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  $: term = normalize(query.trim())
  $: filtered = localizedProfiles.filter(
    (profile) => !term || normalize(`${profile.name} ${profile.owner}`).includes(term),
  )
  $: activeProfile = $activeHatsu ? localizeHatsu($activeHatsu, $locale) : null
  $: zetsuRemaining = Math.max(0, $forcedZetsuUntil - now)
  $: surface = nenSurface($page.url.pathname)

  $: blockedIds = new Set(
    localizedProfiles.filter((profile) => hatsuIsBlocked(profile, $hatsuGate)).map(({ id }) => id),
  )
  $: admitted = filtered.filter((profile) => !blockedIds.has(profile.id)).length
  $: activeIsBlocked = Boolean($activeHatsu) && hatsuIsBlocked($activeHatsu!, $hatsuGate)

  function showPicker(dialog: HTMLDialogElement) {
    dialog.showModal()
    // Close before Svelte removes the dialog so the browser restores keyboard focus.
    const destroy = hatsuPanelOpen.subscribe((open) => {
      if (!open) dialog.close()
    })
    return { destroy }
  }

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
      if (!open) query = ''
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
  {:else if activeProfile}
    <section class="active-card" style:--hatsu={activeProfile.color} aria-live="polite">
      {#if $routePath !== '/'}
        <button
          class="sigil active"
          onclick={() => hatsuPanelOpen.update((open) => !open)}
          aria-label={$t.nen.changeHatsu}
        >
          <span class="aura-dot"></span>
          NEN
        </button>
      {/if}
      <div class="active-copy">
        <span class="eyebrow">{$t.nen.activeHatsu(activeProfile.owner)}</span>
        <strong>{activeProfile.name}</strong>
        <span class="instruction" class:sealed={activeIsBlocked}>
          {activeIsBlocked && $hatsuGate
            ? $hatsuGate.reason
            : surfaceHint(surface, activeProfile, {
                fr: $locale === 'fr',
                equipped: !!$hatsuGate?.equip,
              })}
        </span>
        <NenPractice />
        <GlobalHatsuActiveDetails
          abilityId={activeProfile.id}
          name={activeProfile.name}
          owner={activeProfile.owner}
        />
      </div>
      <button type="button" class="release" data-hatsu-release onclick={deactivateHatsu}
        >{$t.nen.release}</button
      >
    </section>
  {:else if $routePath !== '/'}
    <button
      class="sigil launcher"
      onclick={() => hatsuPanelOpen.set(true)}
      aria-label={$t.nen.activateAHatsu}
    >
      <span class="aura-dot"></span>
      NEN
    </button>
  {/if}

  {#if $hatsuPanelOpen}
    {#if $routePath === '/'}
      <dialog
        class="home-picker"
        aria-label={$t.nen.pickerLabel}
        use:showPicker
        onkeydown={(event) => cycleNavigationFocus(event, event.currentTarget)}
        oncancel={() => hatsuPanelOpen.set(false)}
        onclick={(event) => {
          if (event.target === event.currentTarget) hatsuPanelOpen.set(false)
        }}
      >
        <div class="picker">{@render choices()}</div>
      </dialog>
    {:else}
      <div class="backdrop" onclick={() => hatsuPanelOpen.set(false)} role="presentation"></div>
      <section class="picker" aria-label={$t.nen.pickerLabel}>{@render choices()}</section>
    {/if}
  {/if}
</div>

{#snippet choices()}
  <HatsuPickerHeader bind:query />
  <div class="ability-list">
    {#each filtered as profile (profile.id)}
      <button
        class:current={$activeHatsu?.id === profile.id}
        class:blocked={blockedIds.has(profile.id)}
        disabled={blockedIds.has(profile.id)}
        title={blockedIds.has(profile.id) && $hatsuGate ? $hatsuGate.reason : profile.instruction}
        onclick={() => activateHatsu(profile)}
        style:--hatsu={profile.color}
      >
        <span class="mini-sigil"><MangaIcon name={iconForHatsu(profile.kind)} /></span>
        <span
          ><strong>{profile.name}</strong><small
            >{profile.owner} · {blockedIds.has(profile.id)
              ? $t.nen.gateBadge
              : profile.action}</small
          ></span
        >
      </button>
    {:else}
      <p class="empty" role="status">
        {$locale === 'fr' ? 'Aucune technique trouvée.' : 'No techniques found.'}
      </p>
    {/each}
  </div>
  <footer>
    {$hatsuGate
      ? $t.nen.gateFooter(admitted, $hatsuGate.reason)
      : $t.nen.pickerFooter(readableProfiles.length)}
  </footer>
{/snippet}

<style>
  .empty {
    grid-column: 1 / -1;
    margin: 1rem auto;
  }
  .hatsu-dock {
    position: fixed;
    z-index: 100;
    right: 1rem;
    bottom: 1rem;
    font-family: var(--font-sans);
  }
  @media (max-width: 760px), (max-aspect-ratio: 11/10), (max-height: 500px) {
    :global(body:has(.hero #bw-list:not([hidden]))) .hatsu-dock:not(:has(.picker)) {
      visibility: hidden;
    }
  }
  .hatsu-dock.on-ship {
    bottom: max(5rem, calc(4.5rem + env(safe-area-inset-bottom)));
  }
  .sigil {
    position: relative;
    display: grid;
    width: 3.65rem;
    height: 3.65rem;
    place-items: center;
    border: 1px solid rgba(216, 184, 94, 0.5);
    border-radius: 50%;
    background: #0a1620ef;
    color: #e7cf8a;
    box-shadow:
      0 8px 35px #0009,
      inset 0 0 20px rgba(216, 184, 94, 0.08);
    font: 700 0.62rem/1 var(--font-condensed);
    letter-spacing: 0.12em;
    cursor: pointer;
  }
  .sigil::before,
  .sigil::after {
    content: '';
    position: absolute;
    border: 1px solid currentColor;
    border-radius: 50%;
    opacity: 0.22;
  }
  .sigil::before {
    inset: 0.35rem;
  }
  .sigil::after {
    inset: 0.72rem;
  }
  .sigil:hover {
    @media (prefers-reduced-motion: no-preference) {
      transform: translateY(-2px);
    }
    box-shadow:
      0 12px 40px #000b,
      0 0 24px color-mix(in srgb, var(--hatsu, #d8b85e) 25%, transparent);
  }
  .aura-dot {
    position: absolute;
    top: -0.1rem;
    right: 0.1rem;
    width: 0.65rem;
    height: 0.65rem;
    border: 2px solid #071019;
    border-radius: 50%;
    background: var(--hatsu, #d8b85e);
    box-shadow: 0 0 12px var(--hatsu, #d8b85e);
  }
  .active-card {
    display: flex;
    width: min(37rem, calc(100vw - 2rem));
    align-items: center;
    gap: 0.8rem;
    padding: 0.6rem 0.7rem;
    border: 1px solid color-mix(in srgb, var(--hatsu) 45%, #263747);
    border-radius: 1rem;
    background: linear-gradient(110deg, #0b1722f5, #101a26f2);
    box-shadow:
      0 18px 55px #000b,
      0 0 28px color-mix(in srgb, var(--hatsu) 11%, transparent);
    backdrop-filter: blur(16px);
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
  .active-card .sigil {
    flex: none;
    width: 3rem;
    height: 3rem;
    color: var(--hatsu);
  }
  .active-copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
  }
  .active-copy strong {
    overflow: hidden;
    color: #f4f3eb;
    font-size: 0.86rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .eyebrow {
    color: color-mix(in srgb, var(--hatsu, #d8b85e) 85%, white);
    font: 600 0.55rem/1.2 var(--font-condensed);
    letter-spacing: 0.12em;
  }
  .instruction {
    margin-top: 0.18rem;
    overflow: hidden;
    color: #9da9aa;
    font-size: 0.65rem;
    line-height: 1.25;
    text-overflow: ellipsis;
    white-space: normal;
  }
  .release {
    flex: none;
    border: 1px solid #394655;
    border-radius: 0.45rem;
    background: transparent;
    padding: 0.48rem 0.6rem;
    color: #9ba6aa;
    font-size: 0.62rem;
    cursor: pointer;
  }
  .release:hover {
    border-color: var(--hatsu);
    color: #fff;
  }
  @media (max-width: 600px) {
    .hatsu-dock.on-ship {
      bottom: max(8.25rem, calc(7.75rem + env(safe-area-inset-bottom)));
    }
  }
  .backdrop {
    position: fixed;
    z-index: -1;
    inset: 0;
    background: #02060ab8;
    backdrop-filter: blur(3px);
  }
  .picker {
    position: absolute;
    right: 0;
    bottom: 4.5rem;
    display: flex;
    width: min(31rem, calc(100vw - 2rem));
    max-height: min(42rem, calc(100vh - 7rem));
    flex-direction: column;
    overflow: hidden;
    border: 1px solid #344555;
    border-radius: 1rem;
    background: #0b151ff8;
    box-shadow: 0 25px 80px #000e;
  }
  .ability-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.35rem;
    overflow-y: auto;
    padding: 0 0.75rem 0.75rem;
  }
  .ability-list button {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.6rem;
    border: 1px solid #243443;
    border-radius: 0.55rem;
    background: #101b26;
    padding: 0.55rem;
    color: #d9dfda;
    text-align: left;
    cursor: pointer;
  }
  /* Turned away rather than hidden: knowing a technique exists and does not
     work here is worth more than a shorter list. */
  .ability-list button.blocked {
    border-color: #1b2530;
    background: #0a1017;
    color: #4d585f;
    cursor: not-allowed;
  }
  .ability-list button.blocked .mini-sigil {
    border-color: #3a464f;
    background: transparent;
    box-shadow: none;
  }
  .instruction.sealed {
    color: #7d878c;
    font-style: italic;
    white-space: normal;
  }
  .ability-list button:hover:not(.blocked),
  .ability-list button.current {
    border-color: var(--hatsu);
    background: color-mix(in srgb, var(--hatsu) 8%, #101b26);
  }
  .ability-list button > span:last-child {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }
  .ability-list strong {
    overflow: hidden;
    font-size: 0.7rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ability-list small {
    overflow: hidden;
    margin-top: 0.15rem;
    color: #78858c;
    font-size: 0.57rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mini-sigil {
    display: grid;
    width: 1.8rem;
    height: 1.8rem;
    place-items: center;
    flex: none;
    color: var(--hatsu);
    font-size: 1.3rem;
  }
  .picker footer {
    border-top: 1px solid #22313e;
    padding: 0.65rem 1rem;
    color: #68757d;
    font-size: 0.6rem;
  }
  @media (max-width: 620px) {
    .active-copy .instruction {
      display: none;
    }
    .release {
      padding: 0.45rem;
    }
    .ability-list {
      grid-template-columns: 1fr;
    }
  }
</style>
