<script lang="ts">
  import { onMount } from 'svelte'
  import { edit, readBook, save, type Book } from './book'
  export let id: string
  export let fr: boolean
  export let cap: number | null = null
  $: href = '?place=' + encodeURIComponent(id) + (cap === null ? '' : '&chapter=' + cap)
  let b: Book = { favorites: [], recent: [], trail: [] }
  let ok = true
  function update(list: keyof Book) {
    b = edit(readBook(), list, id)
    ok = save(b)
    if (ok) window.dispatchEvent(new Event('earth-book-changed'))
  }
  onMount(() => {
    const refresh = () => (b = readBook())
    update('recent')
    window.addEventListener('earth-book-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('earth-book-changed', refresh)
      window.removeEventListener('storage', refresh)
    }
  })
</script>

<div>
  <button aria-pressed={b.favorites.includes(id)} on:click={() => update('favorites')}
    >{b.favorites.includes(id) ? '★' : '☆'} {fr ? 'Favori' : 'Favorite'}</button
  >
  <button aria-pressed={b.trail.includes(id)} on:click={() => update('trail')}
    >{b.trail.includes(id) ? '−' : '+'} {fr ? 'Parcours' : 'Route'}</button
  >
  <a {href}>{fr ? 'Lien du lieu' : 'Place link'} ↗</a><a
    href={(fr ? '/fr' : '') + '/hunter#earth-book'}>Hunter ID ↗</a
  >
  {#if !ok}<small>{fr ? 'Stockage indisponible' : 'Storage unavailable'}</small>{/if}
</div>

<style>
  div {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    font-size: 0.85rem;
    margin: 0.5rem 0;
  }
  button {
    background: #10232d;
    border: 1px solid #41565f;
    color: inherit;
    padding: 0.5rem;
    border-radius: 0.5rem;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    color: #edcf83;
  }
</style>
