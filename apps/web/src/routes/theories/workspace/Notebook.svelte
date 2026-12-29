<script lang="ts">
  import { page } from '$app/state'
  import { goto } from '$app/navigation'
  import { tick } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import type { PageData } from '../../mysteries/[slug]/$types'
  import { duelPath } from './library'
  import {
    chapterLinks,
    comparisonTarget,
    notebookPath,
    nextSelection,
    orderedTracks,
    selectPair,
    trackName,
    verdicts,
  } from './notebook'
  import { settings, remember, bookmark } from './preferences'
  import { favorites, toggleFavorite } from '../favorites'
  import Workspace from './Workspace.svelte'
  import Portrait from './Portrait.svelte'
  import Comparison from './Comparison.svelte'
  import NotebookIndex from './NotebookIndex.svelte'
  import Reading from './Reading.svelte'
  import ReadingContents from './ReadingContents.svelte'
  import Icon from './Icon.svelte'
  import './notebook.css'

  let { data }: { data: PageData } = $props()
  const reading = $derived(!!data.reading)
  let mobile = $state<'tracks' | 'paper' | 'notes'>('paper')
  let left = $state(true)
  let right = $state(true)
  let trackList: HTMLDivElement
  let listHeight = $state(0)
  let lastComparison = $state<string[]>([])
  const fr = $derived($locale === 'fr')
  const selection = $derived(
    selectPair(
      data.cards,
      page.url.searchParams.get('track'),
      page.url.searchParams.get('compare'),
    ),
  )
  const active = $derived(selection.active)
  const activeId = $derived(active.id)
  const other = $derived(selection.other)
  const cards = $derived(orderedTracks(data.cards))
  const recent = $derived(lastComparison.includes(activeId) ? lastComparison : $settings.pair)
  const opponent = $derived(other ?? comparisonTarget(cards, activeId, recent))
  const pinned = $derived($settings.favorites.includes(data.slug))
  const favorite = $derived($favorites.includes(active.id))
  const date = $derived(new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }))
  const chapters = $derived(chapterLinks(active, data.reading?.atomicHypotheses))
  const offsets: Record<string, number> = {}
  async function jumpToSection(id: string) {
    mobile = 'paper'
    await tick()
    const target = document.getElementById(id)
    if (!target) return
    const heading = target.querySelector('h3') ?? target
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }
  function resumeReading(view: HTMLElement) {
    const key = data.slug + '/' + data.chapter + '/' + active.id
    if (!location.hash) view.scrollTop = offsets[key] ?? 0
    const save = () => {
      offsets[key] = view.scrollTop
    }
    view.addEventListener('scroll', save)
    return { destroy: () => view.removeEventListener('scroll', save) }
  }
  const tracks = $derived(
    data.cards.map((c) => ({
      id: c.id,
      title: c.title,
      actor: c.actor,
      path: data.path,
      author: c.author,
    })),
  )
  const locationFor = (ids: string[]) => $link(notebookPath(data, ids, reading))
  const picked = (id: string) => locationFor(nextSelection(id, active.id, other?.id))
  const tabs = [
    { key: 'tracks', fr: 'Pistes', en: 'Theories', icon: 'list' },
    { key: 'paper', fr: 'Carnet', en: 'Notebook', icon: 'book' },
    { key: 'notes', fr: 'Repères', en: 'References', icon: 'bookmark' },
  ] as const

  function changeMode(read: boolean) {
    if (other) lastComparison = [active.id, other.id]
    void goto($link(notebookPath(data, [active.id], read)), { noScroll: true, keepFocus: true })
  }
  function compare(id?: string) {
    if (!id && other) lastComparison = [activeId, other.id]
    const ids = id ? [active.id, id] : [active.id]
    void goto(locationFor(ids), { noScroll: true, keepFocus: true, replaceState: !!other })
  }
  async function toggle(panel: 'tracks' | 'notes') {
    if (panel === 'tracks') left = !left
    else right = !right
    const open = panel === 'tracks' ? left : right
    await tick()
    document.getElementById((open ? 'collapse-' : 'open-') + panel)?.focus({ preventScroll: true })
  }
  $effect(() => remember(data.slug))
  $effect(() => {
    if (!listHeight || !trackList) return
    const position = cards.findIndex((card) => card.id === activeId)
    const selected = trackList.children[position] as HTMLElement | undefined
    if (!selected) return
    const top = selected.getBoundingClientRect().top - trackList.getBoundingClientRect().top
    const bottom = top + selected.offsetHeight - listHeight
    if (top < 0 || bottom > 0) trackList.scrollTop += top < 0 ? top : bottom
  })
</script>

<Workspace
  chapter={data.chapter}
  {reading}
  onChangeMode={changeMode}
  {tracks}
  reference="dossier-sources"
  onShowPaper={() => (mobile = 'paper')}
>
  {#snippet panel(section)}
    <NotebookIndex {data} {cards} {active} {other} {section} />
  {/snippet}
  {#snippet notice()}
    {#if !left || !right}
      <div class="bw-reopen">
        {#if !left}
          <button
            class="bw-pill"
            id="open-tracks"
            aria-controls="notebook-tracks"
            aria-expanded="false"
            title={fr ? 'Ouvrir les pistes' : 'Open theories'}
            aria-label={fr ? 'Ouvrir les pistes' : 'Open theories'}
            onclick={() => toggle('tracks')}><Icon name="openLeft" /></button
          >
        {/if}
        {#if !right}
          <button
            class="bw-pill"
            id="open-notes"
            aria-controls="notebook-notes"
            aria-expanded="false"
            title={fr ? 'Ouvrir les repères' : 'Open references'}
            aria-label={fr ? 'Ouvrir les repères' : 'Open references'}
            onclick={() => toggle('notes')}><Icon name="openRight" /></button
          >
        {/if}
      </div>
    {/if}
  {/snippet}
  <div
    class="bw-notebook"
    class:reading
    class:no-left={!left}
    class:no-right={!right}
    data-mobile={mobile}
  >
    <div
      class="bw-pill mobile-tabs"
      role="group"
      aria-label={fr ? 'Panneaux du carnet' : 'Notebook panels'}
    >
      {#each tabs as tab (tab.key)}
        <button
          aria-pressed={mobile === tab.key}
          aria-controls={'notebook-' + tab.key}
          onclick={() => (mobile = tab.key)}
        >
          <Icon name={tab.icon} size={15} />{tab[$locale]}
        </button>
      {/each}
    </div>
    <nav class="bw-panel tracks" id="notebook-tracks" aria-label={fr ? 'Pistes' : 'Theories'}>
      <header>
        <h2>{fr ? 'Pistes' : 'Theories'}</h2>
        <button
          class="bw-small pin"
          title={fr ? 'Dossier favori' : 'Favorite topic'}
          aria-label={fr ? 'Dossier favori' : 'Favorite topic'}
          aria-pressed={pinned}
          onclick={() => bookmark(data.slug)}
          ><Icon name="bookmark" size={16} filled={pinned} /></button
        >
        <button
          id="collapse-tracks"
          class="bw-small fold"
          aria-label={fr ? 'Replier les pistes' : 'Collapse theories'}
          title={fr ? 'Replier les pistes' : 'Collapse theories'}
          aria-expanded="true"
          aria-controls="notebook-tracks"
          onclick={() => toggle('tracks')}><Icon name="collapseLeft" size={17} /></button
        >
      </header>
      <div class="track-list" bind:this={trackList} bind:clientHeight={listHeight}>
        {#each cards as card (card.id)}
          <a
            href={picked(card.id)}
            aria-current={card.id === active.id ? 'page' : undefined}
            title={card.title[$locale]}
            aria-label={card.title[$locale]}
            data-sveltekit-noscroll
            onclick={() => (mobile = 'paper')}
          >
            <Portrait actor={card.actor} size={32} /><span
              >{trackName(card, $locale, cards) ?? card.title[$locale]}</span
            >
            {#if card.id === active.id}<Icon name="check" size={15} />
            {:else if $favorites.includes(card.id)}<Icon name="bookmark" size={14} filled />{/if}
          </a>
        {/each}
      </div>
    </nav>
    {#key reading ? data.chapter + '/' + active.id + '/' + (other?.id ?? '') : ''}
      <article class="bw-panel paper" class:full={reading && !other} id="notebook-paper">
        <div class="bar">
          <a href={$link('/theories?chapter=' + data.chapter)}
            ><Icon name="book" size={15} />{fr ? 'Théories' : 'Theories'}</a
          >
          <Icon name="right" size={13} />
          <span
            >{data.slug === 'silent-majority'
              ? fr
                ? 'Chambre 1014'
                : 'Room 1014'
              : fr
                ? 'Carnet'
                : 'Notebook'}</span
          >
          {#if data.reading && !other}
            <ReadingContents reading={data.reading} {jumpToSection} />
          {/if}
          {#if opponent}
            <button
              class="compare-toggle"
              aria-pressed={!!other}
              onclick={() => compare(other ? undefined : opponent?.id)}
            >
              <Icon name={other ? 'back' : 'columns'} size={16} />{other
                ? fr
                  ? 'Retour'
                  : 'Back'
                : fr
                  ? 'Comparer'
                  : 'Compare'}
            </button>
          {/if}
        </div>
        {#if !reading || other}<h1>{data.question[$locale]}</h1>{/if}
        {#if other}
          <Comparison
            {cards}
            {active}
            {other}
            choose={compare}
            arenaPath={duelPath([active.id, other.id], data.chapter)}
            topic={data}
          />
        {:else if data.reading}
          <div class="bw-reader" use:resumeReading>
            <Reading {data} {active} reading={data.reading} {chapters} />
          </div>
        {:else}
          <div class="claim">
            <h3>
              <a
                href={$link(notebookPath(data, [active.id], true))}
                title={fr ? 'Lire dans le carnet' : 'Read in notebook'}>{active.title[$locale]}</a
              >
            </h3>
            <button
              class="bw-small"
              aria-label={(fr ? 'Favori · ' : 'Favorite · ') + active.title[$locale]}
              aria-pressed={favorite}
              onclick={() => toggleFavorite(active.id)}
            >
              <Icon name="bookmark" filled={favorite} size={17} />
            </button>
          </div>
          <p>{active.summary[$locale]}</p>
          {#if active.review}
            <h3><Icon name="clue" />{fr ? 'Analyse' : 'Review'}</h3>
            <p>{active.review.reason[$locale]}</p>
            <h3 class="objection"><Icon name="scale" />Objection</h3>
            <p>{active.review.objection[$locale]}</p>
          {/if}
        {/if}
      </article>
    {/key}
    <aside class="bw-panel notes" id="notebook-notes">
      <header>
        <h2>{fr ? 'Repères' : 'References'}</h2>
        <button
          id="collapse-notes"
          class="bw-small fold"
          aria-label={fr ? 'Replier les repères' : 'Collapse references'}
          title={fr ? 'Replier les repères' : 'Collapse references'}
          aria-expanded="true"
          aria-controls="notebook-notes"
          onclick={() => toggle('notes')}><Icon name="collapseRight" size={17} /></button
        >
      </header>
      {#if chapters.length}
        <h3>{fr ? 'Chapitres cités' : 'Chapters cited'}</h3>
        <div class="citations">
          {#each chapters as ref (ref.number)}<a href={$link(ref.href)}
              ><Icon name="book" size={14} />{ref.number}</a
            >{/each}
        </div>
      {/if}
      <h3>{fr ? 'À vérifier' : 'To check'}</h3>
      {#if data.reading && !other && data.reading.atomicHypotheses.length > 1}
        <ol class="reader-checks">
          {#each data.reading.atomicHypotheses as point (point.id)}
            <li><button onclick={() => jumpToSection(point.id)}>{point.test[$locale]}</button></li>
          {/each}
        </ol>
      {:else}
        <p>{active.test[$locale]}</p>
      {/if}
      <h3>Source</h3>
      <a href={$link(active.profile + data.suffix)}><bdi>{active.author}</bdi></a>
      <small>{active.platform} · {date.format(new Date(active.published))}</small>
      {#if active.score !== null}
        <details class="score">
          <summary
            ><span
              >{fr ? 'Plausibilité éditoriale' : 'Editorial plausibility'}
              <strong>{active.score} / 100 · {verdicts[active.verdict][$locale]}</strong></span
            >
            <Icon name="info" size={16} /></summary
          >
          <p>
            {fr
              ? 'Cette note résume les indices et les objections disponibles à ce chapitre. Elle ne donne pas une probabilité.'
              : 'This score weighs the evidence and objections available at this chapter. It is not a probability.'}
          </p>
        </details>
      {/if}
    </aside>
  </div>
</Workspace>
