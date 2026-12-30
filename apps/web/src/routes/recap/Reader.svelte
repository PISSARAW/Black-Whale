<script lang="ts">
  import { link } from '$lib/i18n'
  import type { Reel } from './reel.svelte'
  import Icon from '../theories/workspace/Icon.svelte'
  let { book }: { book: Reel } = $props()
  const fr = $derived(book.fr)
</script>

<div
  class="reader"
  class:day={book.day}
  class:roman={book.serif}
  style:--reading-size={book.size + 'px'}
>
  <div class="typography">
    <button
      aria-label={fr ? 'Réduire le texte' : 'Smaller text'}
      disabled={book.size <= 15}
      onclick={() => book.size--}>A−</button
    >
    <button
      aria-label={fr ? 'Agrandir le texte' : 'Larger text'}
      disabled={book.size >= 28}
      onclick={() => book.size++}>A+</button
    >
    <button aria-pressed={book.serif} onclick={() => (book.serif = !book.serif)}
      >{book.serif ? 'Serif' : 'Sans serif'}</button
    >
    <button
      aria-label={fr ? 'Changer le papier' : 'Change paper'}
      onclick={() => (book.day = !book.day)}><Icon name={book.day ? 'moon' : 'sun'} /></button
    >
  </div>
  <div class="formats">
    {#each ['quick', 'long', 'archive'] as mode, i (mode)}
      <button
        aria-pressed={book.mode === mode}
        onclick={() => {
          book.format(i === 0 ? 'quick' : i === 1 ? 'long' : 'archive')
          book.panel = 'reading'
        }}
      >
        {(fr
          ? ['L’essentiel', 'Version longue', 'Intégrale']
          : ['Highlights', 'Full recap', 'All scenes'])[i]}</button
      >
    {/each}
  </div>
  {#each book.list as shot (shot.id)}
    <section class="passage" data-current={book.current === shot}>
      <small>{fr ? 'Chapitre' : 'Chapter'} {shot.issue}</small>
      <h3>{shot.label}</h3>
      <p>{book.mode === 'quick' ? shot.line : shot.body}</p>
      <nav>
        <a href={$link(shot.href)}>Source ↗</a><button onclick={() => book.jump(shot)}
          >{fr ? 'Reprendre ici' : 'Resume here'}</button
        >
      </nav>
    </section>
  {/each}
</div>
