<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { onMount, tick } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { tiktok } from '$lib/seo/social'
  import type { PageData } from './$types'
  import Gallery from './Gallery.svelte'
  import Player from './Player.svelte'
  import Icon from './Icon.svelte'
  import '../section-header.css'
  import './tiktok.css'

  let { data }: { data: PageData } = $props()
  let selected = $state<number | 'profile' | null>(null)
  const open = $derived(data.videos !== null && selected !== null)
  const fr = $derived($locale === 'fr')
  const description = $derived(
    fr
      ? 'Retrouve les vidéos Hunter × Hunter d’Explore Black Whale sur TikTok.'
      : 'Watch Hunter × Hunter videos from Explore Black Whale on TikTok.',
  )

  let closeButton = $state<HTMLButtonElement>()
  let gallery = $state<ReturnType<typeof Gallery>>()
  let feedButton = $state<HTMLButtonElement>()
  let top: HTMLElement
  let previousScroll = 0
  let ready = $state(false)
  onMount(() => {
    ready = true
  })

  function editLimit() {
    const control = document.querySelector<HTMLElement>('.app-header .spoiler-filter summary')
    control?.focus()
    control?.click()
  }

  async function show(item: number | 'profile') {
    previousScroll = window.scrollY
    selected = item
    await tick()
    closeButton?.focus({ preventScroll: true })
    top.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  async function close() {
    const last = selected
    selected = null
    await tick()
    if (typeof last === 'number') gallery?.restore(last)
    else feedButton?.focus({ preventScroll: true })
    window.scrollTo({ top: previousScroll, behavior: 'instant' })
    document.activeElement?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant',
    })
  }

  function keyboard(event: KeyboardEvent) {
    if (!open || event.defaultPrevented || !top.contains(event.target as Node)) return
    if (event.key === 'Escape') void close()
  }
</script>

<svelte:window onkeydown={keyboard} />

<Seo
  card={{ app: 'tiktok' }}
  title="TikTok · @aetelion"
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Explore Black Whale · TikTok',
    url: absoluteUrl($link('/tiktok')),
    inLanguage: $locale,
    description,
    mainEntity: { '@type': 'ProfilePage', url: tiktok.url, name: tiktok.handle },
  }}
/>

<article class="tik-page" class:watching={open} bind:this={top}>
  <header class="crossing">
    <div class="tik-wrap intro">
      <div class="byline">
        <a
          class="handle"
          href={tiktok.url}
          target="_blank"
          rel="external noopener noreferrer"
          aria-label={'TikTok · ' + tiktok.handle}><Icon name="brand" />{tiktok.handle}</a
        >
        <h2>Explore Black Whale</h2>
        <p>{fr ? 'Hunter × Hunter en vidéos courtes.' : 'Short videos about Hunter × Hunter.'}</p>
      </div>
      <a class="follow" href={tiktok.url} target="_blank" rel="external noopener noreferrer">
        {fr ? 'Suivre sur TikTok' : 'Follow on TikTok'}<Icon name="open" />
      </a>
    </div>
  </header>

  <section class="tik-wrap collection" aria-labelledby="latest-tiktoks">
    <div class="heading">
      <h2 id="latest-tiktoks">{fr ? 'Dernières vidéos' : 'Latest videos'}</h2>
      {#if open}
        <button type="button" class="text-action" onclick={close} bind:this={closeButton}>
          <Icon name="close" />{fr ? 'Fermer le flux' : 'Close feed'}
        </button>
      {:else}
        <a class="more" href={tiktok.url} target="_blank" rel="external noopener noreferrer">
          {fr ? 'Tout voir sur TikTok' : 'See all on TikTok'}<Icon name="open" />
        </a>
        {#if data.videos}
          <div class="paging">
            <button
              type="button"
              aria-label={fr ? 'Vidéos précédentes' : 'Previous videos'}
              disabled={!gallery?.available(-1)}
              onclick={() => gallery?.step(-1)}><Icon name="prev" /></button
            >
            <button
              type="button"
              aria-label={fr ? 'Vidéos suivantes' : 'Next videos'}
              disabled={!gallery?.available(1)}
              onclick={() => gallery?.step(1)}><Icon name="next" /></button
            >
          </div>
        {/if}
      {/if}
    </div>
    {#if data.videos === null}
      <div class="guard">
        <Icon name="hide" />
        <div>
          <h3>
            {fr ? 'Lecture limitée au chapitre ' : 'Reading limit set to chapter '}{data
              .spoilerFilter.limit}
          </h3>
          <p>
            {fr
              ? 'Le flux TikTok est masqué pour respecter ta limite de lecture. Le profil externe peut contenir des spoilers.'
              : 'The TikTok feed is hidden at your reading limit. The external profile may contain spoilers.'}
          </p>
          <button type="button" class="text-action" disabled={!ready} onclick={editLimit}>
            {fr ? 'Modifier la limite de lecture' : 'Change reading limit'}<Icon name="next" />
          </button>
        </div>
      </div>
    {:else}
      <div hidden={open}>
        <Gallery bind:this={gallery} videos={data.videos} play={show} />
        <div class="permission">
          <p id="tik-privacy">
            <Icon name="lock" />
            {fr
              ? 'Lire une vidéo ou afficher le flux connecte ton navigateur à TikTok.'
              : 'Playing a video or loading the feed connects your browser to TikTok.'}
          </p>
          <button
            type="button"
            class="text-action load"
            disabled={!ready}
            bind:this={feedButton}
            aria-expanded={selected === 'profile'}
            aria-controls="tik-embed"
            aria-describedby="tik-privacy"
            onclick={() => show('profile')}
          >
            <Icon name="feed" />{fr ? 'Afficher les vidéos TikTok' : 'Show TikTok videos'}
          </button>
        </div>
      </div>
      <div id="tik-embed">
        {#if selected === 'profile'}
          <iframe
            class="live-profile"
            title="TikTok · @aetelion"
            src="/tiktok/profile"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerpolicy="no-referrer"
          ></iframe>
        {:else if selected !== null}
          <Player videos={data.videos} index={selected} choose={(i) => (selected = i)} />
        {/if}
      </div>
    {/if}
    {#if typeof selected !== 'number'}
      <a
        class="all"
        class:live={open}
        href={tiktok.url}
        target="_blank"
        rel="external noopener noreferrer"
      >
        {fr ? 'Toutes les vidéos sur TikTok' : 'All videos on TikTok'}<Icon name="open" />
      </a>
    {/if}
  </section>
</article>
