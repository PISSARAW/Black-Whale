<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Log } from './book.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'
  import { sections, editionUrl, journalUrl, type Section } from './entries'
  let { book, section, back }: { book: Log; section: Section; back?: string } = $props()
  const fr = $derived(book.fr)
  const range = $derived(book.range)
  const issue = $derived(book.panel.edition.issues.at(-1))
  const numbers = $derived(
    Array.from({ length: Math.max(0, range.max - 339) }, (_, i) => range.max - i),
  )
  const journal = $derived(fr ? 'Journal de bord' : 'Ship’s log')
  const links: Section[] = ['summary', 'board', 'threads', 'timeline', 'crossings', 'archive']
  let from = $derived(range.since)
  let through = $derived(range.chapter)
  let expanded = $state(false)
  let menu = $state<HTMLDivElement>()
  function close(e: Event) {
    if (menu && !menu.contains(e.target as Node)) expanded = false
  }
  function exit(e: KeyboardEvent) {
    if (e.key === 'Escape' && expanded) {
      e.preventDefault()
      expanded = false
      menu?.querySelector('button')?.focus()
    }
  }
</script>

<svelte:window onpointerdown={close} onfocusin={close} onkeydown={exit} />
<header class="folio">
  <div class="mast">
    <div class="issue-picker">
      {#each [-1, 0, 1] as step (step)}
        {@const n = range.chapter + step}
        {#if step === 0}
          <div bind:this={menu} class="range-menu">
            <button
              aria-expanded={expanded}
              onclick={() => {
                from = range.since
                through = range.chapter
                expanded = !expanded
              }}
              class="period"
              aria-label={(fr ? 'Chapitres à afficher' : 'Select chapters') +
                ' · ' +
                range.since +
                ' – ' +
                range.chapter}
            >
              {fr ? 'Chapitre' : 'Chapter'}
              {range.chapter}<Icon name="down" size={14} />
            </button>{#if expanded}
              <form class="range-pop" action={$link('/war')} method="GET">
                {#if section !== 'summary'}<input
                    type="hidden"
                    name="section"
                    value={section}
                  />{/if}
                {#if range.query}<input type="hidden" name="q" value={range.query} />{/if}
                <strong>{fr ? 'Chapitres à afficher' : 'Select chapters'}</strong>
                <label
                  >{fr ? 'Du chapitre' : 'From chapter'}<input
                    name="since"
                    type="number"
                    min={Math.min(340, range.since)}
                    max={range.max}
                    required
                    bind:value={from}
                    onchange={() => {
                      if (through < from) through = from
                    }}
                  /></label
                >
                <label
                  >{fr ? 'Au chapitre' : 'To chapter'}<input
                    name="chapter"
                    list="available-issues"
                    type="number"
                    min={Math.min(340, range.since)}
                    max={range.max}
                    required
                    bind:value={through}
                    onchange={() => {
                      if (through < from) from = through
                    }}
                  /></label
                >
                <datalist id="available-issues"
                  >{#each numbers as chapter (chapter)}<option value={chapter}
                    ></option>{/each}</datalist
                >
                <a href={$link('/war')}>{fr ? 'Réinitialiser' : 'Reset'}</a><button
                  >{fr ? 'Afficher' : 'Apply'}</button
                >
              </form>
            {/if}
          </div>
        {:else}
          {@const label =
            step < 0
              ? fr
                ? 'Édition précédente'
                : 'Previous edition'
              : fr
                ? 'Édition suivante'
                : 'Next edition'}
          {#if n >= 340 && n <= range.max}
            <a
              class:flip={step < 0}
              href={$link(editionUrl(range, n))}
              aria-label={label}
              title={label}><Icon name="right" size={18} /></a
            >
          {:else}<button disabled class:flip={step < 0} aria-label={label}
              ><Icon name="right" size={18} /></button
            >{/if}
        {/if}
      {/each}
    </div>
    {#if back}
      <a class="nameplate" href={$link(journalUrl(range, 'summary'))}>{journal}</a>
    {:else}<h1 class="nameplate">{journal}</h1>{/if}
    <div class="issue-date">
      {#if issue?.date}
        <time datetime={issue.date}
          >{new Date(issue.date + 'T12:00:00Z').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
          })}</time
        >
      {:else}{issue?.title ?? 'Hunter × Hunter'}{/if}
      {#if book.folded}<button
          aria-label={fr ? 'Afficher les repères' : 'Show references'}
          onclick={() => book.toggle('folded')}><Icon name="openRight" /></button
        >{/if}
    </div>
  </div>
  <nav class="bw-tabs" aria-label={fr ? 'Rubriques' : 'Sections'}>
    {#each links as tab (tab)}
      <a
        aria-current={section === tab && !range.query ? 'page' : undefined}
        href={$link(journalUrl(range, tab))}>{sections[tab][fr ? 0 : 1]}</a
      >
    {/each}
  </nav>
</header>
