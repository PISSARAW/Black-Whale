<script lang="ts">
  import { page } from '$app/state'
  import { afterNavigate, replaceState } from '$app/navigation'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { catalogue } from './indexer'
  import ReadingRegister from './ReadingRegister.svelte'
  import Explorer from './Explorer.svelte'
  import Archive, { isRegisterSection } from './Archive.svelte'
  import Icon from './Icon.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const lib = $derived(catalogue($locale === 'fr', data.limit))
  let dialog = $state<HTMLDialogElement>()
  let section = $state('')
  const inRegister = $derived(
    isRegisterSection(section) || (data.limit !== null && /^chapter-ref-\d+$/.test(section)),
  )

  function syncSection() {
    section = window.location.hash.slice(1)
  }
  afterNavigate(syncSection)

  function closeRegister() {
    dialog?.close()
    replaceState('#sources', page.state)
    syncSection()
  }

  // Keep the published section links usable without rendering a second page below the scene.
  $effect(() => {
    if (!dialog || !inRegister) return
    if (!dialog.open) dialog.showModal()
    const target = dialog.querySelector<HTMLElement>('#' + section)
    if (target instanceof HTMLDetailsElement) target.open = true
    target?.scrollIntoView({ block: 'start' })
  })
</script>

<svelte:window onhashchange={syncSection} />

<Seo
  title={$t.tourSources.seoTitle}
  description={$t.tourSources.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
    { name: $t.tourSources.breadcrumb, path: $link('/tour/sources') },
  ])}
/>

{#key lib}
  {#if lib.rows.length}
    <Explorer {lib} fr={$locale === 'fr'} chapters={data.chapters} />
  {:else}
    <p class="p-8 text-center" role="status">
      {$locale === 'fr'
        ? 'Aucune source disponible à ce chapitre.'
        : 'No sources available at this chapter.'}
    </p>
  {/if}
{/key}
{#if inRegister}
  <dialog bind:this={dialog} oncancel={closeRegister} aria-labelledby="register-title">
    <div class="bar">
      <h2 id="register-title">{$locale === 'fr' ? 'Registre complet' : 'Full register'}</h2>
      <button onclick={closeRegister} aria-label={$locale === 'fr' ? 'Fermer' : 'Close'}>
        <Icon name="close" />
      </button>
    </div>
    <div class="register-body">
      {#if data.limit === null}<Archive />{:else}<ReadingRegister
          {lib}
          fr={$locale === 'fr'}
        />{/if}
    </div>
  </dialog>
{/if}

<style>
  :global(html:has(dialog[aria-labelledby='register-title'][open])) {
    overflow: hidden;
  }
  dialog {
    margin: auto;
    width: min(1120px, 96vw);
    max-height: 92dvh;
    padding: 0;
    color: #f6f2e9;
    background: #101820;
    border: 1px solid #ffffff29;
    border-radius: 14px;
    overflow: hidden;
  }
  dialog::backdrop {
    background: #03080dc9;
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 56px;
    padding: 0 12px 0 22px;
    border-bottom: 1px solid #ffffff24;
  }
  h2 {
    font:
      20px Georgia,
      serif;
  }
  button {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    cursor: pointer;
    border-radius: 8px;
  }
  button:hover {
    background: #ffffff10;
  }
  .register-body {
    max-height: calc(92dvh - 60px);
    overflow: auto;
    overscroll-behavior: contain;
    scroll-padding-top: 12px;
  }
</style>
