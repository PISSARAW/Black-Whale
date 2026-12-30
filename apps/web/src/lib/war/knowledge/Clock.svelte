<script lang="ts">
  import { untrack } from 'svelte'
  import type { Inquiry } from './inquiry.svelte'
  import Icon from '../desk/Icon.svelte'
  let { book, change }: { book: Inquiry; change: (n: number) => void } = $props()
  let position = $state(untrack(() => book.range.chapter))
  const dates = $derived(
    Array.from({ length: book.range.max - book.min + 1 }, (_, i) => book.min + i),
  )
  const events = $derived(
    new Set((book.mode === 'pov' ? book.history : book.selection).map((e) => e.revealed)),
  )
  const pct = (n: number) => ((n - book.min) * 100) / Math.max(1, dates.length - 1) + '%'
</script>

<div class="kw-clock">
  <div class="kw-time">
    <button
      aria-label={book.fr ? 'Chapitre précédent' : 'Previous chapter'}
      disabled={position <= book.min}
      onclick={() => change(position - 1)}><Icon name="back" /></button
    >
    <label
      ><Icon name="book" size={17} />Ch. {position}<Icon name="down" size={14} />
      <select
        aria-label={book.fr ? 'Chapitre' : 'Chapter'}
        value={position}
        onchange={(e) => change(Number(e.currentTarget.value))}
      >
        {#each dates.slice().reverse() as n (n)}<option value={n}
            >{book.fr ? 'Chapitre' : 'Chapter'} {n}</option
          >{/each}
      </select>
    </label>
    <button
      aria-label={book.fr ? 'Chapitre suivant' : 'Next chapter'}
      disabled={position >= book.range.max}
      onclick={() => change(position + 1)}><Icon name="right" /></button
    >
  </div>
  <div class="kw-scale" style:--pos={pct(position)} style:--start={pct(book.since)}>
    {#each dates as n (n)}
      <span
        class:major={n % 10 === 0}
        class:past={n <= position && n >= book.since}
        class:marked={events.has(n)}
        style:left={pct(n)}
      >
        {#if n % 10 === 0}<small>{n}</small>{/if}
      </span>
    {/each}
    <input
      type="range"
      min={book.min}
      max={book.range.max}
      disabled={dates.length <= 1}
      bind:value={position}
      aria-label={book.fr ? 'Parcourir les chapitres' : 'Browse chapters'}
      onchange={(e) => change(Number(e.currentTarget.value))}
    />
  </div>
</div>
