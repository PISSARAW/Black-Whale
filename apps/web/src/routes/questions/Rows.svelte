<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { refLabel, type Row } from './model'
  import Icon from './Icon.svelte'
  import type { Notebook } from './notebook.svelte'
  let {
    items,
    notebook,
    onpick,
    context = false,
    chosen = -1,
  }: {
    chosen?: number
    items: Row[]
    notebook?: Notebook
    onpick?: () => void
    context?: boolean
  } = $props()
</script>

<ul class="aq-rows">
  {#each items as item, i (item.href)}
    <li>
      <a class:aq-chosen={chosen === i} href={$link(item.href)} onclick={onpick}>
        <span
          >{#if context}<small>{item.topic}</small>{/if}{item.question}</span
        >
        <span class="code">{refLabel(item, $locale === 'fr')}</span>
        {#if !notebook}<Icon name="next" size={15} />{/if}
      </a>
      {#if notebook}
        {@const saved = notebook.book.stars.includes(item.href)}
        <button
          class="aq-icon"
          aria-pressed={saved}
          aria-label={($locale === 'fr' ? 'Favori · ' : 'Bookmark · ') + item.question}
          onclick={() => notebook?.favorite(item.href)}><Icon name="star" fill={saved} /></button
        >
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li,
  a {
    display: flex;
    align-items: center;
  }
  li {
    border-top: 1px solid var(--aq-line);
  }
  a {
    flex: 1;
    min-width: 0;
    justify-content: space-between;
    min-height: 60px;
    padding: 13px 0;
    gap: 13px;
    line-height: 1.55;
    font-size: 15px;
    font-weight: 500;
  }
  a span:first-child {
    flex: 1;
  }
  small {
    display: block;
    color: var(--aq-muted);
    font-size: 12px;
    font-weight: 400;
    margin-bottom: 4px;
  }
  .code {
    font: 12px var(--font-mono);
    color: var(--aq-gold);
    max-width: 92px;
    text-align: right;
  }
  a :global(svg) {
    color: var(--aq-muted);
  }
  @media (max-width: 560px) {
    a {
      font-size: 14px;
      gap: 7px;
    }
    .code {
      font-size: 11px;
      max-width: 65px;
    }
  }
</style>
