<script lang="ts">
  import type { SocialPick } from '$lib/cinema/social'
  import { link, locale } from '$lib/i18n'
  let { items, afterMatch = false }: { items: SocialPick[]; afterMatch?: boolean } = $props()
</script>

{#if items.length}
  <aside
    class:afterMatch
    aria-label={$locale === 'fr' ? 'Pour aller plus loin' : 'More to explore'}
  >
    {#each items as item (item.href)}
      <a
        href={$link(item.href)}
        target={afterMatch ? '_blank' : undefined}
        rel="noopener noreferrer"
      >
        <strong>{item.network}</strong>
        <span
          >{item[$locale]}
          <span aria-hidden="true">{item.href.startsWith('/') && !afterMatch ? '→' : '↗'}</span
          ></span
        >
      </a>
    {/each}
  </aside>
{/if}

<style>
  aside {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    margin-block: 1.15rem;
  }
  a {
    display: grid;
    align-content: center;
    min-height: 44px;
    gap: 0.2rem;
    color: var(--text-primary);
    font-size: 0.875rem;
    line-height: 1.4;
    text-decoration: none;
  }
  strong {
    color: var(--result-accent, var(--accent-gold));
    font-size: 0.75rem;
  }
  .afterMatch a {
    color: #faf0ff;
  }
  a:hover > span,
  a:focus-visible > span {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
</style>
