<script lang="ts">
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { link, theoryEdition } from '$lib/i18n'
  import { SITE_NAME } from '$lib/seo/config'
  import Icon from '../../../../community/Icon.svelte'
  import Gallery from '../../../../theories/gallery/Gallery.svelte'
  import Emblem from '../../../../theories/gallery/Emblem.svelte'
  import '../../../../theories/gallery/surface.css'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  let gallery = $state<Gallery>()
  let ledger = $state<HTMLElement>()
  const anchor = $derived(page.url.hash)
  function select(slug: string) {
    void goto($link('/theories/creators/' + slug + data.suffix), {
      keepFocus: true,
      noScroll: true,
    })
  }
  $effect(() => {
    const target = anchor.slice(1)
    if (!ledger || !data.slug) return
    const node = document.getElementById(target)
    if (node && ledger.contains(node)) node.scrollIntoView({ block: 'start' })
    else ledger.scrollTop = 0
  })
</script>

<svelte:head>
  <title>{data.title}</title>
  <!-- editionDocument escapes every metadata field and serialises JSON-LD with less-than signs escaped. -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html data.head}
</svelte:head>

<div class="creator-hall" data-edition-view="creator">
  <Gallery
    bind:this={gallery}
    artists={data.artists}
    selected={data.slug}
    {select}
    suffix={data.suffix}
    works={data.works}
  />
  <section class="ledger" bind:this={ledger} aria-label={data.heading}>
    <header>
      <div class="trail">
        <a href={'/' + $theoryEdition + '/black-whale' + data.suffix}>{SITE_NAME}</a>
        <small>{data.chapterName}</small>
      </div>
      <div class="row">
        <Emblem author={data.heading} slug={data.slug} large />
        <div>
          <span class="upper">{data.platform} · {data.works.length} {data.label}</span>
          <h1><bdi>{data.heading}</bdi></h1>
        </div>
      </div>
      <p class="creator-intro">{data.intro}</p>
      {#if data.check}<p>{data.check}</p>{/if}
      <p>{data.note}</p>
      <a class="command primary" href={$link('/theories' + data.suffix)}>{data.label} →</a>
    </header>
    <nav class="tabs" aria-label={data.heading}>
      <a
        href="#publications"
        aria-current={!anchor.startsWith('#qa-') && anchor !== '#languages' ? 'page' : undefined}
        >{data.label}</a
      >
      <a href="#qa-topics" aria-current={anchor.startsWith('#qa-') ? 'page' : undefined}
        >Questions</a
      >
      <a href="#languages" aria-current={anchor === '#languages' ? 'page' : undefined}>Languages</a>
    </nav>
    <div id="publications">
      {#each data.works as work (work.id)}
        <article id={work.id}>
          <h2><a href={work.href}><bdi>{work.title.en}</bdi></a></h2>
          <div class="projection">
            <small>{work.chapterLabel}</small>
            {#if gallery?.available()}
              <button class="command" onclick={() => gallery?.project(work)}>
                <Icon name="cinema" size={16} />Project theory
              </button>
            {/if}
          </div>
          <p>{work.summary}</p>
          <h3>{data.sourceLabel}</h3>
          <ul>
            {#each work.sources as source, i (i)}
              <li>
                <bdi>{source.author}</bdi> · {source.platform} ·
                <time datetime={source.date}>{source.date}</time>
                <br /><a href={source.url} rel="noreferrer"><bdi>{source.title}</bdi> ↗</a>
                {#if source.credit}<p dir="auto">{source.credit}</p>{/if}
              </li>
            {/each}
          </ul>
        </article>
      {/each}
    </div>
    <div class="citations">
      {#each data.answers as item (item.id)}
        <section id={item.id}>
          <h2><a href={item.url}>{item.question}</a></h2>
          <p>{item.answer}</p>
          <small dir="ltr">
            {#each item.citations as url, i (url)}
              <a href={url}>[{i + 1}]</a>
            {/each}
          </small>
        </section>
      {/each}
    </div>
    <div id="languages">
      <p>
        {data.more} · <a data-sveltekit-reload href={data.path + data.suffix}>English</a> ·
        <a data-sveltekit-reload href={'/fr' + data.path + data.suffix}>Français</a> ·
        <a data-sveltekit-reload href={data.markdown}>Markdown</a>
      </p>
      <nav dir="ltr" data-sveltekit-reload aria-label="Languages">
        {#each data.pages as language (language.code)}
          <a
            hreflang={language.tag}
            href={language.path + data.suffix}
            aria-current={language.code === $theoryEdition ? 'page' : undefined}
          >
            {language.code === 'en'
              ? 'English'
              : language.code === 'fr'
                ? 'Français'
                : language.tag}
          </a>
        {/each}
      </nav>
    </div>
  </section>
</div>

<style>
  .projection {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
  }
  @media (scripting: none) {
    .creator-hall :global(.exhibition) {
      display: none;
    }
    .creator-hall {
      display: block;
      height: auto;
      background: var(--paper);
    }
    .ledger {
      max-width: 760px;
      margin-inline: auto;
      overflow: visible;
    }
  }
  .ledger :is(section, article),
  #languages {
    border-block-start: 1px solid var(--edge);
    padding-block: 10px 18px;
  }
  .ledger [id] {
    scroll-margin-top: 60px;
  }
  .ledger article h2 a {
    color: var(--ink);
  }
  .ledger article h3 {
    font: 600 12px/1.5 var(--font-sans);
    letter-spacing: 0.04em;
    color: var(--wine);
    margin: 16px 0 6px;
  }
  .ledger ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .ledger li {
    margin-block: 8px;
    line-height: 1.6;
  }
  .ledger li + li {
    border-top: 1px solid var(--edge);
    padding-top: 12px;
  }
  .citations h2 {
    font-size: 20px;
  }
  .citations small a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 32px;
    min-width: 32px;
  }
  #languages nav {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 16px;
  }
  #languages nav a {
    padding: 7px 12px;
    border: 1px solid var(--edge);
    border-radius: 16px;
  }
  .ledger [id]:target h2 {
    text-decoration: underline;
    text-underline-offset: 5px;
    text-decoration-color: var(--wine);
  }
</style>
