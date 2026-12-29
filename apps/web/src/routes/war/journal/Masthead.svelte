<script lang="ts">
  import { link } from '$lib/i18n'
  import type { PageData } from '../$types'
  import Icon from '../../theories/workspace/Icon.svelte'
  import { afterNavigate } from '$app/navigation'
  let {
    fr,
    title,
    back,
    section,
    range,
    bookmarks,
    folded,
    reveal,
  }: {
    fr: boolean
    title: string
    back?: string
    section: string
    range: Pick<PageData, 'since' | 'chapter' | 'max' | 'query'>
    bookmarks: string
    folded: boolean
    reveal: () => void
  } = $props()
  const savedLabel = $derived(fr ? 'Favoris' : 'Bookmarks')
  const periodLabel = $derived(fr ? 'Chapitres à afficher' : 'Select chapters')
  let period = $state<HTMLButtonElement>()
  let open = $state(false)
  let from = $derived(range.since)
  let through = $derived(range.chapter)
  const min = $derived(Math.min(340, range.since))
  function togglePeriod() {
    from = range.since
    through = range.chapter
    open = !open
  }
  function outside(event: Event) {
    if (event.target instanceof Element && !event.target.closest('[data-journal-period]'))
      open = false
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      open = false
      period?.focus()
    }
  }
  afterNavigate(() => {
    open = false
  })
</script>

<svelte:window onkeydown={escape} onpointerdown={outside} onfocusin={outside} />
<header class="mast">
  {#if back}
    <a class="return" href={back}><Icon name="back" />{title}</a>
  {:else}
    <h1>{title}</h1>
  {/if}
  <div class="controls">
    <div data-journal-period>
      <button
        class="period"
        aria-label={periodLabel + ' · ' + range.since + ' – ' + range.chapter}
        aria-expanded={open}
        bind:this={period}
        onclick={togglePeriod}
      >
        <Icon name="book" size={16} />Ch. {range.since}{range.since !== range.chapter
          ? ' – ' + range.chapter
          : ''}<Icon name="down" size={15} />
      </button>
      {#if open}
        <form class="popover range" action={$link('/war')} method="GET">
          <h2>{periodLabel}</h2>
          {#if section !== 'summary'}<input type="hidden" name="section" value={section} />{/if}
          {#if range.query}<input type="hidden" name="q" value={range.query} />{/if}
          <label
            >{fr ? 'Du chapitre' : 'From chapter'}
            <input
              name="since"
              type="number"
              {min}
              max={range.max}
              required
              bind:value={from}
              onchange={() => {
                if (through < from) through = from
              }}
            />
          </label>
          <label
            >{fr ? 'Au chapitre' : 'To chapter'}
            <input
              name="chapter"
              type="number"
              {min}
              max={range.max}
              required
              bind:value={through}
              onchange={() => {
                if (through < from) from = through
              }}
            />
          </label>
          <a href={$link('/war')}>{fr ? 'Réinitialiser' : 'Reset'}</a>
          <button class="bw-soft">{fr ? 'Afficher' : 'Show'}</button>
        </form>
      {/if}
    </div>
    <span class="hair"></span>
    <a
      class="saved"
      href={bookmarks}
      aria-label={savedLabel}
      aria-current={section === 'saved' ? 'page' : undefined}
    >
      <Icon name="bookmark" size={15} filled={section === 'saved'} /><span>{savedLabel}</span>
    </a>
    {#if folded}
      <button
        aria-label={fr ? 'Afficher les repères' : 'Show references'}
        onclick={() => {
          reveal()
        }}><Icon name="openRight" /></button
      >
    {/if}
  </div>
</header>
