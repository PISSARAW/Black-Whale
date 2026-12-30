<script lang="ts">
  import { onMount } from 'svelte'
  import { page } from '$app/state'
  import { locale, link } from '$lib/i18n'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { Reader } from './reader.svelte'
  import { editions } from './editions'
  import Toolbar from './Toolbar.svelte'
  import Cover from './Cover.svelte'
  import Article from './Article.svelte'
  import Stream from './Stream.svelte'
  import '$lib/components/editorial/feed.css'
  import '$lib/components/editorial/mobile.css'
  import './news.css'
  import './reading.css'
  import './responsive.css'
  const reader = new Reader(() => $locale)
  const fr = $derived(reader.fr)
  const slug = $derived(page.url.searchParams.get('article'))
  const article = $derived(editions.find((item) => item.slug === slug))
  const description = $derived(
    article?.[$locale].lead ??
      (fr
        ? 'Hunter × Hunter en brèves, des manuscrits de Yoshihiro Togashi aux sorties en librairie.'
        : 'Hunter × Hunter news, from Yoshihiro Togashi’s manuscripts to new releases.'),
  )
  onMount(() => reader.connect())
  export const snapshot = {
    capture: () => $state.snapshot(reader.view),
    restore: (value: typeof reader.view) => (reader.view = value),
  }
</script>

<svelte:head>
  <title>{article ? article[$locale].title + ' · ' : ''}Hunter News · Black Whale</title>
  <meta name="description" content={description} />
  <meta name="robots" content="noindex,follow" />
</svelte:head>
<div class="bw-feed news" data-hatsu-pass>
  <div class="df-wrap">
    {#if reader.temporary}
      <p class="df-message" role="status">
        {fr
          ? 'Stockage local indisponible. Les changements sont temporaires.'
          : 'Local storage unavailable. Changes are temporary.'}
      </p>
    {/if}
    {#if article}
      <Article item={article} {reader} />
    {:else}
      <Toolbar {reader} />
      {#if slug}<p class="df-message" role="status">
          {fr ? 'Cette brève est introuvable.' : 'Story not found.'}
        </p>{/if}
      {#if reader.featured}<Cover {reader} />{/if}
      <Stream {reader} />
      <footer class="hn-foot">
        <p>
          {fr
            ? 'Brèves sans spoilers. Illustrations générées à partir des personnages et décors de Tour.'
            : 'Spoiler-free stories. Illustrations generated from Tour characters and settings.'}
        </p>
        <a href={$link('/discover/feed')}
          >{fr ? 'Aller sur Découvrir' : 'Explore Discover'} <Icon name="arrow" size={16} /></a
        >
      </footer>
    {/if}
  </div>
  {#if reader.notice || reader.fallback}
    <div class="df-toast" role="status">
      {#if reader.fallback}
        <input
          aria-label={fr ? 'Lien à copier' : 'Link to copy'}
          readonly
          value={reader.fallback}
          onfocus={(e) => e.currentTarget.select()}
        />
      {:else}{reader.notice}{/if}
      <button
        class="df-icon"
        aria-label={fr ? 'Fermer' : 'Dismiss'}
        onclick={() => {
          reader.notice = ''
          reader.fallback = ''
        }}><Icon name="close" /></button
      >
    </div>
  {/if}
</div>
