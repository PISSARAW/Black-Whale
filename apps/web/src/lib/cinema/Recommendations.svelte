<script lang="ts">
  import SocialPicks from '$lib/components/SocialPicks.svelte'
  import type { SocialPick } from './social'
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { readableFilms, filmPath } from './catalog'
  import { connections } from './links'
  import { cinemaCopy } from './copy'

  type Props = {
    slug?: string
    character?: string
    social?: { clash?: string; items: SocialPick[]; limit: number | null }
    target?: string
    chapter?: number
  }
  let { slug, character, social, target, chapter }: Props = $props()
  let copy = $derived(cinemaCopy[$locale])
  let filter = $derived($page.data.spoilerFilter)
  let cap = $derived(filter?.limit === filter?.chapters?.last ? null : filter?.limit)
  let chapterLimit = $derived.by(() => {
    const limits = [cap, chapter, social?.limit].filter((n): n is number => n != null)
    return limits.length ? Math.min(...limits) : null
  })
  let films = $derived(
    readableFilms(chapterLimit).filter(
      (film) =>
        film.slug === slug ||
        film.cast.some(({ id }) => id === character) ||
        (target && connections(film, chapterLimit).some((item) => item.path === target)),
    ),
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

{#if social?.clash}<a href={$link(social.clash)}
    >Black Whale Clash · {$locale === 'fr' ? 'Commandes et techniques' : 'Controls and moves'} →</a
  >{/if}
{#if social}<SocialPicks items={social.items} />{/if}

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
