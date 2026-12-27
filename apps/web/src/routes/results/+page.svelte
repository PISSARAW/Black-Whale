<script lang="ts">
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import SearchChoices from '$lib/search/SearchChoices.svelte'
  import { resultMeta } from '$lib/search/resultMeta'
  import Answer from '$lib/search/Answer.svelte'
  import ExternalSources from '$lib/search/ExternalSources.svelte'
  import SearchBox from '$lib/search/SearchBox.svelte'
  import { sections, tabs, type Section } from '$lib/search/sections'
  import { link, locale, t } from '$lib/i18n'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  import { recent, withRecent, clearRecent, remember, rememberSearch } from '$lib/search/recent'
  const response = $derived(withRecent(data.response, data.neutral ? [] : $recent))
  $effect(() => {
    if (data.selected) remember(data.selected.id)
    else rememberSearch(data.response)
  })
  const groupSize = $derived(response?.ambiguousCount ?? 0)
  const fr = $derived($locale === 'fr')
  const label = (tab: Section) => sections[tab][fr ? 1 : 0]
  function href(tab: Section, p = 1, neutral = data.neutral) {
    const origin: Record<string, string> = data.nav ? { nav: data.nav } : {}
    if (neutral) origin.neutral = '1'
    return $link('/results?' + new URLSearchParams({ q: data.query, tab, p: String(p), ...origin }))
  }
</script>

<svelte:head
  ><title>{fr ? 'Recherche' : 'Search'} · Explore Black Whale</title><meta
    name="robots"
    content="noindex"
  /></svelte:head
>
<div class="results" data-hatsu-pass>
  <SearchBox initial={data.query} />
  {#if $recent.length}
    <button class="forget" type="button" onclick={clearRecent}
      >{fr
        ? 'Effacer l’historique de recherche de cet onglet'
        : 'Clear search history for this tab'}</button
    >
  {/if}
  <nav aria-label={fr ? 'Catégories' : 'Categories'}>
    {#each tabs as tab (tab)}
      <a href={href(tab)} aria-current={data.section === tab ? 'page' : undefined}>{label(tab)}</a>
    {/each}
  </nav>
  {#if response}
    <h1>{data.query}</h1>
    {#if (response.contextUsed || response.historyUsed) && !data.selected}
      <p>
        {#if response.historyUsed}
          {fr
            ? 'Classement ajusté selon vos visites et recherches récentes.'
            : 'Ranked using your recent visits and searches.'}
        {:else}
          {fr ? 'Classement adapté à votre navigation.' : 'Ranked using your current view.'}
        {/if}
        <a
          href={$link(
            '/results?' + new URLSearchParams({ q: data.query, tab: data.section, neutral: '1' }),
          )}>{fr ? 'Ignorer le contexte' : 'Ignore context'}</a
        >
      </p>
    {/if}
    {#if data.selected}
      <p>
        {fr ? 'Sélection' : 'Selected'} · <strong>{data.selected.title}</strong> · {resultMeta(
          data.selected,
          $locale,
        )}
      </p>
      <a href={href(data.section, data.current, true)}
        >← {fr ? 'Revoir les choix' : 'Show all choices'}</a
      >
    {/if}
    {#if groupSize}
      <SearchChoices
        query={data.query}
        section={data.section}
        page={data.current}
        nav={data.nav}
        items={response.results.slice(0, groupSize)}
      />
    {/if}
    {#if data.assistant}<Answer result={data.assistant} />{/if}
    <RelatedTheories items={data.theories} />
    <ExternalSources resources={data.resources} />
    <p>
      <a
        href={$link(
          '/war?view=positions&q=' + encodeURIComponent(data.selected?.title ?? data.query),
        )}>{fr ? 'Chercher dans les déplacements' : 'Search movements'} →</a
      >
      ·
      <a
        href={$link(
          '/war?view=knowledge&q=' + encodeURIComponent(data.selected?.title ?? data.query),
        )}>{fr ? 'Chercher dans les témoignages' : 'Search observations'} →</a
      >
    </p>
    <p>
      {response.total ? $t.palette.site.count(response.total) : $t.palette.site.empty}
      {#if response.spoilerLimit !== null}
        · {fr ? 'Lecture limitée au chapitre' : 'Through chapter'} {response.spoilerLimit}{/if}
    </p>
    {#if groupSize && response.results.length > groupSize}<h2>
        {fr ? 'Autres résultats' : 'Other results'}
      </h2>{/if}
    {#each response.results.slice(groupSize) as item (item.id)}
      <article>
        <small>{resultMeta(item, $locale)}</small>
        <h2>
          <a href={$link(item.href)} onclick={() => remember(item.id)}
            >{item.title}{#if item.id.startsWith('place:earth:')}
              · {$locale === 'fr' ? 'Voir sur la carte' : 'View on map'} ↗{/if}</a
          >
        </h2>
        {#if item.excerpt}<p>{item.excerpt}</p>{/if}
      </article>
    {/each}
    <nav aria-label="Pagination">
      {#if !data.selected && data.current > 1}<a href={href(data.section, data.current - 1)}
          >← {fr ? 'Précédent' : 'Previous'}</a
        >{/if}
      {#if data.current * 20 < response.total}<a href={href(data.section, data.current + 1)}
          >{fr ? 'Suivant' : 'Next'} →</a
        >{/if}
    </nav>
  {:else}<h1>{fr ? 'Rechercher à bord' : 'Search aboard the Black Whale'}</h1>
    <p>
      {fr ? 'Posez une question ou choisissez un exemple.' : 'Ask a question or choose an example.'}
    </p>
    {#each fr ? ['Où était Kurapika au chapitre 360 ?', 'Que sait Kurapika ?', 'Que se passe-t-il au chapitre 383 ?'] : ['Where was Kurapika in chapter 360?', 'What does Kurapika know?', 'What happened in chapter 383?'] as example (example)}
      <p><a href={$link('/results?q=' + encodeURIComponent(example))}>{example} →</a></p>
    {/each}
  {/if}
  <p>
    <a href={$link('/archive-coverage')}
      >{fr ? 'Couverture et ressources externes' : 'Coverage and external resources'} →</a
    >
  </p>
</div>

<style>
  .forget {
    display: block;
    margin: 0.6rem 0 0 auto;
    border: 0;
    background: none;
    color: var(--text-secondary);
    cursor: pointer;
    font: inherit;
    font-size: 0.85rem;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .forget:hover,
  .forget:focus-visible {
    color: var(--accent-gold-bright);
  }
  .results {
    max-width: 54rem;
    margin: auto;
    padding: clamp(1.5rem, 5vw, 4rem) var(--page-gutter);
    overflow-wrap: anywhere;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1rem;
    margin: 1.5rem 0;
  }
  a {
    text-decoration: none;
    color: var(--text-primary);
  }
  nav a {
    font-size: 0.875rem;
    padding: 0.65rem 0;
    border-bottom: 2px solid transparent;
  }
  a:hover,
  a[aria-current] {
    color: var(--accent-gold-bright);
    border-color: currentColor;
  }
  article {
    border-top: 1px solid var(--line-default);
    padding: 1.25rem 0;
  }
  h1 {
    font:
      2rem Georgia,
      serif;
    margin: 0;
  }
  h2 {
    font-size: 1.17rem;
    margin: 0.35rem 0;
  }
  p {
    font-size: 0.93rem;
    color: var(--text-secondary);
    line-height: 1.6;
    margin: 0.25rem 0 1rem;
  }
  small {
    color: var(--accent-gold-bright);
  }
</style>
