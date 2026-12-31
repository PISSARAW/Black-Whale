<script lang="ts">
  import { base } from '$app/paths'
  import { link } from '$lib/i18n'
  import { tick } from 'svelte'
  import { foldSearch } from '@black-whale/archive/search/text'
  import { pages, sections, urlFor, type Section } from './reading'
  import type { Reel } from './reel.svelte'
  import Portrait from '../theories/workspace/Portrait.svelte'
  import Icon from '../theories/workspace/Icon.svelte'
  import Glyph from './Glyph.svelte'
  import Reader from './Reader.svelte'
  import Situation from './Situation.svelte'
  import Atlas from './Atlas.svelte'
  let { book }: { book: Reel } = $props()
  let dialog = $state<HTMLDialogElement>(),
    search = $state('')
  const d = $derived(book.data),
    fr = $derived(book.fr),
    page = $derived(book.panel)
  const title = $derived(page ? pages[page][book.lang] : '')
  const options = $derived(page === 'decks' ? book.decks : [...book.groups, ...book.cast])
  const film = $derived(book.film)
  function choose(s: Section) {
    if (s === 'all') book.choose('')
    else book.open(s)
  }
  $effect(() => {
    const key = page
    if (!key) {
      dialog?.close()
      return
    }
    search = ''
    if (dialog && !dialog.open) dialog.showModal()
    void tick().then(() => {
      const body = dialog?.querySelector('.contents')
      if (!body) return
      body.scrollTop = 0
      if (key === 'reading') {
        const selected = body.querySelector<HTMLElement>('[data-current=true]')
        if (selected) body.scrollTop = Math.max(0, selected.offsetTop - 160)
      }
    })
  })
</script>

<dialog
  class="recap-dialog"
  class:video={page === 'film'}
  bind:this={dialog}
  aria-label={title}
  oncancel={() => book.open()}
  onclick={(e) => {
    if (e.target === dialog) book.open()
  }}
>
  <div class="sheet">
    <header>
      {#if page !== 'menu'}<button
          aria-label={fr ? 'Menu du récapitulatif' : 'Recap menu'}
          onclick={() => book.open(page === 'film' ? 'cinema' : 'menu')}
          ><Glyph name="left" /></button
        >{/if}
      <h2>{title}</h2>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => book.open()}
        ><Icon name="close" size={22} /></button
      >
    </header>
    <div class="contents">
      {#if page === 'menu'}
        {#each Object.keys(sections) as s (s)}
          <button
            class="choice"
            onclick={() => choose(s as Section)}
            disabled={!d.scenes.length && s !== 'cinema'}
          >
            {sections[s as Section][book.lang]}<Icon name="right" />
          </button>
        {/each}
      {:else if page === 'recent' || page === 'now'}<Situation {book} />
      {:else if page === 'plots'}
        {#each d.topics as t (t.id)}
          <a class="choice" href={$link(urlFor(t.id, d.chapter))}>
            {#if t.actor}<Portrait actor={t.actor} size={38} />{:else}<Icon name="ship" />{/if}
            {t.label}<Icon name="right" /></a
          >
        {/each}
      {:else if page === 'people' || page === 'decks'}
        {#if page === 'people'}<input
            type="search"
            bind:value={search}
            placeholder={fr ? 'Personnage ou faction' : 'Character or faction'}
            aria-label={fr ? 'Personnage ou faction' : 'Character or faction'}
          />{/if}
        {#each options.filter((t) => foldSearch(t.name).includes(foldSearch(search))) as t (t.id)}
          <button class="choice" onclick={() => book.choose(t.id)}>
            {#if t.id.startsWith('actor:')}<Portrait actor={t.id.slice(6)} size={39} />{:else}<Icon
                name={page === 'decks' ? 'ship' : 'folder'}
              />{/if}
            {t.name}<Icon name="right" />
          </button>
        {:else}<p>
            {fr ? 'Aucun résultat pour ce chapitre.' : 'No matches at this chapter.'}
          </p>{/each}
      {:else if page === 'map' || page === 'detail'}<Atlas {book} />
      {:else if page === 'reading'}<Reader {book} />
      {:else if page === 'cinema'}
        {#if book.current}<button
            class="choice"
            onclick={() => {
              book.format('long')
              book.toggle()
            }}
            ><Glyph name="movie" />{fr ? 'Revoir les moments clés' : 'Replay key moments'}<Icon
              name="right"
            /></button
          >{/if}
        {#each d.films as item (item.href)}
          <button
            class="movie"
            onclick={() => {
              book.film = item
              book.open('film')
            }}
            ><img src={base + item.poster} alt="" /><span
              ><small>Ch. {item.first} – {item.end}</small>{item.title}</span
            ></button
          >
        {:else}<p>
            {fr ? 'Aucun film disponible à ce chapitre.' : 'No films available at this chapter.'}
          </p>{/each}
      {:else if page === 'film' && film}
        {#if film.trailer}
          <video
            controls
            playsinline
            preload="metadata"
            poster={base + film.poster}
            src={base + film.trailer}
          >
            <track
              kind="captions"
              label={fr ? 'Français' : 'English'}
              srclang={fr ? 'fr' : 'en'}
              src={base + film.captions}
            />
          </video>
        {:else}<img class="cinema-cover" src={base + film.poster} alt="" />{/if}
        <h3>{film.title}</h3>
        <p>{film.text}</p>
        <a class="choice" href={$link(film.href)}>Black Whale Cinema ↗</a>
      {/if}
    </div>
  </div>
</dialog>
