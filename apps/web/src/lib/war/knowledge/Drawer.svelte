<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { link } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { nameOf, unique, sceneTime, groups, shelves, type Shelf, type Evidence } from './types'
  import type { Inquiry } from './inquiry.svelte'
  import Face from './Face.svelte'
  import Icon from '../desk/Icon.svelte'
  import './drawer.css'
  let { book, change }: { book: Inquiry; change: (n: number) => void } = $props()
  let modal: HTMLDialogElement
  const fr = $derived(book.fr)
  const names = $derived(readingCopy[fr ? 'fr' : 'en'].states)
  const current = $derived(book.side)
  const person = (e: Evidence) => e.actor ?? book.people.find((w) => w.id === 'reader')!
  const history = $derived(
    book.window.filter((e) => e.topic === current?.topic).sort((a, b) => a.revealed - b.revealed),
  )
  const rows = $derived(book.drawer === 'archive' ? book.history : book.selection)
  const titles = $derived({
    filters: fr ? 'Filtres' : 'Filters',
    source: fr ? 'Source' : 'Source',
    trail: fr ? 'Qui le sait ?' : 'Who knows?',
    subjects: fr ? 'Index des faits' : 'Fact index',
    search: fr ? 'Résultats' : 'Results',
    archive: book.person ? nameOf(book.person) : '',
    '': '',
  })
  const shelfOptions = Object.keys(shelves) as Shelf[]
  onMount(() => {
    const dialog = modal
    dialog.showModal()
    return () => dialog.close()
  })
  $effect(() => {
    if (book.drawer) void tick().then(() => modal?.scrollTo(0, 0))
  })
  function dismiss() {
    book.drawer = ''
  }
  function show(e: Evidence) {
    if (!book.filtered.includes(e)) book.reset()
    book.jump(e)
  }
</script>

<dialog
  class="kw-drawer"
  bind:this={modal}
  aria-labelledby="kw-drawer-title"
  oncancel={dismiss}
  onclick={(e) => {
    if (e.target === modal) dismiss()
  }}
>
  <div class="kw-sheet">
    <header>
      <h2 id="kw-drawer-title">{titles[book.drawer]}</h2>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={dismiss}
        ><Icon name="close" size={22} /></button
      >
    </header>
    {#if book.drawer === 'filters'}
      {#if book.mode === 'compare'}
        <fieldset>
          <legend
            >{fr
              ? 'Comparer jusqu’à quatre points de vue'
              : 'Compare up to four viewpoints'}</legend
          >
          <div class="kw-picks">
            {#each book.available as w (w.id)}
              {@const selected = book.peers.some((p) => p.id === w.id)}
              <button
                aria-pressed={selected}
                disabled={(!selected && book.peers.length >= 4) ||
                  (selected && book.peers.length === 1)}
                onclick={() => book.toggle(w.id)}
              >
                <Face person={w} /><span>{nameOf(w)}</span>{#if selected}<Icon
                    name="check"
                    size={16}
                  />{/if}
              </button>
            {/each}
          </div>
        </fieldset>
      {/if}
      <div class="kw-options">
        <label
          >{fr ? 'Sélection' : 'Selection'}
          <select bind:value={book.shelf}
            >{#each shelfOptions as s (s)}<option value={s}>{shelves[s][book.lang]}</option
              >{/each}</select
          >
        </label>
        <label
          >{fr ? 'Intrigue' : 'Storyline'}
          <select bind:value={book.theme}
            ><option value="">{fr ? 'Toutes les intrigues' : 'All storylines'}</option>
            {#each book.themes as id (id)}<option value={id}
                >{book.records.find((e) => e.story === id)?.storyLabel}</option
              >{/each}</select
          >
        </label>
        <label
          >{fr ? 'Faction' : 'Faction'}
          <select bind:value={book.group}
            ><option value="">{fr ? 'Toutes les factions' : 'All factions'}</option>
            {#each unique(book.data.actors.map((w) => w.group)) as g (g)}<option value={g}
                >{groups[g][book.lang]}</option
              >{/each}
          </select>
        </label>
        <label
          >{fr ? 'Origine de l’information' : 'How they know'}
          <select bind:value={book.nature}>
            <option value="">{fr ? 'Toutes les origines' : 'All sources'}</option>
            {#each Object.entries(names) as [v, label] (v)}<option value={v}>{label}</option>{/each}
          </select>
        </label>
        <div class="kw-dates">
          <label
            >{fr ? 'Du chapitre' : 'From chapter'}
            <select
              value={book.since}
              onchange={(e) => (book.since = Number(e.currentTarget.value))}
            >
              {#each Array.from({ length: book.range.chapter - book.min + 1 }, (_, i) => book.min + i) as n (n)}<option
                  value={n}>{n}</option
                >{/each}
            </select>
          </label>
          <label
            >{fr ? 'Au chapitre' : 'Through chapter'}
            <select
              value={book.range.chapter}
              onchange={(e) => change(Number(e.currentTarget.value))}
            >
              {#each Array.from({ length: book.range.max - book.since + 1 }, (_, i) => book.range.max - i) as n (n)}<option
                  value={n}>{n}</option
                >{/each}
            </select>
          </label>
        </div>
      </div>
      <footer>
        <button
          onclick={() => {
            book.reset()
          }}>{fr ? 'Réinitialiser' : 'Reset'}</button
        >
        <button onclick={dismiss}
          >{fr ? 'Afficher' : 'Show'} ({book.selection.length}) <Icon
            name="arrow"
            size={16}
          /></button
        >
      </footer>
    {:else if book.drawer === 'source' && current}
      <div class="kw-citation">
        <small>{current.storyLabel} · Ch. {current.chapter}</small>
        <h3>{current.label}</h3>
        <div class="kw-signature">
          <Face person={person(current)} />{nameOf(person(current))} · {names[current.state]}
        </div>
        <p>{current.fact}</p>
        {#if current.revealed !== current.chapter}<p>
            {fr ? 'Scène révélée au chapitre' : 'Scene revealed in chapter'}
            {current.revealed}.
          </p>{/if}
        <a class="kw-original" href={$link(current.source.href)}
          ><Icon name="book" /><span>{current.source.label} · Ch. {current.chapter}</span><Icon
            name="out"
            size={15}
          /></a
        >
        <div class="kw-links">
          <a href={$link(sceneTime(current))}
            >{fr ? 'Chronologie' : 'Timeline'} <Icon name="out" size={14} /></a
          >
          {#if current.chapter >= 358}<a href={$link('/ship?eventId=' + current.eventId)}
              >{fr ? 'Voir sur le navire' : 'View on ship'}<Icon name="out" size={14} /></a
            >{/if}
        </div>
        <button class="kw-follow" onclick={() => book.inspect(current)}
          >{fr ? 'Qui le sait ?' : 'Who knows?'}<Icon name="arrow" size={16} /></button
        >
      </div>
    {:else if book.drawer === 'trail' && current}
      <div class="kw-citation">
        <small>{current.storyLabel}</small>
        <h3>{current.label}</h3>
        {#if history.every((e) => e.state === 'reader')}
          <p>
            {fr
              ? 'Cette révélation est réservée au lecteur. Elle n’est attribuée à aucun personnage.'
              : 'This is disclosed to the reader. It is not attributed to any character.'}
          </p>
        {:else if history.length > 1 && history.every((e) => e.state === 'inferred')}
          <p>
            {fr
              ? 'Ces déductions sont documentées séparément. Aucun échange entre les témoins n’est établi.'
              : 'These deductions are recorded separately. No exchange between the observers is established.'}
          </p>
        {/if}
      </div>
      <div class="kw-track">
        {#each history as e (e.id)}
          <article>
            <small>Ch. {e.chapter} · {names[e.state]}</small>
            <div class="kw-path">
              {#if e.informant}
                <span><Face person={e.informant} />{nameOf(e.informant)}</span>
                <Icon name="arrow" size={16} />
              {/if}
              <button onclick={() => show(e)}><Face person={person(e)} />{nameOf(person(e))}</button
              >
            </div>
            <p>{e.fact}</p>
            <button class="kw-follow" onclick={() => book.inspect(e, 'source')}
              >{fr ? 'Voir la source' : 'View source'}<Icon name="right" size={15} /></button
            >
          </article>
        {/each}
      </div>
    {:else}
      {#if book.drawer === 'search'}<p class="kw-question">{book.query}</p>{/if}
      {#if book.drawer === 'subjects'}
        {#each unique(rows.map((e) => e.topic)) as topic (topic)}
          {@const entries = rows.filter((e) => e.topic === topic)}
          {@const e = entries[0]}
          <button class="kw-entry" onclick={() => book.inspect(e)}>
            <span><small>{e.storyLabel} · Ch. {e.chapter}</small><b>{e.label}</b></span>
            <Icon name="right" size={16} />
          </button>
        {:else}<p>
            {fr ? 'Aucun fait dans cette sélection.' : 'No facts in this selection.'}
          </p>{/each}
      {:else}
        {#each rows as e (e.id)}
          <button class="kw-entry" class:active={e.id === book.current?.id} onclick={() => show(e)}>
            {#if book.drawer !== 'archive'}<Face person={person(e)} />{/if}
            <span
              ><small
                >{book.drawer === 'archive' ? names[e.state] : nameOf(person(e))} · Ch. {e.chapter}</small
              ><b>{e.label}</b></span
            >
            <Icon name="right" size={16} />
          </button>
        {:else}<p>
            {fr ? 'Aucun fait dans cette sélection.' : 'No facts in this selection.'}
          </p>{/each}
      {/if}
    {/if}
  </div>
</dialog>
