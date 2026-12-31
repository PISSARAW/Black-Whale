<script lang="ts">
  import { page } from '$app/stores'
  import { locale, link, arabicWalk, spanishWalk } from '$lib/i18n'
  import type { CastPayload } from '$lib/tour/cast/types'
  import {
    positionMode,
    positionModes,
    positionHref,
    positionWords,
  } from '$lib/tour/cast/positionMode'
  let { cast }: { cast: CastPayload } = $props()
  import { mapReturn } from '$lib/tour/mapReturn'
  import { withTimeline } from '$lib/reading/timelineLinks'
  const returnToMap = mapReturn()
  const words = $derived(positionWords[$arabicWalk ? 'ar' : $spanishWalk ? 'es' : $locale])
  const mode = $derived(positionMode($page.url))
  const statuses = ['CONFIRMED', 'PROBABLE', 'POSSIBLE'] as const
  const counts = $derived(
    statuses.map((status) => ({
      status,
      n: cast.members.filter((m) => m.evidence?.status === status).length,
    })),
  )
</script>

{#if !$page.url.searchParams.has('mangaView') && $page.url.searchParams.get('world') !== 'alternative'}
  <section aria-label={words.title}>
    <h3>
      {words.title}
      {#if cast.chapterNumber}<span>{words.chapter} {cast.chapterNumber}</span>{/if}
    </h3>
    <nav aria-label={words.title}>
      {#each positionModes as choice (choice)}
        <a
          aria-current={choice === mode ? 'page' : undefined}
          href={positionHref($page.url, choice)}
          data-sveltekit-noscroll>{words[choice]}</a
        >
      {/each}
    </nav>
    {#if mode !== 'timeline'}
      <p aria-live="polite">
        {#if cast.members.length}{#each counts as row (row.status)}{#if row.n}<span
                >{words[row.status]} · {row.n}</span
              >{/if}{/each}{:else}{words.none}{/if}
      </p>
    {/if}
    {#if cast.eventId}<a
        class="map"
        href={$link(
          withTimeline(
            returnToMap?.(cast.eventId) ?? '/ship?eventId=' + encodeURIComponent(cast.eventId),
            $page.url,
          ),
        )}>{words.map} ↗</a
      >{/if}
  </section>
{/if}

<style>
  section {
    display: grid;
    gap: 0.65rem;
    padding: 1rem 0;
    border-bottom: 1px solid var(--line-default);
  }
  h3,
  p {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    font-size: 0.9rem;
  }
  h3 {
    justify-content: space-between;
  }
  span,
  .map {
    color: var(--accent-gold-bright);
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  nav a {
    flex: auto;
    display: grid;
    place-items: center;
    min-height: 44px;
    padding: 0.4rem 0.6rem;
    border-radius: 4px;
    border: 1px solid var(--line-default);
    text-decoration: none;
    color: var(--text-secondary);
  }
  nav a[aria-current] {
    background: #272318;
    border-color: var(--accent-gold-bright);
    color: var(--accent-gold-bright);
  }
  a,
  p {
    font-size: 0.8rem;
  }
  .map {
    justify-self: start;
  }
</style>
