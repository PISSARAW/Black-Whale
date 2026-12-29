<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { link } from '$lib/i18n'
  import { warPages } from '../pages'
  import { warTabs, warViews } from '../tabs'
  import { Investigation } from './journal.svelte'
  import { two, type File, type Mode } from './model'
  import CaseSearch from './CaseSearch.svelte'
  import Board from './Board.svelte'
  import Compare from './Compare.svelte'
  import Plan from './Plan.svelte'
  import Notes from './Notes.svelte'
  import Icon from './Icon.svelte'
  let {
    file,
    chapter,
    max,
    fr,
    index,
  }: { file?: File; chapter: number; max: number; fr: boolean; index: number } = $props()
  const desk = untrack(() => (file ? new Investigation(file, chapter) : null))
  const modes: Mode[] = ['board', 'plan', 'compare', 'notes']
  const labels = $derived(
    fr
      ? { board: 'Scène', plan: 'Plan', compare: 'Hypothèses', notes: 'Carnet' }
      : { board: 'Scene', plan: 'Map', compare: 'Theories', notes: 'Notes' },
  )
  let menu: HTMLDetailsElement
  let full = $state(false)
  const minimum = $derived(Math.min(340, chapter))
  const chapters = $derived(Array.from({ length: max - minimum + 1 }, (_, i) => max - i))
  let entry = $state<HTMLElement>()
  let sources = $state<HTMLDivElement>()
  const reference = $derived(file?.clues[desk?.focus ?? 0])
  const shipUrl = $derived(
    file &&
      '/ship?tier=' +
        file.plan.tier +
        '&location=' +
        file.plan.location +
        '&eventId=' +
        (reference?.event ?? 'ch-394-the-room-3101-trap-claims-tassi'),
  )
  function inspect(i: number) {
    if (!desk) return
    desk.selected = ''
    desk.focus = desk.focus === i ? null : i
    const room = desk.file.plan.rooms.find((r) => r.refs.includes(i))
    if (room && desk.focus !== null) desk.room = room.key
  }
  onMount(() => desk?.load())
  $effect(() => {
    if (!desk?.ready) return
    JSON.stringify(desk.work)
    untrack(() => desk.save())
  })
  $effect(() => {
    const i = desk?.focus
    if (i == null) return
    requestAnimationFrame(() => {
      const row = sources?.children[i] as HTMLElement | undefined
      if (!row) return
      if (window.matchMedia('(max-width:820px)').matches) {
        if (desk?.mode === 'board') row.scrollIntoView({ block: 'nearest' })
      } else if (
        sources &&
        (row.offsetTop < sources.scrollTop ||
          row.offsetTop + row.offsetHeight > sources.scrollTop + sources.clientHeight)
      )
        sources.scrollTop = row.offsetTop
    })
  })
  function change(mode: Mode) {
    desk?.open(mode)
    if (window.matchMedia('(max-width:820px)').matches)
      entry?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  function outside(e: Event) {
    if (menu?.open && !menu.contains(e.target as Node)) menu.open = false
  }
</script>

<svelte:window
  onclick={outside}
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      menu.open = false
      full = false
    }
  }}
/>
<div class="investigation" data-ready={desk?.ready} class:full>
  <div class="desk-tools">
    {#if desk}<CaseSearch {desk} {fr} />{/if}
    {#if desk}
      <div class="views">
        {#each modes as mode (mode)}
          <button type="button" aria-pressed={desk.mode === mode} onclick={() => change(mode)}>
            <Icon name={mode} />{labels[mode]}{#if mode === 'notes' && desk.work.notes.length}<sup
                >{desk.work.notes.length}</sup
              >{/if}
          </button>
        {/each}
      </div>
    {/if}
    {#if desk}
      <button
        class="screen"
        aria-pressed={full}
        title={fr ? 'Plein écran' : 'Full screen'}
        aria-label={fr ? 'Plein écran' : 'Full screen'}
        onclick={() => (full = !full)}
        ><Icon name={full ? 'collapse' : 'expand'} size={17} /></button
      >
    {/if}
  </div>
  <div class="desk-path">
    <details bind:this={menu}>
      <summary>{fr ? 'Mystères' : 'Mysteries'}<Icon name="down" size={15} /></summary>
      <nav aria-label={fr ? 'Guerre de succession' : 'Succession War'}>
        {#each warViews as v (v)}
          <a
            aria-current={v === 'cases' ? 'page' : undefined}
            href={$link(warPages[v].path + '?chapter=' + chapter)}>{warTabs[v][fr ? 1 : 0]}</a
          >
        {/each}
        <a href={$link('/scenarios?chapter=' + chapter)}>{fr ? 'Scénarios' : 'Scenarios'}</a>
      </nav>
    </details>
    {#if file}<span class="slash">/</span><strong>{file.name}</strong>{/if}
    <div class="context-actions">
      {#if file && reference}
        <a
          href={$link(
            '/timeline?chapter=' +
              reference.chapter +
              (reference.event ? '#event-' + reference.event : ''),
          )}>{fr ? 'Chronologie' : 'Timeline'} <Icon name="out" size={13} /></a
        >
        {#if shipUrl}<a href={$link(shipUrl)}
            >{fr ? 'Ouvrir sur la carte' : 'Open on map'} <Icon name="arrow" size={15} /></a
          >{/if}
      {/if}
    </div>
    <form method="get" action={$link('/war/mysteries')}>
      {#if file}<input type="hidden" name="case" value={file.key} />{/if}
      <label class="basis"
        ><Icon name="book" size={17} />Ch. {chapter}<Icon name="down" size={14} />
        <select
          name="chapter"
          aria-label={fr ? 'Dernier chapitre lu' : 'Last chapter read'}
          value={chapter}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
        >
          {#each chapters as ch (ch)}<option value={ch}>{fr ? 'Chapitre' : 'Chapter'} {ch}</option
            >{/each}
        </select>
      </label>
      <noscript><button type="submit">{fr ? 'Afficher' : 'Show'}</button></noscript>
    </form>
  </div>
  {#if desk && file}
    <div class="worktop" class:reading={desk.mode !== 'board'} bind:this={entry}>
      <div class="question">
        <button
          type="button"
          class="viewfinder"
          onclick={() => change(desk.mode === 'plan' ? 'board' : 'plan')}
          aria-label={fr ? 'Afficher le lieu' : 'View location'}
        >
          <img src={'/photos/' + file.photo + '.webp'} alt="" />
          <span><Icon name="plan" size={16} />{file.room}</span>
        </button>
        <div class="case-state">
          <span>{fr ? 'Dossier' : 'Case'} {two(index + 1)}</span>
          <i></i>
          {file.resolved ? (fr ? 'Résolu' : 'Solved') : fr ? 'Ouvert' : 'Open'}
        </div>
        <h1>{file.question}</h1>
        <p class="lede">{file.intro}</p>
      </div>
      <div class="evidence">
        <div class="clue-counter">
          <h2>
            {fr ? 'Indices' : 'Clues'}
            <span>{desk.active.length}/{file.clues.length}</span>
          </h2>
          <button onclick={() => desk.flipAll()}
            >{desk.work.ignored.length
              ? fr
                ? 'Tout retenir'
                : 'Select all'
              : fr
                ? 'Tout retirer'
                : 'Clear all'}</button
          >
        </div>
        <div class="clue-stack" bind:this={sources}>
          {#each file.clues as clue, i (i)}
            {@const expanded = desk.focus === i}
            <article class:expanded class:omitted={!desk.active.includes(i)}>
              <div class="clue-row">
                <label class="retain">
                  <input
                    type="checkbox"
                    checked={desk.active.includes(i)}
                    aria-label={clue.title}
                    onchange={() => desk.mark(i)}
                  />
                  <span></span>
                </label>
                <button aria-expanded={expanded} onclick={() => inspect(i)}>{clue.title}</button>
                <a href={$link('/chapters/' + clue.chapter)}
                  >Ch. {clue.chapter} <Icon name="out" size={12} /></a
                >
              </div>
              {#if expanded}
                <p>{clue.detail}</p>
                <div class="references">
                  {#if clue.event}<a href={$link('/events/' + clue.event)}
                      >{fr ? 'Événement' : 'Event'} ↗</a
                    >{/if}
                  <a
                    href={$link(
                      '/timeline?chapter=' +
                        clue.chapter +
                        (clue.event ? '#event-' + clue.event : ''),
                    )}>{fr ? 'Chronologie' : 'Timeline'} ↗</a
                  >
                </div>
              {/if}
            </article>
          {/each}
        </div>
        <div class="desk-actions">
          {#if desk.mode === 'board'}
            <button class="cta" onclick={() => change('compare')}
              >{fr ? 'Comparer les hypothèses' : 'Compare theories'}<Icon name="arrow" /></button
            >
          {:else}
            <button class="cta" onclick={() => change('board')}
              ><Icon name="back" />{fr ? 'Revenir à la scène' : 'Back to scene'}</button
            >
          {/if}
          {#if !desk.stored}<small role="status"
              >{fr
                ? 'Stockage indisponible sur cet appareil.'
                : 'Storage unavailable on this device.'}</small
            >{/if}
        </div>
      </div>
      <div class="workspace" class:reading={desk.mode !== 'board'}>
        {#if desk.mode === 'board'}<Board {desk} {fr} />
        {:else if desk.mode === 'compare'}<Compare {desk} {fr} />
        {:else if desk.mode === 'plan'}<Plan {desk} {fr} />
        {:else}<Notes {desk} {fr} />{/if}
      </div>
    </div>
  {:else}
    <section class="closed">
      <h1>{fr ? 'Mystères' : 'Mysteries'}</h1>
      <p>
        {fr
          ? 'Aucun dossier ne contient d’indice à ce stade de votre lecture.'
          : 'No evidence is available at this point in your reading.'}
      </p>
      <a href={$link('/war?chapter=' + chapter)}
        >{fr ? 'Guerre de succession' : 'Succession War'} →</a
      >
    </section>
  {/if}
</div>
