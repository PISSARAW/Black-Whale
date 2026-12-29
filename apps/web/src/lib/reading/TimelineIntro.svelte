<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { readingCopy } from './copy'
  import { recapPath, type Storyline } from './storylines'

  let {
    storyline,
  }: { storyline: { id: Storyline; title: string | null; chapter: number } | null } = $props()
  const copy = $derived(readingCopy[$locale])
</script>

<h1>{storyline?.title ?? $t.timeline.title}</h1>
{#if storyline}
  <nav aria-label={$t.timeline.title}>
    {#if !storyline.title}{copy.noStory}{/if}
    <a href={$link(recapPath(storyline.id, storyline.chapter))}>{copy.title}</a>
    <a href={$link('/timeline')}>{copy.all}</a>
  </nav>
{/if}

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1rem;
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  a {
    color: var(--accent-gold-bright);
  }
</style>
