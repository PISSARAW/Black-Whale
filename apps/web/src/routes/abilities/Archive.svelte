<script lang="ts">
  import { base } from '$app/paths'
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { onMount, tick } from 'svelte'
  import { link, locale, t } from '$lib/i18n'
  import {
    activeHatsu,
    activateHatsu,
    deactivateHatsu,
    hatsuPanelOpen,
    forcedZetsuUntil,
  } from '$lib/nen/hatsuState'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import { readHatsuFavorites, saveHatsuFavorites } from '$lib/nen/hatsuPicker'
  import { isPanelPower } from '$lib/nen/panelPowers'
  import { settings, update } from '../theories/workspace/preferences'
  import Icon from '../theories/workspace/Icon.svelte'
  import '../theories/workspace/workspace.css'
  import Artwork from './Artwork.svelte'
  import Filters from './Filters.svelte'
  import Detail from './Detail.svelte'
  import AbilityComparison from './AbilityComparison.svelte'
  import Strand from './Strand.svelte'
  import { matches, pageSize, ready, type Command, type Power } from './catalogue'
  import type { PageData } from './$types'
  import './archive.css'
  import './effects.css'

  let { data, abilities }: { data: PageData; abilities: Power[] } = $props()
  const fr = $derived($locale === 'fr')
  let query = $state(''),
    category = $state(''),
    owner = $state(''),
    selected = $state('bungee-gum')
  let favorites = $state<string[]>([]),
    saved = $state(false)
  let index = $state(0),
    preview = $state(false),
    folded = $state(false),
    single = $state(false)
  let searching = $state(false),
    hidden = $state(false),
    mounted = $state(false)
  let cast = $state(ready())
  let width = $state(1024)
  let field: HTMLInputElement
  let stage = $state<HTMLElement>()
  let deck = $state<HTMLElement>()
  let launcher: HTMLButtonElement
  const mobile = $derived(width <= 700)
  let earth = $state(false)
  const compare = $derived(mounted && page.url.hash === '#compare' && abilities.length >= 2)
  const filtered = $derived(
    abilities.filter(
      (p) => (!saved || favorites.includes(p.id)) && matches(p, { query, category, owner }),
    ),
  )
  const start = $derived(index * pageSize < filtered.length ? index * pageSize : 0)
  const rows = $derived(filtered.slice(start, start + pageSize))
  const current = $derived(rows.find((p) => p.id === selected) ?? rows[0])
  const detail = $derived(!!current && !compare && !hidden && (mobile ? preview : !folded))
  const list = $derived(!compare && (!current || (mobile ? !preview : !single)))
  const equipped = $derived(data.spoilerLimit === null ? $activeHatsu?.id : undefined)
  const active = $derived(current && current.id === equipped ? current.effect : undefined)
  const visiblePower = $derived(detail ? active : undefined)
  const stolen = $derived(visiblePower === 'skill-hunter' ? cast.stolen : null)
  const surface = $derived(
    visiblePower === 'texture-surprise'
      ? ['paper', 'metal', 'relief', 'cloth'][cast.surface]
      : undefined,
  )
  const categories = $derived([...new Set(abilities.map((p) => p.category))].sort())
  const owners = $derived([...new Set(abilities.map((p) => p.owner).filter(Boolean))].sort())
  const targets = $derived(rows.filter((p) => p !== current))
  const activeName = $derived(abilities.find((p) => p.id === equipped)?.name)
  const charge = $derived(visiblePower === 'emperor-time' ? 0.45 + cast.seconds / 110 : 0)
  const strand = $derived(
    !(mobile && searching) && visiblePower === 'bungee-gum' && cast.metres <= 10,
  )
  const drawn = $derived(strand && cast.contracted)
  const commands = $derived({
    favorites: fr ? 'Favoris' : 'Favorites',
    scene: earth ? (fr ? 'La Traversée' : 'The Crossing') : 'Hunter Earth',
    theme: $settings.night ? (fr ? 'Mode jour' : 'Light mode') : fr ? 'Mode nuit' : 'Dark mode',
  })
  const labels = $derived({
    catalogue: 'Catalogue',
    compare: fr ? 'Comparer deux pouvoirs' : 'Compare two abilities',
  })
  const commandIcon = { favorites: 'bookmark', scene: 'globe', theme: 'moon' } as const
  function sync() {
    favorites = readHatsuFavorites()
  }
  onMount(() => {
    mounted = true
    sync()
  })
  $effect(() => {
    if (!$hatsuPanelOpen && mounted) sync()
  })
  function toggle(id: string) {
    favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]
    saveHatsuFavorites(favorites)
    if (saved && id === current?.id) preview = false
    if (saved && start >= filtered.length) index = Math.max(0, index - 1)
  }
  function reset(clear = false) {
    if (clear) {
      query = ''
      owner = ''
      category = ''
    }
    index = 0
    selected = ''
    preview = false
    folded = false
    single = false
    hidden = false
  }
  function choose(p: Power) {
    if (selected !== p.id) cast = ready()
    selected = p.id
    preview = true
    folded = false
    hidden = false
    searching = false
  }
  function setCompare(on: boolean) {
    hidden = false
    searching = false
    const url = page.url.pathname + page.url.search + (on ? '#compare' : '')
    void goto(url, { noScroll: true, keepFocus: true, replaceState: !on })
  }
  function returnTo(p: Power) {
    if (compare) setCompare(false)
    if (!filtered.includes(p)) {
      saved = false
      reset(true)
    }
    index = Math.floor(filtered.indexOf(p) / pageSize)
    single = false
    choose(p)
  }
  function activate(p: Power) {
    const profile = hatsuById(p.id)
    if (!p.profile || !profile) return
    if (equipped === p.id && !compare) deactivateHatsu()
    else if (activateHatsu(profile)) {
      cast = ready()
      if (compare) returnTo(p)
    }
  }
  function tab(fav: boolean) {
    if (compare) setCompare(false)
    saved = fav
    reset(true)
  }
  function perform(key: Command) {
    if (key === 'favorites') tab(!saved)
    if (key === 'scene') earth = !earth
    if (key === 'theme') update((s) => ({ night: !s.night }))
  }
  async function search(show: boolean) {
    searching = show
    if (show) {
      hidden = false
      if (compare) setCompare(false)
    }
    await tick()
    if (show) field.focus()
    else launcher?.focus()
  }
  function escape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return
    if (hidden) hidden = false
    else if (searching) void search(false)
    else if (compare) setCompare(false)
    else if (single || folded || preview) {
      single = false
      folded = false
      preview = false
    }
  }
  function step(delta: number) {
    index = start / pageSize + delta
    selected = ''
    preview = false
  }
</script>

<svelte:window bind:innerWidth={width} onkeydown={escape} onstorage={sync} />

{#snippet bookmark(p: Power)}
  {@const marked = favorites.includes(p.id)}
  <button
    class="mark bw-small"
    aria-pressed={marked}
    aria-label={(marked
      ? fr
        ? 'Retirer des favoris'
        : 'Remove from favorites'
      : fr
        ? 'Ajouter aux favoris'
        : 'Add to favorites') +
      ' · ' +
      p.name}
    onclick={() => toggle(p.id)}
  >
    <Icon name="bookmark" filled={marked} size={16} />
  </button>
{/snippet}
{#snippet command(key: Command, inside = false)}
  {@const icon =
    key === 'scene' && earth
      ? 'ship'
      : key === 'theme' && $settings.night
        ? 'sun'
        : commandIcon[key]}
  <button
    aria-label={commands[key]}
    title={commands[key]}
    aria-pressed={key === 'favorites' ? saved && !compare : undefined}
    class:inside
    data-command={key}
    onclick={() => perform(key)}
  >
    <Icon name={icon} size={17} />{#if key === 'favorites' || inside}{commands[key]}{/if}
  </button>
{/snippet}

<div
  class="bw-workspace ability-archive"
  class:night={$settings.night}
  class:earth
  class:scenic={hidden}
  data-ready={mounted}
  data-effect={visiblePower}
  data-surface={surface}
  class:music={visiblePower === 'melody-enchanting-music' && cast.playing}
  style:--heat={charge}
  bind:this={stage}
>
  <div class="bw-landscape" aria-hidden="true">
    <img
      src={base + (earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
      alt=""
    />
  </div>
  <div class="bw-width" style:--power={cast.turns} style:--burst={(cast.hit % 5) * 8 + '%'}>
    <div class="bw-tools" class:searching>
      <button
        class="bw-pill search-open"
        aria-label={$t.abilities.search}
        bind:this={launcher}
        onclick={() => search(true)}><Icon name="search" /></button
      >
      <form
        class="bw-pill bw-search"
        role="search"
        onsubmit={(e) => {
          e.preventDefault()
          if (current) choose(current)
          field.blur()
        }}
      >
        <button
          type="button"
          class="search-close"
          aria-label={fr ? 'Fermer' : 'Close'}
          onclick={() => search(false)}><Icon name="back" /></button
        >
        <input
          bind:this={field}
          type="search"
          aria-label={$t.abilities.search}
          placeholder={fr ? 'Rechercher un pouvoir, un porteur…' : 'Search abilities, owners…'}
          bind:value={query}
          oninput={() => {
            reset()
            if (compare) setCompare(false)
          }}
        />
        {#if query}<button
            type="button"
            aria-label={fr ? 'Effacer' : 'Clear'}
            onclick={() => {
              query = ''
              reset()
              field.focus()
            }}><Icon name="close" /></button
          >
        {:else}<button type="submit" aria-label={fr ? 'Rechercher' : 'Search'}
            ><Icon name="search" /></button
          >{/if}
      </form>
      <nav class="bw-pill bw-tabs" aria-label={$t.abilities.title}>
        <button data-anchor="catalogue" aria-pressed={!saved && !compare} onclick={() => tab(false)}
          ><Icon name="library" size={17} />{labels.catalogue}</button
        >
        {#if stolen !== 'favorites'}{@render command('favorites')}{/if}
      </nav>
      <div class="bw-pill bw-options">
        {#if stolen !== 'scene'}{@render command('scene')}{/if}
        {#if stolen !== 'theme'}{@render command('theme')}{/if}
      </div>
    </div>
    <div
      class="bw-content archive-deck"
      bind:this={deck}
      class:drawn
      class:only={single || folded}
      class:reading={preview && mobile}
      class:comparing={compare}
      inert={hidden}
    >
      {#if visiblePower === 'ripper-cyclotron' && cast.hit > 0}
        {#key cast.hit}<span class="punch-ring" aria-hidden="true"></span>{/key}
      {/if}
      {#if compare}
        <AbilityComparison
          {abilities}
          first={current ?? abilities[0]}
          chapters={data.chapters}
          {bookmark}
          {activate}
          close={() => setCompare(false)}
        />
      {:else}
        {#if list}
          <section class="bw-panel archive-list" aria-label={labels.catalogue}>
            <div class="paper-heading">
              <h1>
                {saved
                  ? fr
                    ? 'Mes favoris'
                    : 'My favorites'
                  : fr
                    ? 'Archive des pouvoirs'
                    : 'Ability archive'}
              </h1>
              <button
                class="compare-toggle"
                aria-label={labels.compare}
                disabled={abilities.length < 2}
                onclick={() => setCompare(true)}
              >
                <Icon name="columns" size={16} /><span>{fr ? 'Comparer' : 'Compare'}</span>
              </button>
              {#if current}<button
                  class="bw-small fold-list"
                  aria-label={fr ? 'Replier le catalogue' : 'Collapse catalogue'}
                  onclick={() => {
                    single = true
                    folded = false
                  }}><Icon name="collapseLeft" size={16} /></button
                >{/if}
            </div>
            <Filters bind:category bind:owner {categories} {owners} {reset} />
            <div class="power-rows">
              {#each rows as p (p.id)}
                {@const bound =
                  visiblePower === 'chain-jail' &&
                  p.id === (cast.target ? 'indoor-fish' : 'ripper-cyclotron')}
                {@const pos = targets.indexOf(p)}
                <div
                  class="power-row"
                  data-ability={p.id}
                  class:chosen={p === current}
                  class:bound
                  class:infected={visiblePower === 'contagion' && pos >= 0 && pos < cast.count}
                  class:shot={visiblePower === 'double-machine-gun' &&
                    pos >= 0 &&
                    (pos + cast.hit) % 4 < 3}
                  class:impact={visiblePower === 'ripper-cyclotron' && cast.hit > 0 && pos === 0}
                >
                  <button
                    class="pick-power"
                    aria-pressed={p === current}
                    disabled={bound}
                    onclick={() => choose(p)}
                  >
                    <Artwork power={p} portrait />
                    <span class="power-label"
                      ><strong>{p.name}</strong>{#if p.owner}<small
                          >{p.owner} <span>·</span> {p.category}</small
                        >{:else}<small>{$t.discovery.ability.capped}</small>{/if}</span
                    >
                  </button>
                  {@render bookmark(p)}
                </div>
              {:else}
                <div class="bw-blank">
                  <Icon name={saved ? 'bookmark' : 'search'} size={24} />
                  <p>
                    {saved && !favorites.length
                      ? fr
                        ? 'Aucun favori pour le moment.'
                        : 'No favorites yet.'
                      : $t.abilities.empty}
                  </p>
                  <button class="bw-soft" onclick={() => tab(false)}
                    >{fr ? 'Voir le catalogue' : 'Show catalogue'}</button
                  >
                </div>
              {/each}
            </div>
            <div class="archive-pager">
              <span class="result-count" data-total={filtered.length} aria-live="polite"
                >{#if filtered.length > pageSize}{start + 1} – {start + rows.length}
                  {fr ? 'sur ' : 'of '}
                {/if}{$t.abilities.results(filtered.length)}</span
              >
              {#if filtered.length > pageSize}
                <button
                  class="bw-small previous"
                  disabled={!start}
                  aria-label={fr ? 'Page précédente' : 'Previous page'}
                  onclick={() => step(-1)}><Icon name="right" size={17} /></button
                >
                <button
                  class="bw-small"
                  disabled={start + rows.length >= filtered.length}
                  aria-label={fr ? 'Page suivante' : 'Next page'}
                  onclick={() => step(1)}><Icon name="right" size={17} /></button
                >
              {/if}
            </div>
          </section>
        {:else if !mobile}
          <button class="bw-pill bw-more reopen" onclick={() => (single = false)}
            ><Icon name="openLeft" />{labels.catalogue}</button
          >
        {/if}
        {#if current && (mobile ? preview : !folded)}
          {#key current.id}
            <Detail
              power={current}
              {data}
              bind:cast
              {targets}
              {commands}
              {command}
              {bookmark}
              {mobile}
              {activate}
              active={current.id === equipped}
              blocked={!!$forcedZetsuUntil}
              close={() => {
                preview = false
                single = false
                folded = !mobile
              }}
              compare={() => setCompare(true)}
              canCompare={abilities.length >= 2}
            />
          {/key}
        {/if}
      {/if}
    </div>
    <div class="bw-actions">
      {#if !hidden && folded && !compare && current && !mobile}
        <button class="bw-pill bw-more" onclick={() => (folded = false)}
          ><Icon name="openRight" />{fr ? 'Aperçu' : 'Preview'}</button
        >
      {/if}
      {#if isPanelPower(equipped) && (!visiblePower || hidden)}
        <div class="bw-pill recall">
          <button
            onclick={() => {
              const p = abilities.find((a) => a.id === equipped)
              if (p) {
                hidden = false
                returnTo(p)
              }
            }}>{activeName}</button
          >
          <button data-hatsu-release aria-label={$t.nen.release} onclick={deactivateHatsu}
            ><Icon name="close" /></button
          >
        </div>
      {/if}
      {#if !hidden && !compare && !current}<a href={$link('/nen-simulator')} class="bw-pill bw-more"
          >{fr ? 'Simulateur de Nen' : 'Nen simulator'} →</a
        >{/if}
      <button
        class="bw-pill bw-eye"
        aria-label={hidden
          ? fr
            ? 'Afficher les panneaux'
            : 'Show panels'
          : fr
            ? 'Masquer les panneaux'
            : 'Hide panels'}
        onclick={() => (hidden = !hidden)}><Icon name={hidden ? 'show' : 'hide'} /></button
      >
    </div>
  </div>
  {#if strand && stage && deck}<Strand {stage} {deck} {mobile} bind:cast {single} />{/if}
</div>
