<script lang="ts">
  import { tick } from 'svelte'
  import { page } from '$app/state'
  import { panelTabs, type Panel, type WorkspaceKey } from './panels'
  import { locale } from '$lib/i18n'
  import { theoryLabel } from './labels'
  import './panel.css'

  let {
    reference,
    panel,
    filtered,
  }: {
    reference: WorkspaceKey
    panel: Panel
    filtered: boolean
  } = $props()
  const catalogue = $derived(reference === 'register')
  const tabs = $derived(panelTabs(reference))
  const heading = $derived(catalogue ? 'Catalogue' : 'Analysis and graph')
  // A filtered address without a fragment must also open on its results.
  $effect(() => {
    if (!catalogue || !filtered || page.url.hash || !page.url.search) return
    void tick().then(() => document.getElementById('results')?.scrollIntoView())
  })
</script>

<div class="edition-sections" id={reference === 'duel' ? undefined : reference}>
  <nav class="bw-pill" aria-label={$theoryLabel(heading)}>
    {#each tabs as tab (tab.id)}
      <a href={'#' + tab.id} aria-current={page.url.hash === '#' + tab.id ? 'location' : undefined}
        >{tab[$locale]}</a
      >
    {/each}
  </nav>
  {#each tabs as { id } (id)}
    <div class="bw-panel bw-detail" id={id === 'results' ? undefined : id}>
      {@render panel(id)}
    </div>
  {/each}
</div>

<style>
  .edition-sections {
    max-width: 1280px;
    margin-inline: auto;
    padding: 0 18px 48px;
    display: grid;
    gap: var(--gap);
    grid-template-columns: minmax(0, 1fr);
    scroll-margin-top: calc(var(--header-height) + 10px);
  }
  .edition-sections nav {
    width: fit-content;
    max-width: 100%;
    flex-wrap: wrap;
    height: auto;
    border-radius: 24px;
    justify-content: center;
  }
  .edition-sections nav a {
    padding: 8px 16px;
    font-weight: 600;
    min-height: 40px;
  }
  .edition-sections nav a[aria-current] {
    background: #d6e8ff;
    color: #0b4d9d;
  }
  .edition-sections .bw-detail {
    overflow: visible;
    overscroll-behavior: auto;
    min-width: 0;
  }
  .edition-sections .bw-detail,
  .edition-sections :global(#results),
  .edition-sections :global(#results article) {
    scroll-margin-top: calc(var(--header-height) + 12px);
  }
  .edition-sections .bw-detail:has(:global(.bw-analysis:empty)) {
    display: none;
  }
  .edition-sections :global(.bw-heading) {
    flex-wrap: wrap;
  }
  .edition-sections :global(.bw-analysis .picker) {
    min-width: 0;
  }
  .edition-sections :global(.bw-catalogue .filter-drawer) {
    min-width: 0;
  }
  .edition-sections :global(.bw-catalogue #results > header) {
    flex-wrap: wrap;
  }
  .edition-sections :global(.bw-discover .rail) {
    overscroll-behavior-inline: contain;
  }
  @media (max-width: 700px) {
    .edition-sections {
      padding-inline: 12px;
    }
    .edition-sections nav a {
      font-size: 13px;
      padding: 8px 12px;
    }
    .edition-sections :global(.bw-analysis form) {
      grid-template-columns: minmax(0, 1fr);
    }
    .edition-sections :global(.bw-catalogue .filter-drawer form) {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
