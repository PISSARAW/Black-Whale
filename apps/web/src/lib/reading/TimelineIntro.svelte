<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { readingCopy } from './copy'
  import { parallelCopy } from './parallelCopy'
  import { parallelTimelinePath, recapPath, type Storyline } from './storylines'

  let {
    storyline,
  }: { storyline: { id: Storyline; title: string | null; chapter: number } | null } = $props()
  const copy = $derived(readingCopy[$locale])
</script>

<div class="hero-copy">
  <h1>{storyline?.title ?? $t.timeline.title}</h1>
  {#if storyline}
    <p class="intro">
      {#if !storyline.title}{copy.noStory}{/if}
      <a href={$link(recapPath(storyline.id, storyline.chapter))}>{copy.title}</a>
      <a href={$link('/timeline')}>{copy.all}</a>
      <a href={$link(parallelTimelinePath(storyline.chapter))}>{parallelCopy[$locale].title}</a>
    </p>
  {:else}
    <p class="intro">
      {$t.timeline.intro}
      <a href={$link(parallelTimelinePath())}>{parallelCopy[$locale].title}</a>
    </p>
  {/if}
</div>

<style>
  .hero-copy {
    max-width: 690px;
  }
  h1 {
    margin: 0;
    color: #f2efe3;
    font-size: clamp(2.5rem, 5vw, 3.5rem);
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }

  .intro {
    max-width: 620px;
    margin: 0.8rem 0 0;
    color: #9ba8aa;
    font-size: 0.9rem;
    line-height: 1.65;
  }
  a {
    color: var(--accent-gold-bright);
    margin-inline-end: 1rem;
  }
</style>
