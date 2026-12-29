<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageData } from '../../mysteries/[slug]/$types'
  import type { Track } from './notebook'
  import { notebookPath } from './notebook'
  import Icon from './Icon.svelte'
  import ReadingArguments from './ReadingArguments.svelte'
  import EditorialReview from '../[slug]/EditorialReview.svelte'
  import AtomicHypotheses from '../[slug]/AtomicHypotheses.svelte'
  import EvidenceReview from '../[slug]/EvidenceReview.svelte'
  import ScoreHistory from '../ScoreHistory.svelte'
  import { favorites, toggleFavorite } from '../favorites'
  import './reading.css'

  let {
    data,
    active,
    reading,
    chapters,
  }: {
    data: PageData
    active: Track
    reading: NonNullable<PageData['reading']>
    chapters: Track['references']
  } = $props()
  const fr = $derived($locale === 'fr')
  const entry = $derived(reading.entry)
  const row = $derived(entry.current)
  const author = $derived(row.sources[0])
  const published = $derived(
    new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }),
  )
  const refs = $derived(reading.references)
  const groups = $derived([
    {
      title: fr ? 'Chapitres' : 'Chapters',
      links: chapters.map(({ number, href }) => ({ path: href, label: 'Ch. ' + number })),
    },
    { title: fr ? 'Scènes' : 'Scenes', links: refs?.events },
    { title: fr ? 'Personnages' : 'Characters', links: refs?.characters },
    { title: fr ? 'Capacités de Nen' : 'Nen abilities', links: refs?.abilities },
  ])
  const timeline = $derived(reading.comparison?.timeline ?? [])
  const related = $derived(reading.comparison?.alternatives ?? [])
  function localReference(path: string) {
    const target = data.cards.find((card) => card.path === path)
    return $link(target ? notebookPath(data, [target.id], true) : path + data.suffix)
  }
</script>

<div class="reader-title">
  <h1 id="reader-start">{row.title[$locale]}</h1>
  <button
    class="bw-small"
    aria-label={(fr ? 'Favori · ' : 'Favorite · ') + row.title[$locale]}
    aria-pressed={$favorites.includes(entry.id)}
    onclick={() => toggleFavorite(entry.id)}
  >
    <Icon name="bookmark" filled={$favorites.includes(entry.id)} size={18} />
  </button>
</div>
<div class="byline">
  <a href={$link(active.profile + data.suffix)}><bdi>{author.author}</bdi></a>
  <span>· {author.platform}</span>
  <time datetime={author.published}>· {published.format(new Date(author.published))}</time>
</div>
<p class="lead">{row.summary[$locale]}</p>

{#if row.sourceArguments?.length || row.redditReview}
  <ReadingArguments {row} chapter={data.chapter} />
{/if}
{#if reading.editorialReview}
  <EditorialReview review={reading.editorialReview} {fr} />
{/if}
{#if reading.atomicHypotheses.length}
  <AtomicHypotheses
    reader
    points={reading.atomicHypotheses}
    ratings={entry.assessment.credibility?.ratings}
    {fr}
    chapterHref={localReference}
  />
{/if}
<section aria-labelledby="reader-evidence">
  <h2 id="reader-evidence">{fr ? 'Les indices du manga' : 'Manga evidence'}</h2>
  <EvidenceReview {entry} suffix={data.suffix} />
</section>
<section aria-labelledby="reader-sources">
  <h2 id="reader-sources">{fr ? 'Sources et références' : 'Sources and references'}</h2>
  <p class="origin">
    {fr
      ? 'Les publications externes peuvent contenir des spoilers.'
      : 'External publications may contain spoilers.'}
  </p>
  {#each row.sources as item (item.url)}
    <div class="source">
      <a href={item.url} rel="noreferrer" target="_blank"
        ><bdi>{item.originalTitle ?? (fr ? 'Publication originale' : 'Original post')}</bdi> ↗</a
      >
      <div class="byline">
        <bdi>{item.author}</bdi> · {item.platform} · {published.format(new Date(item.published))}
      </div>
      {#if item.credit}<p>{item.credit[$locale]}</p>{/if}
    </div>
  {/each}
  {#if entry.id === 'bw-133'}
    <a
      href="https://www.reddit.com/r/HunterXHunter/comments/6jzwyo/theory_the_true_face_of_pariston_the_kurta_clan/"
      target="_blank"
      rel="noreferrer"
    >
      {fr ? 'Théorie Reddit citée par HiNoMe' : 'Reddit theory cited by HiNoMe'} ↗
    </a>
  {/if}
  {#each groups as group (group.title)}
    {#if group.links?.length}
      <div class="reader-links">
        <strong>{group.title}</strong>
        {#each group.links as ref (ref.path)}<a href={$link(ref.path + data.suffix)}>{ref.label}</a
          >{/each}
      </div>
    {/if}
  {/each}
  {#if timeline.length > 1}
    <details>
      <summary>{fr ? 'Chronologie des publications' : 'Publication timeline'}</summary>
      {#each timeline as post (post.url)}
        <p>
          {post.published} · <bdi>{post.author}</bdi> ·
          <a href={post.url} target="_blank" rel="noreferrer">{post.label[$locale]} ↗</a>
        </p>
      {/each}
    </details>
  {/if}
  <details>
    <summary>{fr ? 'Évolution du score' : 'Score history'}</summary>
    <ScoreHistory history={entry.history} chapter={data.chapter} assessment={entry.assessment} />
  </details>
  {#if related.length}
    <details>
      <summary>{fr ? 'Autres interprétations' : 'Other interpretations'}</summary>
      {#each related as other (other.id)}
        <p>
          <a href={localReference(other.path)}>{other.title[$locale]}</a> ·
          <bdi>{other.source.author}</bdi>
        </p>
      {/each}
    </details>
  {/if}
  <div class="reader-end">
    <a href={$link(active.path + data.suffix)}
      >{fr ? 'Fiche et discussions' : 'Theory page and discussions'} ↗</a
    >
    <a href="#reader-start">{fr ? 'Haut de page' : 'Back to top'} ↑</a>
  </div>
</section>
