<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { cinemaSession } from './session.svelte'
  import { resumeAt } from './library'
  import { chapterTime } from './youtube'
  import type { Entry } from './browse'
  import Save from './Save.svelte'

  let { entry, keys }: { entry: Entry; keys: string[] } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const id = $derived($page.url.searchParams.get('list'))
  const list = $derived(library.data.lists.find((item) => item.id === id))
  const queue = $derived(list?.videos.filter((key) => keys.includes(key)) ?? [])
  const index = $derived(queue.indexOf(entry.key))
  const progress = $derived(resumeAt(library.data.progress[entry.key], entry.source, entry.seconds))
  const path = $derived('/cinema/' + entry.key)
  const suffix = $derived(index >= 0 ? '?list=' + id : '')
</script>

<div class="watch-tools">
  <Save {entry} />
  <span>{chapterTime(entry.seconds)}</span>
  {#if $page.url.searchParams.has('t')}
    <a class="cinema-text-link" href={$link(path + suffix + '#watch')}
      >{fr ? 'Depuis le début' : 'Start over'}</a
    >
  {:else if progress}
    <a
      class="cinema-text-link"
      href={$link(path + suffix + (suffix ? '&' : '?') + 't=' + progress + '#watch')}
      >{fr ? 'Reprendre à' : 'Resume at'} {chapterTime(progress)}</a
    >
  {/if}
</div>
{#if list && index >= 0}
  <nav aria-label={list.name}>
    <strong>{list.name} · {index + 1}/{queue.length}</strong>
    {#if index > 0}<a
        class="cinema-text-link"
        href={$link('/cinema/' + queue[index - 1] + suffix + '#watch')}
        >← {fr ? 'Précédente' : 'Previous'}</a
      >{/if}
    {#if index + 1 < queue.length}<a
        class="cinema-text-link"
        href={$link('/cinema/' + queue[index + 1] + suffix + '#watch')}
        >{fr ? 'Suivante' : 'Next'} →</a
      >{/if}
  </nav>
{/if}

<style>
  .watch-tools,
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    align-items: center;
    margin: 1rem 0;
    color: var(--cinema-muted);
    font-size: 0.9rem;
  }
  strong {
    overflow-wrap: anywhere;
  }
</style>
