<script lang="ts">
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link, locale } from '$lib/i18n'
  import { cinemaCopy } from './copy'
  import { poster, titleFor, type Entry } from './browse'
  import { chapterTime } from './youtube'
  import { cinemaSession } from './session.svelte'
  import { resumeAt } from './library'
  import Save from './Save.svelte'
  import Icon from './Icon.svelte'

  let {
    entry,
    list,
    popular = false,
    continuing = false,
  }: { entry: Entry; list?: string; popular?: boolean; continuing?: boolean } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const title = $derived(titleFor(entry, $locale))
  const position = $derived(resumeAt(library.data.progress[entry.key], entry.source, entry.seconds))
  const url = $derived.by(() => {
    const params = new SvelteURLSearchParams()
    if (list) params.set('list', list)
    if (position) params.set('t', String(position))
    return '/cinema/' + entry.key + (params.size ? '?' + params : '') + (position ? '#watch' : '')
  })
  const info = $derived.by(() => {
    if (!entry.film.chapters) return entry.film.copy[$locale].genre
    const [first, last] = entry.film.chapters
    const range = first === last ? first : first + '–' + last
    return (fr ? 'Chap. ' : 'Ch. ') + range
  })
</script>

<article class="movie" data-entry={entry.key}>
  <a class="movie-link" href={$link(url)}>
    <div class="movie-image">
      <img src={poster(entry)} alt="" width="640" height="360" loading="lazy" decoding="async" />
      {#if entry.seconds}
        <span class="time">{chapterTime(entry.seconds)}</span>
        {#if position}<progress
            aria-label={fr ? 'Progression' : 'Watch progress'}
            max={entry.seconds}
            value={position}
          ></progress>{/if}
      {/if}
    </div>
    <div class="description">
      <h3>{title}</h3>
      <p class="info">
        {#if position}{fr ? 'Reprendre à' : 'Resume at'} {chapterTime(position)}
        {:else if popular && entry.views != null}{entry.views.toLocaleString($locale)}
          {fr ? 'vues' : 'views'} · YouTube
        {:else if entry.status === 'project'}{cinemaCopy[$locale].project}
        {:else if entry.status === 'trailer' && !entry.extra}{cinemaCopy[$locale].trailer} · {info}
        {:else}{info}{/if}
      </p>
    </div>
  </a>
  {#if entry.seconds}<div class="save"><Save {entry} compact /></div>{/if}
  {#if continuing}
    <button
      class="remove"
      aria-label={(fr ? 'Retirer de la reprise' : 'Remove from continue watching') + ' · ' + title}
      onclick={() =>
        library.change({ type: 'progress', key: entry.key, source: entry.source, at: 0 })}
      ><Icon name="close" size={16} /></button
    >
  {/if}
</article>

<style>
  .movie {
    position: relative;
    min-width: 0;
    container-type: inline-size;
    color: var(--cinema-paper);
  }
  .movie-link {
    display: block;
    color: inherit;
    text-decoration: none;
  }
  .movie-image {
    position: relative;
    overflow: hidden;
    aspect-ratio: 16/9;
    border-radius: 3px;
    background: #15161a;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .movie-image::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px solid #f4e3ce22;
    border-radius: inherit;
  }
  .movie:hover .movie-image::after,
  .movie:focus-within .movie-image::after {
    border-color: var(--cinema-gold);
  }
  .movie:hover h3 {
    color: var(--cinema-gold);
  }
  .save {
    position: absolute;
    inset: calc(56.25cqw + 3px) -6px auto auto;
  }
  .remove {
    position: absolute;
    top: 0.48rem;
    left: 0.48rem;
    right: auto;
    background: #100e0edf;
    color: white;
    padding: 0.45rem;
    border-radius: 50%;
  }
  .time {
    position: absolute;
    right: 0.5rem;
    bottom: 0.45rem;
    background: #090807e8;
    color: #fff;
    padding: 0.13rem 0.38rem;
    font-size: 0.78rem;
    font-weight: 650;
    border-radius: 0.23rem;
    font-variant-numeric: tabular-nums;
  }
  progress {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 4px;
    accent-color: var(--cinema-gold);
  }
  progress::-webkit-progress-bar {
    background: #ffffff3d;
  }
  progress::-webkit-progress-value {
    background: var(--cinema-gold);
  }
  .description {
    padding: 0.8rem 1.8rem 0 0;
  }
  .movie h3 {
    font: 630 1.05rem/1.38 var(--font-sans, sans-serif);
    text-wrap: pretty;
    margin: 0;
  }
  .info {
    color: var(--cinema-muted);
    font-size: 0.8rem;
    margin-top: 0.32rem;
    line-height: 1.4;
  }
  @media (max-width: 620px) {
    .movie h3 {
      font-size: 0.92rem;
    }
    .description {
      padding-top: 0.55rem;
    }
    .info {
      font-size: 0.73rem;
    }
    .time {
      font-size: 0.7rem;
    }
    .save {
      top: 56.25cqw;
      right: -7px;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    img {
      transition: transform 0.24s;
    }
    .movie-link:hover img {
      transform: scale(1.035);
    }
  }
</style>
