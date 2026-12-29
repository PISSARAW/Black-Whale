<script lang="ts">
  import { onMount, setContext, untrack } from 'svelte'
  import { page } from '$app/stores'
  import { goto, preloadData } from '$app/navigation'
  import { locale, t } from '$lib/i18n'
  import type { Registry, Profile } from './directory'
  import { DirectoryState, directoryContext } from './directoryState.svelte'
  import Toolbar from './Toolbar.svelte'
  import Sidebar from './Sidebar.svelte'
  import Listing from './Listing.svelte'
  import Dossier from './Dossier.svelte'
  import CharacterAnswers from './CharacterAnswers.svelte'
  import Icon from './Icon.svelte'
  import './styles/directory.css'
  import './styles/profile.css'
  import './styles/compact.css'
  import './styles/controls.css'
  import './styles/sections.css'
  import './styles/compact-sections.css'
  import './styles/site.css'

  let {
    directory,
    profile,
    direct = false,
  }: { directory: Registry; profile: Profile | null; direct?: boolean } = $props()
  const state = setContext(
    directoryContext,
    new DirectoryState(
      () => ({
        directory,
        id: profile?.character.id ?? '',
        lang: $locale,
        dictionary: $page.data.localizedContent,
      }),
      untrack(() => $page.url),
      untrack(() => direct),
    ),
  )
  const faq = $derived(
    !direct && ($page.url.hash === '#character-answers' || $page.url.hash.startsWith('#answer-')),
  )
  let route = ''
  let previewRoute = ''
  const previous = $derived(state.results[state.index - 1])
  const next = $derived(state.index < 0 ? undefined : state.results[state.index + 1])
  onMount(() => {
    state.restore()
    const form = document.querySelector<HTMLFormElement>('.app-header .spoiler-filter form')
    function setReturn(event: FormDataEvent) {
      event.formData.set('redirectTo', state.readingReturn(event.formData, $page.url))
    }
    form?.addEventListener('formdata', setReturn)
    return () => form?.removeEventListener('formdata', setReturn)
  })
  $effect(() => state.persist())
  $effect(() => {
    const { searchParams, hash, pathname, search } = $page.url
    const id = state.id
    untrack(() => {
      if (route !== pathname + search) {
        route = pathname + search
        if (route === previewRoute) {
          previewRoute = ''
          return
        }
        state.readSearch(searchParams)
        state.detail = direct || !!hash
        state.followList = !direct && state.index < 0
        if (id) state.visit()
      } else if (!direct) state.detail = !!hash
      state.popup = ''
      state.drawer = false
    })
  })
  // Only the two-pane layout needs a live preview. Keep the search field
  // focused and discard responses for results the reader has already passed.
  $effect(() => {
    if (!state.followList || state.detail || faq || !matchMedia('(min-width: 615px)').matches)
      return
    const first = state.rows[0]?.id
    if (!first || first === state.id) return
    const url = new URL(state.href(direct ? first : undefined), $page.url)
    if (!direct) url.searchParams.set('preview', first)
    const href = url.pathname + url.search
    let cancelled = false
    const timer = setTimeout(async () => {
      const result = await preloadData(href)
      if (cancelled || result.type !== 'loaded' || result.status !== 200) return
      previewRoute = href
      await goto(href, { replaceState: true, noScroll: true, keepFocus: true })
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  })
  function closeOutside(event: Event) {
    const el = event.target
    if (el instanceof Element && !el.closest('.bw-pop,[aria-controls^="bw-"],.bw-search'))
      state.popup = ''
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    if (state.drawer || state.popup) {
      const key = state.drawer ? 'navigation' : state.popup
      state.drawer = false
      state.popup = ''
      document.querySelector<HTMLElement>('[aria-controls="bw-' + key + '"]')?.focus()
    }
  }
</script>

<svelte:window onpointerdown={closeOutside} onkeydown={escape} />
<div id="bw-people" class:bw-night={state.night}>
  <Toolbar />
  <div class="bw-layout" class:bw-detail={state.detail} class:bw-slim={state.slim}>
    <Sidebar {faq} />
    <Listing {faq} />
    <div class="bw-mobileguide">
      <a class="bw-textbtn" href={state.href()}><Icon name="back" />{$t.nav.characters}</a>
      <span>
        {#if previous}<a
            class="bw-circle"
            href={state.href(previous.id)}
            aria-label={state.fr ? 'Personnage précédent' : 'Previous character'}
            ><Icon name="left" /></a
          >{/if}
        {#if next}<a
            class="bw-circle"
            href={state.href(next.id)}
            aria-label={state.fr ? 'Personnage suivant' : 'Next character'}><Icon name="right" /></a
          >{/if}
      </span>
    </div>
    <div class="bw-panel bw-profile">
      {#if !direct}
        <div class="bw-faq" hidden={!faq}>
          <a class="bw-textbtn" href={state.href()}><Icon name="back" />{$t.nav.characters}</a>
          <CharacterAnswers answers={directory.answers} limit={state.limit} />
        </div>
      {/if}
      {#if !faq}
        {#if profile && (direct || state.results.length)}
          {#key profile.character.id}<Dossier {profile} {direct} />{/key}
        {:else}
          <div class="bw-empty"><Icon name="users" />{$t.registry.noIntelligence}</div>
        {/if}
      {/if}
    </div>
  </div>
</div>
