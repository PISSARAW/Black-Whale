<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { FILMS, filmPath } from './catalog'
  import { cinemaCopy } from './copy'

  let { slug, character }: { slug?: string; character?: string } = $props()
  let copy = $derived(cinemaCopy[$locale])
  let chapterLimit = $derived($page.data.spoilerFilter?.limit ?? null)
  let films = $derived(
    FILMS.filter((film) => {
      if (chapterLimit !== null && (!film.chapters || film.chapters[1] > chapterLimit)) return false
      return film.slug === slug || film.cast.some(({ id }) => id === character)
    }),
  )
</script>

{#if films.length}
  <aside class="cinema-recommendations" aria-label={copy.recommendation}>
    <p>{copy.recommendation}</p>
    <ul>
      {#each films as film (film.slug)}
        <li>
          <a href={$link(filmPath(film))}
            >{film.copy[$locale].title} <span aria-hidden="true">↗</span></a
          >
        </li>
      {/each}
    </ul>
  </aside>
{/if}

<style>
  .cinema-recommendations {
    margin-block: 1.15rem;
    padding: 0.65rem 0.85rem;
    border-left: 2px solid var(--accent-gold);
    background: #d7ad7510;
    color: var(--text-secondary);
  }
  p {
    margin: 0 0 0.35rem;
    font-size: 0.8rem;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }
  a {
    color: var(--accent-gold);
    text-underline-offset: 0.25em;
  }
</style>
