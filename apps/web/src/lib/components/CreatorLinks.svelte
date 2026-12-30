<script lang="ts">
  import { link, locale, theoryEdition } from '$lib/i18n'
  import { creatorLabels } from '$lib/seo/creatorLanguages'

  let {
    items,
    suffix = '',
    limit,
    expandable = false,
  }: {
    items: { author: string; profile: string }[]
    suffix?: string
    limit?: number
    expandable?: boolean
  } = $props()

  const label = $derived(creatorLabels[$theoryEdition ?? $locale])
  const people = $derived(
    [...new Map(items.map((item) => [item.profile, item.author]))].slice(0, limit),
  )
</script>

{#snippet names()}
  <span class="bylines">
    {#each people as [path, name], i (path)}
      {#if i}<span aria-hidden="true"> · </span>{/if}
      <a href={$link(path + suffix)}><bdi>{name}</bdi></a>
    {/each}
  </span>
{/snippet}

{#if people.length}
  {#if expandable}
    <details class="creator-links">
      <summary>{label} · {people.length}</summary>
      {@render names()}
    </details>
  {:else}
    <div class="creator-links">
      <strong>{label}</strong>
      {@render names()}
    </div>
  {/if}
{/if}

<style>
  .creator-links {
    margin-block-start: 1rem;
    border-block-start: 1px solid var(--line, var(--line-subtle));
    padding-block-start: 0.8rem;
    font-size: 0.875rem;
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
  .bylines {
    display: block;
    margin-block-start: 0.35rem;
  }
  .bylines a {
    color: var(--blue, var(--accent-gold-bright));
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
</style>
