<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { PageData } from './$types'
  let { videos, suffix }: { videos: PageData['videos']; suffix: string } = $props()
  const fr = $derived($locale === 'fr')
  const countries = $derived(new Intl.DisplayNames([$locale], { type: 'region' }))
  const languages = $derived(new Intl.DisplayNames([$locale], { type: 'language' }))
  const continents = [
    { fr: 'Afrique', en: 'Africa', codes: ['EG', 'MA'] },
    { fr: 'Amérique du Nord', en: 'North America', codes: ['US', 'CA'] },
    { fr: 'Amérique du Sud', en: 'South America', codes: ['BR', 'CL'] },
    { fr: 'Asie', en: 'Asia', codes: ['JP', 'KR', 'TW', 'VN', 'TH'] },
    { fr: 'Europe', en: 'Europe', codes: ['AT', 'NL'] },
    { fr: 'Océanie', en: 'Oceania', codes: ['AU'] },
  ]
  let region = $state('')
  let query = $state('')
  const terms = $derived(foldSearch(query).split(' '))
  const matches = $derived(
    videos.filter((v) => {
      const continent = continents.find((c) => c.en === region)
      if (continent && !continent.codes.includes(v.country)) return false
      const text = foldSearch(
        [
          v.author,
          v.originalTitle,
          v.label.fr,
          v.label.en,
          countries.of(v.country),
          languages.of(v.language),
        ].join(' '),
      )
      return terms.every((t) => text.includes(t))
    }),
  )
</script>

{#if videos.length}
  <details id="international" open>
    <summary
      >{fr ? 'Vidéos du monde' : 'Videos worldwide'} · {new Set(videos.map((v) => v.author)).size}
      {fr ? 'chaînes' : 'channels'} · {videos.length}
      {fr ? 'vidéos' : 'videos'}</summary
    >
    <p>
      {fr
        ? 'Sélection par date de publication, d’après les titres, descriptions et repères fournis par les chaînes. Le pays indiqué est celui de la chaîne. Les vidéos externes peuvent dévoiler la suite.'
        : 'Sorted by publication date using channel titles, descriptions and timestamps. Countries refer to channels. External videos may contain spoilers.'}
    </p>
    <label
      >{fr ? 'Créateur, sujet, langue ou pays' : 'Creator, topic, language or country'}<input
        type="search"
        bind:value={query}
      /></label
    >
    <select aria-label="Continent" bind:value={region}>
      <option value="">{fr ? 'Tous les continents' : 'All continents'}</option>
      {#each continents as c (c.en)}
        {#if videos.some((v) => c.codes.includes(v.country))}<option value={c.en}
            >{c[$locale]}</option
          >{/if}
      {/each}
    </select>
    <span aria-live="polite">{matches.length} / {videos.length}</span>
    {#each matches as v (v.id)}
      <article>
        <small
          >{v.published} · {countries.of(v.country)} · {languages.of(v.language)} · Ch. {v.chapter}</small
        >
        <a href={v.channel} rel="noreferrer"><bdi>{v.author}</bdi></a>
        <h3>{v.label[$locale]}</h3>
        <a href={v.url} rel="noreferrer"
          ><bdi lang={v.language}>{v.originalTitle}</bdi> {v.time ?? ''} ↗</a
        >
        {#each v.references as ref (ref.id)}
          <p><a href={$link(ref.path + suffix)}>{ref.title[$locale]} →</a></p>
        {/each}
      </article>
    {:else}<p>{fr ? 'Aucune vidéo trouvée.' : 'No videos found.'}</p>
    {/each}
  </details>
{/if}

<style>
  article {
    border-top: 1px solid var(--edge);
    margin: 18px 0;
    padding: 16px 0 0;
  }
  article small {
    display: block;
    margin-bottom: 5px;
  }
  select {
    margin: 10px 0;
  }
  label {
    display: grid;
    gap: 6px;
  }
  details {
    margin: 1rem 0;
    padding: 1rem;
    border: 1px solid var(--line-subtle);
    border-radius: 0.6rem;
    background: var(--surface-void);
  }
  summary {
    color: var(--accent-gold-bright);
    font-family: var(--font-display);
    font-size: 1.2rem;
  }
  select {
    background: var(--surface-void);
    color: inherit;
    font: inherit;
    border: 1px solid var(--text-muted);
    border-radius: 0.5rem;
    padding: 0.5rem;
    margin-right: 0.75rem;
    max-width: 100%;
  }
  h3 {
    margin: 0.5rem 0;
  }
</style>
