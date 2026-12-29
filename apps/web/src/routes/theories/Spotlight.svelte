<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { showSurprise } from '$lib/components/interludes/loading'
  import { passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import type { PageData } from './$types'
  let {
    data,
    showDossiers,
    browse = false,
  }: { data: PageData; showDossiers: boolean; browse?: boolean } = $props()
  const fr = $derived($locale === 'fr')
  const home = $derived(
    !data.query &&
      !Object.keys(data.filters).length &&
      data.page === 1 &&
      data.sort === 'recent' &&
      data.view === 'grid',
  )
  const groups = $derived(
    home
      ? data.mysteries
      : data.mysteries
          .filter((m) => m.hits)
          .sort((a, b) => b.hits - a.hits)
          .slice(0, 1),
  )
  const labels = {
    discussion: ['Discussions sur X', 'Discussed on X'],
    up: ['En hausse', 'Rising'],
    down: ['En baisse', 'Falling'],
    refuted: ['Réfutées', 'Refuted'],
    confirmed: ['Confirmées', 'Confirmed'],
    video: ['Sur YouTube', 'On YouTube'],
    transcript: ['Avec transcription', 'With transcripts'],
  }
  function href(path: string) {
    return $link(path + '?chapter=' + data.chapter)
  }
</script>

{#if (home && showDossiers) || (data.query && groups.length)}
  <header>
    <h2>
      {home
        ? fr
          ? 'Grands mystères'
          : 'Major mysteries'
        : fr
          ? 'Dossier associé'
          : 'Related mystery'}
    </h2>
    <a href={href('/mysteries')}>{fr ? 'Tous les dossiers' : 'All mysteries'} →</a>
  </header>
  <div class="rail">
    {#each groups as m (m.slug)}
      {@const photo = passengerPhoto(m.actor)}
      <a class="case" href={href(m.path)}>
        {#if photo && !isApproximatePortrait(m.actor)}<img
            src={photo}
            alt=""
            width="90"
            height="120"
          />{/if}
        <span><small>{m.count} {fr ? 'théories' : 'theories'}</small>{m.question[$locale]}</span>
      </a>
    {/each}
  </div>
{/if}
{#if (browse || home) && data.comparisons.length}
  <header>
    <h2>{fr ? 'Théories à comparer' : 'Theory comparisons'}</h2>
    <a href={href('/theories/arena')}
      >{fr
        ? 'Arène des théories →'
        : (data.localizedContent?.['Theory Arena →'] ?? 'Theory Arena →')}</a
    >
  </header>
  <div class="rail">
    {#each data.comparisons as item (item.slug)}
      <a class="case" href={$link(item.path + (data.historical ? '?chapter=' + data.chapter : ''))}
        >{item[$locale]}</a
      >
    {/each}
  </div>
{/if}
{#if (browse || home) && data.picks.length}
  <header><h2>{fr ? 'À découvrir' : 'Spotlight'}</h2></header>
  <div class="rail">
    {#each data.picks as pick (pick.key)}
      <div class="pick">
        <small>{labels[pick.key][fr ? 0 : 1]}</small>
        <a href={href(pick.path)}>{pick.title[$locale]}</a>
        <a
          class="more"
          href={$link('/theories?chapter=' + data.chapter + '&' + pick.params + '#results')}
          aria-label={(fr ? 'Tout voir · ' : 'See all · ') + labels[pick.key][fr ? 0 : 1]}
          >{fr ? 'Tout voir' : 'See all'} →</a
        >
      </div>
    {/each}
  </div>
{/if}
{#if data.surprise}
  <header>
    <h2>{browse ? (fr ? 'Au hasard' : 'At random') : 'Catalogue'}</h2>
    <a href={href(data.surprise)} onclick={showSurprise}>{fr ? 'Surprenez-moi' : 'Surprise me'} ↗</a
    >
  </header>
{:else if browse && !data.comparisons.length && !data.picks.length && !(data.query && groups.length)}
  <p>{fr ? 'Aucune suggestion à ce chapitre.' : 'No suggestions at this chapter.'}</p>
  <a href="#results">{fr ? 'Retour au catalogue' : 'Back to catalogue'}</a>
{/if}

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7rem;
    flex-wrap: wrap;
    margin: 1.55rem 0 0.75rem;
  }
  h2 {
    font: 1.6rem/1.2 var(--font-display);
    margin: 0;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
  header a,
  .more {
    font-size: 0.88rem;
    color: var(--accent-gold-bright);
  }
  .rail {
    display: flex;
    gap: 0.85rem;
    overflow-x: auto;
    padding: 0.25rem 0.25rem 0.8rem;
    scroll-snap-type: x proximity;
    scrollbar-color: #89744b transparent;
    scrollbar-width: thin;
  }
  .case,
  .pick {
    position: relative;
    isolation: isolate;
    box-sizing: border-box;
    flex: 0 0 min(87%, 19rem);
    border-radius: 0.7rem;
    border: 1px solid var(--line-subtle);
    scroll-snap-align: start;
    overflow: hidden;
    padding: 1rem;
  }
  .case {
    background: linear-gradient(115deg, #182830, #11191c);
    font: 1.19rem/1.25 var(--font-display);
    min-height: 8rem;
  }
  .case:nth-child(3n + 2) {
    background: linear-gradient(115deg, #302619, #16150e);
  }
  .case:nth-child(3n) {
    background: linear-gradient(115deg, #262338, #14151f);
  }
  img {
    position: absolute;
    inset-inline-end: 0;
    top: 0;
    height: 100%;
    width: 40%;
    object-fit: cover;
    mask-image: linear-gradient(to left, black, transparent 85%);
    z-index: -1;
    opacity: 0.85;
  }
  :global([dir='rtl']) img {
    mask-image: linear-gradient(to right, black, transparent 85%);
  }
  span {
    display: block;
    max-width: 69%;
  }
  small {
    display: block;
    color: var(--accent-gold-bright);
    font: 600 0.75rem/1.4 monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 0.5rem;
  }
  .pick {
    display: flex;
    flex-direction: column;
    line-height: 1.35;
  }
  .more {
    margin-top: auto;
    padding-top: 0.7rem;
  }
</style>
