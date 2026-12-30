<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import Icon from '../../theories/workspace/Icon.svelte'
  import { journalUrl, matches, sections, type Section } from './entries'
  import type { Log } from './book.svelte'
  let { book, section }: { book: Log; section: Section } = $props()
  const fr = $derived(book.fr)
  const label = $derived(fr ? 'Rechercher dans le journal' : 'Search the log')
  const tabs = ['mine', 'saved'] as const
  const eye = $derived(
    book.hidden
      ? fr
        ? 'Afficher les panneaux'
        : 'Show panels'
      : fr
        ? 'Masquer les panneaux'
        : 'Hide panels',
  )
  let term = $derived(book.range.query)
  let active = $state(false)
  let open = $state(false)
  let input = $state<HTMLInputElement>()
  let launch = $state<HTMLButtonElement>()
  let form = $state<HTMLFormElement>()
  let cursor = $state(-1)
  const items = $derived(open && term.trim() ? matches(book.entries, term, fr).slice(0, 6) : [])
  function dismiss(e: Event) {
    if (!form?.contains(e.target as Node)) open = false
  }
  async function search(start: boolean) {
    active = start
    open = start
    await tick()
    if (start) input?.focus()
    else launch?.focus()
  }
  function keys(e: KeyboardEvent) {
    if (e.key === 'Escape' && (active || open)) {
      e.preventDefault()
      void search(false)
      input?.blur()
    }
    if (items.length) choose(e)
  }
  function choose(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      cursor = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    }
    if (e.key === 'Enter' && cursor >= 0) {
      e.preventDefault()
      form?.querySelectorAll('a')[cursor]?.click()
    }
  }
</script>

<svelte:window onpointerdown={dismiss} onfocusin={dismiss} />
<div class="press-tools" class:active>
  {#if !book.hidden}
    <button class="launch" aria-label={label} bind:this={launch} onclick={() => search(true)}
      ><Icon name="search" /></button
    >
    <form method="GET" action={$link('/war')} role="search" bind:this={form}>
      <input type="hidden" name="since" value={book.range.since} />
      <input type="hidden" name="chapter" value={book.range.chapter} />
      <button aria-label={fr ? 'Rechercher' : 'Search'}><Icon name="search" /></button>
      <input
        type="search"
        name="q"
        maxlength="120"
        bind:this={input}
        onkeydown={keys}
        bind:value={term}
        autocomplete="off"
        placeholder={label}
        aria-label={label}
        onfocus={() => (open = true)}
        oninput={() => {
          open = true
          cursor = -1
        }}
      />
      <button
        type="button"
        class="dismiss"
        aria-label={fr ? 'Fermer' : 'Close'}
        onclick={() => search(false)}><Icon name="close" /></button
      >
      {#if open && term.trim()}
        <div class="bw-suggestions">
          {#each items as item, i (item.id)}
            <a
              class:chosen={cursor === i}
              href={$link(journalUrl(book.range, 'summary', { item, query: term.trim() }))}
              >{item.journal.heading}<small>Ch. {item.number} · {item.thread}</small></a
            >
          {:else}<p>
              {fr ? 'Aucun résultat dans cette période.' : 'No results in this period.'}
            </p>{/each}
        </div>
      {/if}
    </form>
    {#each tabs as tab (tab)}
      <a
        href={$link(journalUrl(book.range, tab))}
        aria-current={section === tab ? 'page' : undefined}
        aria-label={sections[tab][fr ? 0 : 1]}
      >
        <Icon
          name={tab === 'mine' ? 'newspaper' : 'bookmark'}
          filled={tab === 'saved' && section === tab}
        />
        <span>{sections[tab][fr ? 0 : 1]}</span>
        {#if tab === 'mine' && book.alerts && book.unread.length}<b>{book.unread.length}</b>{/if}
      </a>
    {/each}
    <button
      aria-label={book.earth ? 'La Traversée' : 'Hunter Earth'}
      title={book.earth ? 'La Traversée' : 'Hunter Earth'}
      onclick={() => book.toggle('earth')}><Icon name={book.earth ? 'ship' : 'globe'} /></button
    >
    {@const theme = book.night ? (fr ? 'Mode jour' : 'Light mode') : fr ? 'Mode nuit' : 'Dark mode'}
    <button aria-label={theme} title={theme} onclick={() => book.toggle('night')}
      ><Icon name={book.night ? 'sun' : 'moon'} /></button
    >
  {/if}

  <button aria-label={eye} title={eye} onclick={() => (book.hidden = !book.hidden)}
    ><Icon name={book.hidden ? 'show' : 'hide'} /></button
  >
</div>
