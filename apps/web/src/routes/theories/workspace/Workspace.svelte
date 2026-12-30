<script lang="ts">
  import { theoryLabel } from './labels'
  import { base } from '$app/paths'
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import PanelView from './Panel.svelte'
  import { notebookPath } from './notebook'
  import { panelFor, returnPath, type Panel, type WorkspaceKey } from './panels'
  import { link, locale } from '$lib/i18n'
  import { tick, type Snippet } from 'svelte'
  import { foldSearch } from '$lib/search/text'
  import type { PageData } from '../$types'
  import Portrait from './Portrait.svelte'
  import { settings, temporary, update } from './preferences'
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
  const active = $derived(
    panelFor(reference, fragment, filtered || tracks.some((track) => track.id === fragment)),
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
  const themeLabel = $derived(
    $settings.night
      ? fr
        ? 'Mode jour'
        : $theoryLabel('Light mode')
      : fr
        ? 'Mode nuit'
        : $theoryLabel('Dark mode'),
  )
  const sceneLabel = $derived(earth ? 'La Traversée' : 'Hunter Earth')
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
  class:night={$settings.night}
  class:scenic={hidden}
  class:earth
>
  <div class="bw-landscape" aria-hidden="true">
    <img
      src={base + (earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
      alt=""
    />
  </div>
  <CoverDefinitions />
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
        {#if active === 'results'}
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
      <div class="bw-pill bw-options">
        <button
          title={sceneLabel}
          aria-label={sceneLabel}
          onclick={() => update(() => ({ scene: earth ? 'sea' : 'earth' }))}
          ><Icon name={earth ? 'ship' : 'globe'} /></button
        >
        <button
          title={themeLabel}
          aria-label={themeLabel}
          onclick={() => update((s) => ({ night: !s.night }))}
          ><Icon name={$settings.night ? 'sun' : 'moon'} /></button
        >
      </div>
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
</div>
