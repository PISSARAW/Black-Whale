<script lang="ts">
  import Network from '$lib/war/network/Network.svelte'
  import Movements from '$lib/war/movements/Movements.svelte'
  import Desk from '$lib/war/desk/Desk.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { warPages } from '$lib/war/pages'
  import { collectionSchema } from '$lib/seo/schema'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link, locale } from '$lib/i18n'
  import { warTabs, warViews, type WarTab } from '$lib/war/tabs'
  import Knowledge from '$lib/war/knowledge/Knowledge.svelte'
  import Journal from './journal/Journal.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const panel = $derived(data.panel)
  const documentPage = $derived(warPages[panel.view])
  const heading = $derived(documentPage.title[$locale])
  const description = $derived(documentPage.description[$locale])
  const fr = $derived($locale === 'fr')
  const title = (tab: WarTab) => warTabs[tab][fr ? 1 : 0]
  function jump(view: WarTab, actor = '') {
    const params = new SvelteURLSearchParams({
      chapter: String(data.chapter),
      since: String(data.since),
    })
    if (actor) params.set('actor', actor)
    return $link(warPages[view].path + '?' + params)
  }
</script>

<Seo
  title={heading}
  {description}
  canonicalPath={documentPage.path}
  jsonLd={collectionSchema({
    name: heading,
    path: $link(documentPage.path),
    description,
    items:
      panel.view === 'council'
        ? panel.princes.map((prince) => ({
            name: prince.name,
            path: $link('/characters/' + prince.id),
          }))
        : undefined,
  })}
/>
{#snippet navigation()}
  <nav aria-label={fr ? 'Analyses' : 'Analysis'}>
    {#each warViews.filter((view) => panel.view !== 'recap' || view !== 'recap') as tab (tab)}
      <a href={jump(tab)} aria-current={tab === panel.view ? 'page' : undefined}>{title(tab)}</a>
    {/each}
    <a href={$link('/scenarios?chapter=' + data.chapter)}>{fr ? 'Scénarios' : 'Scenarios'}</a>
  </nav>
{/snippet}
{#if panel.view === 'positions'}
  {#key data}
    <Movements atlas={panel.positions} range={data} {fr}>{@render navigation()}</Movements>
  {/key}
{:else if panel.view === 'council'}
  {#key data.chapter}
    <panel.RoyalCouncil
      princes={panel.princes}
      chapter={data.chapter}
      max={data.max}
      since={data.since}
      {fr}
    />
  {/key}
{:else if panel.view === 'network'}
  {#key data}
    <Network graph={panel.graph} range={data} {fr}>{@render navigation()}</Network>
  {/key}
{:else if panel.view === 'cases'}
  <Desk files={panel.files} chapter={data.chapter} max={data.max} />
{:else if panel.view === 'recap'}
  {#key data}
    <Journal {panel} {fr} range={data}>{@render navigation()}</Journal>
  {/key}
{:else if panel.view === 'knowledge'}
  {#key data}
    <Knowledge data={panel.knowledge} range={data} {fr}>{@render navigation()}</Knowledge>
  {/key}
{/if}
