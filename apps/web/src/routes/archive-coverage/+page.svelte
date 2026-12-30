<script lang="ts">
  import { page } from '$app/stores'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { locale, link } from '$lib/i18n'
  import type { PageData, Snapshot } from './$types'
  import { setCoverageView, type CoverageView } from './view'
  import Icon from './Icon.svelte'
  import Overview from './Overview.svelte'
  import ModelCoverage from './ModelCoverage.svelte'
  import SearchCoverage from './SearchCoverage.svelte'
  import './coverage.css'
  import '../section-header.css'

  let { data }: { data: PageData } = $props()
  const report = $derived(data.report)
  const view = $state<CoverageView>({
    chapter: null,
    cumulative: false,
    citations: false,
    missing: false,
    states: false,
    method: false,
    category: null,
    resources: true,
  })
  setCoverageView(view)
  export const snapshot: Snapshot<{ last: number; view: CoverageView }> = {
    capture: () => ({ last: report.last, view: $state.snapshot(view) }),
    restore(saved) {
      if (saved?.last === report.last) Object.assign(view, saved.view)
    },
  }
  $effect(() => {
    document.documentElement.lang = $locale
  })
  const fr = $derived($locale === 'fr')
  const heading = $derived(fr ? 'Couverture documentaire' : 'Archive coverage')
  const tabs = [
    { id: 'overview', fr: 'Aperçu', en: 'Overview' },
    { id: 'world', fr: 'World Model', en: 'World Model' },
    { id: 'index', fr: 'Index', en: 'Index' },
    { id: 'resources', fr: 'Ressources', en: 'Resources' },
  ] as const
  type Tab = (typeof tabs)[number]['id']
  const requested = $derived($page.url.searchParams.get('section'))
  const active = $derived(tabs.find((tab) => tab.id === requested)?.id ?? 'overview')
  const symbols = ['book', 'way', 'net', 'map'] as const

  function sectionLink(id: Tab) {
    const params = new SvelteURLSearchParams($page.url.search)
    if (id === 'overview') params.delete('section')
    else params.set('section', id)
    return $link('/archive-coverage') + (params.size ? '?' + params : '')
  }

  function navigate(event: KeyboardEvent, index: number) {
    const count = tabs.length
    const order: Record<string, number> = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }
    const next = order[event.key]
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const anchor = document.getElementById('coverage-' + tabs[next].id)
    anchor?.focus({ preventScroll: true })
    anchor?.click()
  }

  function editLimit() {
    const control = document.querySelector<HTMLElement>('.app-header .spoiler-filter summary')
    control?.focus()
    control?.click()
  }
</script>

<svelte:head><title>{heading} · Black Whale 01</title></svelte:head>

{#snippet guide()}
  <a class="chapter-guide" href={$link('/chapters')}>
    {fr ? 'Guide des chapitres' : 'Chapter guide'}
    <Icon name="up-right" />
  </a>
{/snippet}

<article class="coverage" aria-label={heading} data-hatsu-pass>
  <div class="coverage-shell">
    <div class="coverage-nav">
      <nav aria-label={heading} data-sveltekit-noscroll data-sveltekit-keepfocus>
        {#each tabs as tab, i (tab.id)}
          <a
            id="coverage-{tab.id}"
            href={sectionLink(tab.id)}
            aria-current={active === tab.id ? 'location' : undefined}
            onkeydown={(event) => navigate(event, i)}>{tab[$locale]}</a
          >
        {/each}
      </nav>
      {@render guide()}
    </div>

    {#if report.expected}
      <section class="overview" hidden={active !== 'overview'} aria-labelledby="coverage-overview">
        <Overview {report} worldHref={sectionLink('world')} />
      </section>
      <section hidden={active !== 'world'} aria-labelledby="coverage-world">
        {#if report.world}
          <ModelCoverage report={report.world} />
        {:else}
          <h2>
            {fr
              ? 'Aucune scène documentée dans cette période de lecture.'
              : 'No documented scenes in this reading range.'}
          </h2>
        {/if}
      </section>
      <section hidden={active !== 'index'} aria-labelledby="coverage-index">
        <SearchCoverage counts={report.counts} />
      </section>
    {:else if active !== 'resources'}
      <section aria-labelledby="coverage-{active}">
        <h2>
          {fr ? 'Aucun chapitre dans la période visible.' : 'No chapters in your reading range.'}
        </h2>
        <button type="button" class="edit-limit" onclick={editLimit}>
          {fr ? 'Modifier la limite de lecture' : 'Change reading limit'}
        </button>
      </section>
    {/if}

    <section hidden={active !== 'resources'} aria-labelledby="coverage-resources">
      <details class="resources" bind:open={view.resources}>
        <summary>
          <h2>
            {fr ? 'Ressources externes' : 'External resources'}
            <small>· {data.resources.length}</small>
          </h2>
          <Icon name="down" />
        </summary>
        <div class="resource-warning">
          <Icon name="hide" />
          <p>
            {fr
              ? 'Ces sites en anglais peuvent révéler la suite du manga, même si vous avez fixé une limite de lecture.'
              : 'These English-language sites may reveal later events regardless of your reading limit.'}
          </p>
        </div>
        <ul class="resource-list">
          {#each data.resources as item, i (item.url)}
            <li>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <Icon name={symbols[i] ?? 'book'} />
                <span><strong>{item.site}</strong><small>{item.title}</small></span>
                <Icon name="up-right" />
              </a>
            </li>
          {/each}
        </ul>
      </details>
    </section>
    <div class="mobile-guide">{@render guide()}</div>
    <footer>
      <a href={$link('/')}><Icon name="prev" />Explore Black Whale</a>
      <a href={$link('/about')}
        >{fr ? 'À propos et méthode' : 'About and method'}<Icon name="up-right" /></a
      >
    </footer>
  </div>
</article>
