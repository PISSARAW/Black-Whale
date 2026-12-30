<script lang="ts">
  import { page } from '$app/state'
  import { onMount, tick } from 'svelte'
  import { tools } from '$lib/guide/tools'
  import { guideCopy } from '$lib/guide/copy'
  import { link, locale, t } from '$lib/i18n'
  import { GUIDE_PATH, guideLabel } from '$lib/seo/discovery'
  import { breadcrumbSchema, collectionSchema } from '$lib/seo/schema'
  import { sections } from '$lib/games/catalog'
  import Seo from '$lib/components/Seo.svelte'
  import type { PageData } from './$types'
  import Hero from './Hero.svelte'
  import Lesson from './Lesson.svelte'
  import Entry from './Entry.svelte'
  import Items from './Items.svelte'
  import Icon from './Icon.svelte'
  import AppMark from './AppMark.svelte'
  import { guideContent, indexEntries, lookup, topicFor, type Topic } from './guide'
  import './guide.css'
  import './reading.css'
  import './layout.css'
  import '$lib/guide/toolbar.css'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const copy = $derived(guideCopy[$locale])
  const guide = $derived(guideContent(data, $locale, $t))
  const topics = $derived(guide.topics)
  const index = $derived(indexEntries(guide.all))
  let ready = $state(false)
  let scrollY = $state(0)
  let query = $state('')
  let expanded = $state(false)
  let navOpen = $state(false)
  let menuButton: HTMLButtonElement
  const searching = $derived(!!query.trim())
  const hits = $derived(lookup(index, query))
  const anchor = $derived(ready ? page.url.hash.slice(1) : '')
  const active = $derived(topicFor(anchor, topics))
  const position = $derived(topics.indexOf(active))
  const lesson = $derived(guide.tutorials.find((l) => l.id === anchor))
  const previous = $derived(topics[position - 1])
  const next = $derived(topics[position + 1])
  const gameViews = ['library', 'online', 'achievements'] as const

  // Keep the entire readable guide available in the server HTML, even without JS.
  onMount(() => {
    ready = true
  })
  $effect(() => {
    const id = anchor
    query = ''
    navOpen = false
    if (!id) return
    void tick().then(() => {
      const target = document.getElementById(id) ?? document.getElementById(active.id)
      if (!target?.closest('.guide-page')) return
      if (target instanceof HTMLDetailsElement) target.open = true
      if (id === 'clash-nen') target.querySelector('details')?.setAttribute('open', '')
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  })
  function follow(id: string) {
    query = ''
    navOpen = false
    if (id === anchor)
      void tick().then(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
  }
  function search(value: string) {
    query = value
    navOpen = false
  }
  function jump(event: KeyboardEvent, i: number) {
    const n = topics.length
    const byKey: Record<string, number> = {
      Home: 0,
      End: n - 1,
      ArrowUp: (i + n - 1) % n,
      ArrowDown: (i + 1) % n,
    }
    if (!Object.hasOwn(byKey, event.key) || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    document.getElementById('gd-nav-' + topics[byKey[event.key]].id)?.focus()
  }
  function editLimit() {
    const button = document.querySelector<HTMLElement>('.app-header .spoiler-filter summary')
    button?.focus()
    button?.click()
  }
  function show(id: Topic['id']) {
    return !ready || active.id === id
  }
</script>

<svelte:window
  bind:scrollY
  onkeydown={(e) => {
    if (e.key === 'Escape' && navOpen) {
      navOpen = false
      menuButton.focus()
    }
  }}
/>
<Seo
  title={guideLabel[$locale]}
  description={copy.summary}
  jsonLd={[
    collectionSchema({
      name: guideLabel[$locale],
      path: $link(GUIDE_PATH),
      description: copy.summary,
      items: tools.map((tool) => ({ name: tool[$locale][0], path: $link(tool.path) })),
    }),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: guideLabel[$locale], path: $link(GUIDE_PATH) },
    ]),
  ]}
/>
{#snippet launch(topic: Topic)}
  <div class="gd-launch">
    <a class="gd-action" href={$link(topic.path)}>
      {#if topic.id === 'hatsu'}{fr ? 'Ouvrir les pouvoirs' : 'Open abilities'}
      {:else if topic.id === 'tour-modes'}{fr ? 'Ouvrir les jeux' : 'Open games'}
      {:else if topic.id === 'timeline'}{fr ? 'Ouvrir la chronologie' : 'Open timeline'}
      {:else if topic.id === 'cinema'}{fr ? 'Ouvrir le cinéma' : 'Open cinema'}
      {:else}{fr ? 'Ouvrir' : 'Open'} {topic.label}{/if}
      <Icon name="open" />
    </a>
    {#if topic.id === 'ship'}<a href={$link('/tour/sources')}>{copy.sources}</a>{/if}
  </div>
{/snippet}

{#snippet steps(text: string, lastStep = 2)}
  {@const sentences = text.split(/(?<=[.!?])\s+(?=[A-ZÉÀ])/)}
  {@const instructions = [
    sentences[0],
    sentences.slice(1, lastStep).join(' '),
    sentences.slice(lastStep).join(' '),
  ]}
  <ol class="gd-stages">
    {#each instructions.filter(Boolean) as part, i (i)}
      <li><span>{part}</span></li>
    {/each}
  </ol>
{/snippet}

<article class="guide-page guide-toolbar" class:scrolled={scrollY > 24} class:ready>
  <Hero {query} {search} {ready} />
  <div class="gd-wide gd-main">
    <aside>
      <button
        id="gd-toggle"
        type="button"
        aria-expanded={navOpen}
        aria-controls="gd-nav"
        onclick={() => (navOpen = !navOpen)}
        bind:this={menuButton}
      >
        <Icon name="list" /><span>{fr ? 'Sommaire' : 'Contents'}</span>
        <strong>{searching ? (fr ? 'Recherche' : 'Search') : active.label}</strong><Icon
          name="chevron"
        />
      </button>
      <nav id="gd-nav" aria-label={fr ? 'Sommaire' : 'Contents'}>
        <h2>{copy.contents}</h2>
        {#each topics as topic, i (topic.id)}
          <a
            id={'gd-nav-' + topic.id}
            href={'#' + topic.id}
            aria-current={active.id === topic.id && !searching ? 'location' : undefined}
            onclick={() => follow(topic.id)}
            onkeydown={(event) => jump(event, i)}
          >
            <AppMark path={topic.path} /><span>{topic.label}</span>
          </a>
        {/each}
      </nav>
    </aside>
    <div class="gd-content">
      {#if !data.catalogues}
        <div class="gd-limit">
          <Icon name="protected" />
          <p>{fr ? 'Chapitre' : 'Chapter'} {data.spoilerFilter.limit} · {copy.readerLimit}</p>
          {#if ready}<button type="button" onclick={editLimit}>{fr ? 'Modifier' : 'Change'}</button
            >{/if}
        </div>
      {/if}
      <div id="gd-view">
        {#if searching}
          <div id="gd-results">
            <h2 aria-live="polite">
              {#if hits.length === 0}{fr ? 'Aucun résultat' : 'No results'}{:else}{hits.length}
                {fr ? 'résultat' : 'result'}{hits.length > 1 ? 's' : ''}{/if}
            </h2>
            {#if hits.length}
              {#key query}<Items items={hits} {ready} search {follow} />{/key}
            {:else}
              <p>
                {fr
                  ? 'Essaie un nom, une commande ou un outil, par exemple « Tour » ou « aura ».'
                  : 'Try a name, a control or a tool, such as “Tour” or “aura”.'}
              </p>
              <button class="gd-return" type="button" onclick={() => (query = '')}
                ><Icon name="back" />{fr ? 'Retour au guide' : 'Back to guide'}</button
              >
            {/if}
          </div>
        {:else if lesson}
          {#key lesson.id}
            <div id={lesson.id}>
              <Lesson {lesson} related={topicFor(lesson.related, topics).label} />
            </div>
          {/key}
        {:else}
          {#if show('tools')}
            <section id="tools">
              <div id="gd-start">
                <h2>{fr ? 'Premiers pas' : 'Getting started'}</h2>
                <div class="gd-thumbs">
                  {#each guide.tutorials as tutorial (tutorial.id)}
                    <a href={'#' + tutorial.id}>
                      <span class="gd-art" class:gd-boat={tutorial.id === 'visit'}
                        ><img alt="" src={tutorial.photo} width="720" height="400" /></span
                      >
                      <span class="gd-label"
                        ><span>{tutorial.title}</span><Icon name="arrow" /></span
                      >
                    </a>
                  {/each}
                </div>
              </div>
              <h2>{topics[0].title}</h2>
              <div class="gd-list" id="gd-tools">
                {#each guide.links as item, i (item.id)}
                  {#if !ready || expanded || i < 4}<Entry {item} />{/if}
                {/each}
              </div>
              {#if ready}
                <button
                  type="button"
                  class="gd-more"
                  aria-expanded={expanded}
                  aria-controls="gd-tools"
                  onclick={() => (expanded = !expanded)}
                >
                  {expanded
                    ? fr
                      ? 'Réduire la liste'
                      : 'Show fewer tools'
                    : fr
                      ? 'Voir les ' + tools.length + ' outils'
                      : 'See all ' + tools.length + ' tools'}<Icon name="chevron" />
                </button>
              {/if}
            </section>
          {/if}
          {#if show('ship')}
            <section id="ship">
              <h2>{copy.map}</h2>
              {@render steps(copy.mapText, 3)}
              {@render launch(topics[1])}
            </section>
          {/if}
          {#if show('tour')}
            <section id="tour">
              <h2>{copy.tour}</h2>
              {@render steps(copy.tourText)}
              <Entry item={guide.commands[0]} {anchor} />
              {@render launch(topics[2])}
            </section>
          {/if}
          {#if show('tour-modes')}
            <section id="tour-modes">
              <h2>{copy.modes}</h2>
              {@render launch(topics[3])}
              <div class="gd-filters">
                {#each gameViews as name (name)}
                  <a href={$link('/tour/modes?view=' + name)}>{sections[name][$locale]}</a>
                {/each}
              </div>
              <div class="gd-list">
                {#each guide.games as item (item.id)}<Entry {item} />{/each}
              </div>
            </section>
          {/if}
          {#if show('clash')}
            <section id="clash">
              <h2>{copy.clash}</h2>
              {@render launch(topics[4])}
              <p>{copy.clashText}</p>
              <h3>{copy.aura}</h3>
              <p>{copy.auraText}</p>
              <Entry item={guide.nen} />
              <Entry item={guide.commands[1]} {anchor} />
              {#if data.catalogues}
                <h3>{copy.roster} ({guide.fighters.length})</h3>
                <Items items={guide.fighters} {ready} {anchor} />
              {/if}
            </section>
          {/if}
          {#if show('hatsu')}
            <section id="hatsu">
              <h2>{copy.powers}</h2>
              {@render launch(topics[5])}
              <p>{copy.powersText}</p>
              <p>{copy.examples}</p>
              {#if data.catalogues}
                <h3>{fr ? 'Pouvoirs' : 'Abilities'} ({guide.powers.length})</h3>
                <Items items={guide.powers} {ready} {anchor} />
              {/if}
            </section>
          {/if}
          {#if show('nendex')}
            <section id="nendex">
              <h2>{copy.dex}</h2>
              {@render launch(topics[6])}
              <p>{copy.dexText}</p>
              {#if data.catalogues}
                <h3>{fr ? 'Spécimens' : 'Specimens'} ({guide.specimens.length})</h3>
                <Items items={guide.specimens} {ready} {anchor} />
              {/if}
            </section>
          {/if}
          {#if show('timeline')}
            <section id="timeline">
              <h2>{copy.timeline}</h2>
              {@render steps(copy.timelineText)}
              {@render launch(topics[7])}
            </section>
          {/if}
          {#if show('cinema')}
            <section id="cinema">
              <h2>{copy.films}</h2>
              {@render launch(topics[8])}
              <p>{copy.filmsText}</p>
              {#if data.catalogues}
                <h3>
                  {fr ? 'Films et bandes-annonces' : 'Films and trailers'} ({guide.films.length})
                </h3>
                <Items items={guide.films} {ready} {anchor} />
              {/if}
            </section>
          {/if}
          {#if ready && position > 0}
            <div class="gd-switch">
              <a href={'#' + previous.id}><Icon name="back" />{previous.label}</a>
              {#if next}<a href={'#' + next.id}>{next.label}<Icon name="arrow" /></a>{/if}
            </div>
          {/if}
        {/if}
      </div>
    </div>
  </div>
</article>
