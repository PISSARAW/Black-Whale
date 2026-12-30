<script lang="ts">
  import { page } from '$app/state'
  import { link, locale, t } from '$lib/i18n'
  import type { PageData } from './$types'

  let { groups }: { groups: PageData['references'] } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#each groups as group (group.chapter)}
  <section
    class="reference"
    id={group.anchor}
    class:linked={(group.anchor && page.url.hash === '#' + group.anchor) ||
      group.entries.some((item) => page.url.hash === '#event-' + item.id)}
  >
    <h2>{$t.discovery.chapter(group.chapter)} · {fr ? 'Hors du navire' : 'Off the ship'}</h2>
    {#each group.entries as entry (entry.id)}
      <div id={'event-' + entry.id}>
        <a href={$link('/events/' + entry.id)}>{entry.title} ↗</a>
        {#if entry.summary}<p>{entry.summary}</p>{/if}
      </div>
    {/each}
    {#if group.guide}<a href={$link(group.guide)}>{fr ? 'Guide de lecture' : 'Reading guide'} →</a
      >{/if}
  </section>
{/each}

<style>
  .reference {
    display: none;
    margin: 0 0 2rem;
    padding: 1.25rem;
    border: 1px solid var(--line-subtle);
    border-radius: 1rem;
    color: var(--text-primary);
    background: var(--surface-panel);
    overflow-wrap: anywhere;
  }
  .reference:is(.linked, :target, :has(> div:target)) {
    display: block;
  }
  .reference,
  .reference div {
    scroll-margin-top: var(--reading-offset);
  }
  h2 {
    font: 600 0.95rem/1.5 var(--font-sans);
    color: var(--text-secondary);
  }
  .reference div:first-of-type {
    scroll-margin-top: calc(var(--reading-offset) + 4rem);
  }
  .reference div {
    padding: 0.8rem 0;
  }
  .reference div + div {
    border-top: 1px solid var(--line-subtle);
  }
  a {
    color: var(--accent-gold-bright);
    font-weight: 600;
  }
  p {
    margin: 0.4rem 0 0;
    line-height: 1.55;
  }
</style>
