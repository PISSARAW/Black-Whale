<script lang="ts">
  import { theoryLabel } from './labels'
  import DisplayOptions from './DisplayOptions.svelte'
  import Landscape from './Landscape.svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import EditionSections from './EditionSections.svelte'
  import PanelView from './Panel.svelte'
  import { notebookPath } from './notebook'
  import { panelFor, returnPath, type Panel, type WorkspaceKey } from './panels'
  import { link, locale, theoryEdition } from '$lib/i18n'
  import { tick, type Snippet } from 'svelte'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { PageData } from '../$types'
  import Portrait from './Portrait.svelte'
  import { settings, temporary } from './preferences'
  import Icon from './Icon.svelte'
  import CoverDefinitions from './CoverDefinitions.svelte'
  import './workspace.css'
  let {
    chapter,
    arena = false,
    arenaPath,
    query = '',
    tracks = [],
    reading,
    onChangeMode,
    onShowPaper,
    reference,
    panel,
    filtered = false,
    searchParams = {},
    children,
    notice,
  }: {
    chapter: number
    arena?: boolean
    arenaPath?: string
    query?: string
    tracks?: PageData['tracks']
    reading?: boolean
    onChangeMode?: (read: boolean) => void
    onShowPaper?: () => void
    reference: WorkspaceKey
    panel: Panel
    filtered?: boolean
    searchParams?: Record<string, string>
    children: Snippet
    notice?: Snippet
  } = $props()
  const fr = $derived($locale === 'fr')
  let mounted = $state(false)
  onMount(() => {
    mounted = true
    // A native link can change the fragment while SvelteKit hydrates the page.
    if (location.hash && location.hash !== page.url.hash)
      void goto(location.href, { replaceState: true, noScroll: true })
  })
  const fragment = $derived(mounted ? page.url.hash.slice(1) : '')
  // International editions keep all deep links and GET forms in the server document.
  const continuous = $derived(!!$theoryEdition && reference !== 'dossier-sources')
  const active = $derived(
    continuous
      ? ''
      : panelFor(reference, fragment, filtered || tracks.some((track) => track.id === fragment)),
  )
  const back = $derived(returnPath(page.url, reference))
  const panelTitle = $derived(
    arena
      ? fr
        ? 'Arène'
        : 'Arena'
      : reference === 'register'
        ? fr
          ? 'Théories'
          : 'Theories'
        : fr
          ? 'Carnet'
          : 'Notebook',
  )
  const launcher = $derived(
    reference === 'duel'
      ? fr
        ? 'Configurer le duel'
        : 'Set up duel'
      : arena
        ? fr
          ? 'Analyse et graphe'
          : 'Analysis and graph'
        : reference === 'register'
          ? fr
            ? 'Catalogue complet'
            : 'Full catalogue'
          : fr
            ? 'Toutes les pistes'
            : 'All theories',
  )
  let panelLink = $state<HTMLAnchorElement>()
  let wasOpen = false
  $effect(() => {
    if (active) hidden = false
    else if (wasOpen) void tick().then(() => panelLink?.focus({ preventScroll: true }))
    wasOpen = !!active
  })
  const earth = $derived($settings.scene === 'earth')
  const listing = $derived('/theories?chapter=' + chapter)
  const duel = $derived(arenaPath ?? '/theories/arena?chapter=' + chapter)
  const notebook = $derived(reading !== undefined)
  const searchLabel = $derived(
    notebook
      ? fr
        ? 'Rechercher dans le carnet'
        : $theoryLabel('Search notebook')
      : fr
        ? 'Rechercher une théorie'
        : $theoryLabel('Search theories'),
  )
  let hidden = $state(false)
  let searching = $state(false)
  let term = $derived(query)
  let showing = $state(false)
  const suggestions = $derived.by(() => {
    const text = foldSearch(term)
    if (!text || !showing) return []
    return tracks
      .filter((t) =>
        foldSearch([t.title[$locale], t.id, t.actor, t.author].join(' ')).includes(text),
      )
      .slice(0, 5)
  })
  let field: HTMLInputElement
  let opener: HTMLButtonElement
  function resultPath(item: PageData['tracks'][number]) {
    return $link(
      notebook
        ? notebookPath({ path: item.path, chapter }, [item.id], reading)
        : item.path + '?chapter=' + chapter,
    )
  }
  function finish() {
    showing = false
    searching = false
    hidden = false
    if (notebook) {
      term = ''
      onShowPaper?.()
    }
  }
  function changeMode(read: boolean) {
    onChangeMode?.(read)
    hidden = false
    onShowPaper?.()
  }
  function submit(event: SubmitEvent) {
    if (notebook) {
      event.preventDefault()
      if (!suggestions.length) return
      void goto(resultPath(suggestions[0]), { noScroll: true })
    }
    finish()
  }
  async function mobileSearch(show: boolean) {
    searching = show
    await tick()
    if (show) field.focus()
    else opener?.focus()
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]'))
      return
    if (active && !showing && !searching) {
      void goto(back)
      return
    }
    showing = false
    if (searching) void mobileSearch(false)
    else hidden = false
  }
</script>

<svelte:window onkeydown={escape} />
<div
  class="bw-workspace"
  data-ready={mounted}
  class:continuous
  data-edition-view={continuous ? (arena ? 'arena' : 'catalogue') : undefined}
  class:night={$settings.night}
  class:scenic={hidden}
  class:earth
>
  <Landscape {earth} />
  <CoverDefinitions />
  {#if continuous && !arena}
    <a class="skip" href="#results">Skip to results</a>
  {/if}
  <div class="bw-width" class:with-panel={!!active}>
    <div class="bw-tools" class:searching>
      <button
        class="bw-pill search-open"
        aria-label={searchLabel}
        bind:this={opener}
        onclick={() => mobileSearch(true)}><Icon name="search" /></button
      >
      <form
        class="bw-pill bw-search"
        onfocusout={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) showing = false
        }}
        onsubmit={submit}
        method="get"
        action={$link('/theories') + '#results'}
        role="search"
      >
        <button
          type="button"
          class="search-close"
          aria-label={fr ? 'Fermer' : $theoryLabel('Close')}
          onclick={() => mobileSearch(false)}><Icon name="back" /></button
        >
        <input type="hidden" name="chapter" value={chapter} />
        {#if active === 'results' || (continuous && reference === 'register')}
          {#each Object.entries(searchParams) as [name, value] (name)}
            {#if name !== 'q' && name !== 'chapter'}<input type="hidden" {name} {value} />{/if}
          {/each}
        {/if}
        <input
          type="search"
          name="q"
          bind:value={term}
          oninput={() => (showing = true)}
          onfocus={() => (showing = true)}
          autocomplete="off"
          bind:this={field}
          placeholder={searchLabel}
          aria-label={searchLabel}
          maxlength="100"
        />
        <button aria-label={fr ? 'Rechercher' : $theoryLabel('Search')}
          ><Icon name="search" size={20} /></button
        >
        {#if suggestions.length}
          <div class="bw-suggestions">
            {#each suggestions as item (item.id)}
              <a href={resultPath(item)} onclick={finish}>
                <Portrait actor={item.actor} size={32} />
                <span>{item.title[$locale]}<small>{item.author}</small></span>
              </a>
            {/each}
          </div>
        {:else if notebook && showing && term.trim()}
          <div class="bw-suggestions bw-empty-search" role="status">
            {fr ? 'Aucune piste trouvée' : $theoryLabel('No theories found')}
          </div>
        {/if}
      </form>
      {#if notebook}
        <div
          class="bw-pill bw-tabs"
          role="group"
          aria-label={fr ? 'Mode du carnet' : $theoryLabel('Notebook mode')}
        >
          <button aria-pressed={!reading} onclick={() => changeMode(false)}>
            <Icon name="compass" size={16} />{fr ? 'Exploration' : 'Explore'}
          </button>
          <button aria-pressed={reading} onclick={() => changeMode(true)}>
            <Icon name="book" size={16} />{fr ? 'Lecture' : 'Read'}
          </button>
        </div>
      {:else}
        <nav
          class="bw-pill bw-tabs"
          aria-label={fr ? 'Théories et Arène' : $theoryLabel('Theories and Arena')}
        >
          <a
            href={$link(listing)}
            aria-current={!arena ? 'page' : undefined}
            onclick={() => (hidden = false)}
            ><Icon name="library" />{fr ? 'Théories' : 'Theories'}</a
          >
          <a
            href={$link(duel)}
            aria-current={arena ? 'page' : undefined}
            onclick={() => (hidden = false)}><Icon name="swords" />{fr ? 'Arène' : 'Arena'}</a
          >
        </nav>
      {/if}
      <DisplayOptions />
    </div>
    <div class="bw-content" inert={hidden}>
      {#if active}
        <PanelView {reference} {active} {back} content={panel} title={panelTitle} />
      {:else}
        {@render children()}
      {/if}
    </div>
    {#if !active}
      <div class="bw-actions">
        {#if !hidden}
          <a
            class="bw-pill bw-more"
            bind:this={panelLink}
            href={reference === 'dossier-sources' && !notebook
              ? $link(listing + '#results')
              : '#' + reference}
          >
            <Icon name={arena ? 'clue' : notebook ? 'list' : 'library'} size={16} />{launcher}
          </a>
          {#if $temporary}<span role="status" class="bw-pill"
              >{fr ? 'Sauvegarde temporaire' : 'Temporary storage'}</span
            >{/if}
          {@render notice?.()}
        {/if}
        <button
          class="bw-pill bw-eye"
          aria-label={hidden
            ? fr
              ? 'Afficher les panneaux'
              : $theoryLabel('Show panels')
            : fr
              ? 'Voir le paysage'
              : $theoryLabel('View landscape')}
          onclick={() => (hidden = !hidden)}><Icon name={hidden ? 'panel' : 'hide'} /></button
        >
      </div>
    {/if}
  </div>
  {#if continuous}
    <EditionSections {reference} {panel} {filtered} />
  {/if}
</div>

<style>
  .continuous :global(.bw-landscape) {
    position: fixed;
    top: var(--header-height);
  }
  .continuous .skip {
    position: absolute;
    z-index: 6;
    top: 12px;
    inset-inline-start: 16px;
    background: var(--sheet);
    color: var(--ink);
    padding: 10px 20px;
  }
  .skip:not(:focus) {
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  .continuous .bw-tools {
    min-width: 0;
  }
  .continuous .bw-tools :global(.bw-search) {
    min-width: 0;
  }
  .continuous :global(.bw-library .folder),
  .continuous :global(.bw-arena article) {
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .continuous :global(.bw-arena .heading h1) {
    overflow-wrap: anywhere;
  }
  @media (max-width: 500px) {
    .continuous .bw-tools :global(.bw-tabs a) {
      padding-inline: 7px;
      line-height: 1.15;
      text-align: center;
      font-size: 12px;
    }
    .continuous .bw-tools :global(.bw-tabs) {
      min-width: 0;
    }
    .continuous .bw-tools :global(.bw-tabs svg) {
      display: none;
    }
  }
</style>
