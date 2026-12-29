<script lang="ts">
  import { beforeNavigate } from '$app/navigation'
  import { tick, untrack } from 'svelte'
  import { locale, t, link } from '$lib/i18n'
  import { cycleNavigationFocus } from '$lib/components/navigationDialog'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import HatsuIcon from './HatsuIcon.svelte'
  import GlobalHatsuActiveDetails from './GlobalHatsuActiveDetails.svelte'
  import {
    activeHatsu,
    activateHatsu,
    deactivateHatsu,
    hatsuPanelOpen,
    switchingVoyageHatsu,
    hatsuGate,
  } from './hatsuState'
  import { indexHatsu, normalizeHatsu, readHatsuFavorites, saveHatsuFavorites } from './hatsuPicker'
  import type { HatsuProfile } from './hatsuRegistry'
  import { surfaceHint, usesSiteEffects, type NenSurface } from './surface'
  import './hatsu-picker.css'

  let {
    profiles,
    blockedIds,
    showActive,
    surface,
    train,
  }: {
    profiles: HatsuProfile[]
    blockedIds: Set<string>
    showActive: boolean
    surface: NenSurface
    train?: (() => void) | null
  } = $props()

  const fr = $derived($locale === 'fr')
  let query = $state('')
  let favorites = $state(readHatsuFavorites())
  let favoritesOnly = $state(false)
  let selected = $state(untrack(() => (showActive ? $activeHatsu?.id : undefined)))
  let field: HTMLInputElement
  let list: HTMLDivElement
  let backButton = $state<HTMLButtonElement>()
  let previous: HTMLButtonElement | undefined
  let scrollTop = 0

  const active = $derived(profiles.find((p) => p.id === $activeHatsu?.id))
  const detail = $derived(profiles.find((p) => p.id === selected))
  // Put usable techniques first without changing the order within either group.
  const index = $derived(
    profiles
      .map(indexHatsu)
      .sort((a, b) => Number(blockedIds.has(a.profile.id)) - Number(blockedIds.has(b.profile.id))),
  )
  const terms = $derived(normalizeHatsu(query).split(' '))
  const results = $derived(
    index
      .filter(({ text }) => terms.every((word) => text.includes(word)))
      .map(({ profile }) => profile),
  )
  const saved = $derived(results.filter((p) => favorites.includes(p.id)))
  const pinned = $derived(!query && !favoritesOnly && !$switchingVoyageHatsu ? active : undefined)
  const visible = $derived(favoritesOnly ? saved : results.filter((p) => p !== pinned))

  const admitted = $derived(
    (favoritesOnly ? saved : results).filter((p) => !blockedIds.has(p.id)).length,
  )
  const selectable = ':scope > button:not(:disabled)'

  function show(dialog: HTMLDialogElement) {
    dialog.showModal()
    if (!detail && window.matchMedia('(pointer: fine)').matches) field.focus()
    const destroy = hatsuPanelOpen.subscribe((open) => {
      if (!open) dialog.close()
    })
    return { destroy }
  }
  beforeNavigate(close)

  function close() {
    hatsuPanelOpen.set(false)
  }
  function toggleFavorite(id: string) {
    favorites = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id]
    saveHatsuFavorites(favorites)
  }
  async function inspect(profile: HatsuProfile, from: HTMLButtonElement) {
    previous = from
    scrollTop = list.scrollTop
    selected = profile.id
    await tick()
    backButton?.focus({ preventScroll: true })
  }
  async function back() {
    selected = undefined
    await tick()
    if (!list) return
    list.scrollTop = scrollTop
    if (previous?.isConnected) previous.focus({ preventScroll: true })
    else field.focus({ preventScroll: true })
  }
  function filter(savedOnly: boolean) {
    favoritesOnly = savedOnly
    list.scrollTop = 0
  }
  function reset() {
    query = ''
    list.scrollTop = 0
    field.focus()
  }
  function keyboard(event: KeyboardEvent, dialog: HTMLDialogElement) {
    event.stopPropagation()
    cycleNavigationFocus(event, dialog)
    if (detail || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'Enter' && event.target === field) {
      event.preventDefault()
      list.querySelector<HTMLButtonElement>(selectable)?.click()
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      moveFocus(event)
    }
  }
  function moveFocus(event: KeyboardEvent) {
    const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>(selectable))
    const position = buttons.findIndex((button) => button === event.target)
    if (event.target !== field && position < 0) return
    event.preventDefault()
    const next =
      event.key === 'ArrowDown' ? Math.min(position + 1, buttons.length - 1) : position - 1
    if (next < 0) field.focus()
    else buttons[next]?.focus()
  }
  function equip(profile: HatsuProfile, startTraining = false) {
    if (profile.id === active?.id) close()
    else if (!activateHatsu(profile)) return
    if (startTraining) train?.()
  }
  function release() {
    deactivateHatsu()
    close()
  }
</script>

{#snippet favoriteStar(filled: boolean)}
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z"
      stroke={filled ? '#bd7500' : 'currentColor'}
      stroke-width="1.7"
      fill={filled ? '#ffbf25' : 'none'}
      stroke-linejoin="round"
    />
  </svg>
{/snippet}

<dialog
  class="hatsu-picker"
  aria-labelledby="nen-title"
  use:show
  onkeydown={(e) => keyboard(e, e.currentTarget)}
  oncancel={(e) => {
    e.preventDefault()
    if (detail) void back()
    else close()
  }}
  onclick={(e) => {
    if (e.target === e.currentTarget) close()
  }}
>
  <section class="picker" aria-label={$t.nen.pickerLabel}>
    <header>
      {#if detail}
        <button
          class="back"
          bind:this={backButton}
          aria-label={fr ? 'Retour aux techniques' : 'Back to abilities'}
          onclick={back}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg
          >
        </button>
      {:else}
        <VoyageIcon name={active ? 'hatsu' : 'aura'} size={27} />
      {/if}
      <h2 id="nen-title">{fr ? 'Techniques de Nen' : 'Nen abilities'}</h2>
      <button class="close" aria-label={$t.common.close} onclick={close}>×</button>
    </header>
    {#if detail}
      {@const current = detail.id === active?.id}
      {@const starred = favorites.includes(detail.id)}
      {@const blocked = blockedIds.has(detail.id)}
      {@const hint = surfaceHint(surface, detail, { fr, equipped: !!$hatsuGate?.equip })}
      <div class="hatsu-detail">
        <div class="identity">
          <HatsuIcon kind={detail.kind} size={48} />
          <div>
            <h3>{detail.name}</h3>
            <span>{detail.owner}</span>
          </div>
          <button
            class="favorite"
            aria-pressed={starred}
            aria-label={fr ? 'Favori' : 'Favorite'}
            title={starred
              ? fr
                ? 'Retirer des favoris'
                : 'Remove from favorites'
              : fr
                ? 'Ajouter aux favoris'
                : 'Add to favorites'}
            onclick={() => toggleFavorite(detail.id)}>{@render favoriteStar(starred)}</button
          >
        </div>
        <dl>
          <dt>{fr ? 'Utilisation' : 'How to use it'}</dt>
          <dd>{detail.instruction}</dd>
          <dt>{fr ? 'Coût' : 'Cost'}</dt>
          <dd>{detail.cost}</dd>
          <dt>Conditions</dt>
          <dd>{detail.rule}</dd>
          {#if !blocked && surface !== 'practice' && hint !== detail.instruction && hint !== detail.rule}
            <dt>{fr ? 'Sur cette page' : 'On this page'}</dt>
            <dd>{hint}</dd>
          {/if}
        </dl>
        {#if blocked && $hatsuGate}<p>{$hatsuGate.reason}</p>{/if}
        {#if current && !blocked}
          {#if detail.kind === 'infection'}<a href={$link('/tour/morena')} onclick={close}
              >{fr ? 'Table de Morena' : 'Morena’s table'}</a
            >{/if}
          {#if surface === 'site' && usesSiteEffects('map', detail) && !usesSiteEffects(surface, detail)}
            <a href={$link('/ship')} onclick={close}>{fr ? 'Carte' : 'Map'}</a>
          {/if}
          <div class="uses">
            <GlobalHatsuActiveDetails
              abilityId={detail.id}
              name={detail.name}
              owner={detail.owner}
            />
          </div>
        {/if}
      </div>
      {#if !current && !blocked && train && !$switchingVoyageHatsu}
        <p class="training-note" id="training-note">
          {fr
            ? 'L’entraînement active ce Hatsu et ouvre La Traversée.'
            : 'Training activates this ability and opens The Crossing.'}
        </p>
      {/if}
      <div class="detail-actions">
        {#if $switchingVoyageHatsu}
          <button class="primary" disabled={blocked} onclick={() => equip(detail)}
            >{fr ? 'Utiliser dans La Traversée' : 'Use in The Crossing'}</button
          >
        {:else}
          {#if current}
            <button class="release" onclick={release}>{fr ? 'Désactiver' : 'Deactivate'}</button>
          {:else}
            <button class="primary" disabled={blocked} onclick={() => equip(detail)}
              >{fr ? 'Activer' : 'Activate'}</button
            >
          {/if}
          {#if train}
            <button
              class="voyage-action"
              aria-describedby={current || blocked ? undefined : 'training-note'}
              class:primary={current}
              disabled={blocked}
              onclick={() => equip(detail, true)}
            >
              <VoyageIcon name="ship" size={22} />{fr ? 'S’entraîner' : 'Train'}
            </button>
          {/if}
        {/if}
      </div>
    {/if}
    <div class="catalogue" hidden={!!detail}>
      <div class="find">
        <VoyageIcon name="lens" size={21} />
        <input
          bind:this={field}
          bind:value={query}
          oninput={() => {
            list.scrollTop = 0
          }}
          inputmode="search"
          autocomplete="off"
          spellcheck="false"
          placeholder={fr ? 'Technique ou personnage' : 'Ability or character'}
          aria-label={$t.nen.searchHatsu}
        />
        {#if query}<button aria-label={fr ? 'Effacer la recherche' : 'Clear search'} onclick={reset}
            >×</button
          >{/if}
      </div>
      <div class="filters">
        <button aria-pressed={!favoritesOnly} onclick={() => filter(false)}
          >{fr ? 'Toutes' : 'All'} <span>{results.length}</span></button
        >
        <button aria-pressed={favoritesOnly} onclick={() => filter(true)}
          >{fr ? 'Favoris' : 'Favorites'} <span>{saved.length}</span></button
        >
      </div>
      {#if $hatsuGate}
        <p class="gate-hint" role="status">{$t.nen.gateFooter(admitted, $hatsuGate.reason)}</p>
      {/if}
      {#if $switchingVoyageHatsu}
        <p class="voyage-hint">
          {fr ? 'Choisissez un Hatsu pour La Traversée.' : 'Choose an ability for The Crossing.'}
        </p>
      {:else if pinned}
        <div class="equipped">
          <button onclick={(e) => inspect(pinned, e.currentTarget)}
            ><HatsuIcon kind={pinned.kind} size={28} /><span
              ><small
                >{blockedIds.has(pinned.id)
                  ? $t.nen.gateBadge
                  : fr
                    ? 'Hatsu actif'
                    : 'Active Hatsu'}</small
              ><strong>{pinned.name}</strong></span
            ></button
          >
          <button class="release" onclick={release}>{fr ? 'Désactiver' : 'Deactivate'}</button>
        </div>
      {/if}
      <div class="ability-list" bind:this={list}>
        {#each visible as profile (profile.id)}
          <button
            disabled={blockedIds.has(profile.id)}
            title={blockedIds.has(profile.id) ? $hatsuGate?.reason : undefined}
            class:current={active?.id === profile.id}
            aria-current={active?.id === profile.id ? 'true' : undefined}
            onclick={(e) => inspect(profile, e.currentTarget)}
          >
            <HatsuIcon kind={profile.kind} />
            <span
              ><strong>{profile.name}</strong><small
                >{profile.owner}{#if blockedIds.has(profile.id)}
                  · {$t.nen.gateBadge}{/if}</small
              ></span
            >
            {#if favorites.includes(profile.id)}{@render favoriteStar(true)}{/if}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#748195"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg
            >
          </button>
        {:else}
          {#if !pinned}
            <div class="empty" role="status">
              {#if favoritesOnly && !query}
                {@render favoriteStar(false)}
                <strong>{fr ? 'Aucun favori' : 'No favorites yet'}</strong>
                <p>
                  {fr
                    ? 'Ouvrez une technique et touchez l’étoile pour la retrouver ici.'
                    : 'Open an ability and select the star to save it here.'}
                </p>
                <button onclick={() => filter(false)}
                  >{fr ? 'Voir les techniques' : 'Browse abilities'}</button
                >
              {:else}
                <strong>{fr ? 'Aucune technique trouvée.' : 'No abilities found.'}</strong>
                <button onclick={reset}>{fr ? 'Effacer la recherche' : 'Clear search'}</button>
              {/if}
            </div>
          {/if}
        {/each}
      </div>
    </div>
  </section>
</dialog>
