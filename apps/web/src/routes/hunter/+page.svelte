<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import { locale } from '$lib/i18n'
  import { favorites } from '../theories/favorites'
  import type { PageData } from './$types'
  import type { Action, Profile, Run } from './account'
  import Access from './Access.svelte'
  import Dashboard from './Dashboard.svelte'
  import Notebook from '$lib/earth/bridge/Notebook.svelte'
  import Icon from './Icon.svelte'
  import './hunter.css'

  export let data: PageData
  let profile: Profile | null = null
  let issued = ''
  let message = ''
  let invalidKey = false
  let busy = false
  let ready = false
  $: fr = $locale === 'fr'
  $: view = $page.url.hash
  let space: HTMLDivElement
  async function showSection() {
    message = ''
    invalidKey = false
    await tick()
    space?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function sectionChanged() {
    if (['', '#profile', '#sync', '#earth-book', '#account'].includes(location.hash)) {
      void showSection()
    }
  }

  $: limit = data.spoilerFilter.limit
  $: mastery = data.playable.fighters === null
  onMount(() => {
    void run('read')
    window.addEventListener('hashchange', sectionChanged)
    return () => window.removeEventListener('hashchange', sectionChanged)
  })

  function failure(status: number) {
    if (status === 409)
      return fr
        ? 'Compte modifié. Actualise avant de continuer.'
        : 'Account changed. Refresh before continuing.'
    if (status === 401)
      return fr ? 'Clé incorrecte ou session expirée.' : 'Invalid key or expired session.'
    if (status === 429) return fr ? 'Réessaie dans une minute.' : 'Try again in one minute.'
    return fr
      ? 'Opération impossible. Vérifie les informations et réessaie.'
      : 'Could not complete this action. Check the details and retry.'
  }

  function payload(action: Action, credential?: string) {
    const version = { id: profile?.id, revision: profile?.revision }
    if (action === 'save') return { action, ...version, favorites: $favorites }
    if (action === 'create') return { action, alias: credential }
    return { action, ...version, key: credential }
  }

  async function afterAction(action: Action) {
    if (action === 'read') return
    if (action === 'save') {
      message = fr ? 'Sauvegarde effectuée.' : 'Backup saved.'
      return
    }
    if (action === 'logout' || action === 'delete') {
      await goto($page.url.pathname, { replaceState: true })
    }
    await showSection()
  }

  const run: Run = async (action, credential) => {
    if (busy) return
    busy = true
    message = ''
    invalidKey = false
    try {
      const response = await fetch(
        '/hunter/session',
        action === 'read'
          ? { cache: 'no-store' }
          : {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(payload(action, credential)),
            },
      )
      if (!response.ok) {
        invalidKey = action === 'login' && response.status === 401
        if (!invalidKey) message = failure(response.status)
        return
      }
      const result = await response.json()
      profile = result.profile
      issued = result.key ?? ''
      ready = true
      await afterAction(action)
    } catch {
      message = failure(0)
    } finally {
      busy = false
    }
  }
</script>

<svelte:head>
  <title>Hunter ID · Explore Black Whale</title>
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>

<div class="hunter-space" tabindex="-1" bind:this={space}>
  {#if profile && !issued}
    {#key profile.id}
      <Dashboard
        {profile}
        {fr}
        {view}
        {limit}
        {mastery}
        chapters={data.spoilerFilter.chapters}
        labels={data.earthLabels}
        {run}
        {busy}
        bind:message
      />
    {/key}
  {:else if !issued && view === '#earth-book'}
    <div class="guest-book">
      <a href="#profile"><Icon name="back" /> Hunter ID</a>
      <h1>{fr ? 'Mon carnet' : 'My notebook'}</h1>
      {#key data.earthLabels}<Notebook {fr} labels={data.earthLabels} />{/key}
    </div>
  {:else}
    <Access
      {fr}
      {mastery}
      {run}
      {busy}
      {ready}
      bind:message
      bind:invalidKey
      {issued}
      onSaved={() => {
        issued = ''
        void showSection()
      }}
    />
  {/if}
</div>

<style>
  .guest-book {
    max-width: 46rem;
    padding: 2rem var(--page-gutter) 4rem;
    margin: auto;
  }
  .guest-book a {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 44px;
    color: var(--sky);
  }
  h1 {
    margin: 1.25rem 0;
  }
</style>
