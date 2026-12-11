<script lang="ts">
  import type { CardStage } from './stage'
  import { owned, type Book } from '../book'
  import { reward } from '../activities'
  import { catchFish, dealHands, monsters, resolvePoker, sellResource } from './encounters'

  let {
    book,
    site,
    report,
    stage,
    capture,
  }: {
    book: Book
    site: string
    report: (message: string) => void
    stage?: CardStage
    capture?: { id: string | undefined; onCapture: (id: string) => string }
  } = $props()
  let observed = $state(false)
  let encounter = $state<(typeof monsters)[number]>()
  let hand = $state<ReturnType<typeof dealHands>>()
  let compared = $state(false)
  let creatures = $derived(
    site === '16'
      ? monsters.filter(({ id }) => id !== '598')
      : monsters.filter(({ id }) => site === '53' && id === '598'),
  )

  function approach(monster: (typeof monsters)[number]) {
    encounter = monster
    observed = false
    stage?.emit('encounter', monster.id)
  }

  function confront(response: string) {
    if (!encounter || (capture?.id === encounter.id && !observed)) return
    if (response !== encounter.response) {
      stage?.emit('use', encounter.id)
      report('La créature s’échappe. Observe son comportement avant de réessayer.')
      encounter = undefined
      return
    }
    report(captureCreature(encounter.id))
    encounter = undefined
  }

  function captureCreature(id: string) {
    const count = book.pending.length
    const result = reward(book, id, Date.now())
    const won = book.pending.length > count
    stage?.emit(won ? 'gain' : 'use', id)
    if (!observed || capture?.id !== id) return result
    const alreadyCaptured = [...owned(book), ...book.pending].some((card) => card.id === id)
    const lesson = won || alreadyCaptured ? capture.onCapture(id) : ''
    return lesson ? `${result} ${lesson}` : result
  }

  function compare() {
    if (!hand || compared) return
    compared = true
    report(resolvePoker(book, Date.now(), hand))
  }
</script>

{#if creatures.length}
  <details open={Boolean(capture)}>
    <summary>Créatures de la zone rocheuse</summary>
    {#if encounter}
      {#if capture?.id === encounter.id && !observed}
        <button onclick={() => (observed = true)}>Observer la créature avec le Gyô</button>
      {:else}
        <p>{encounter.clue}</p>
        {#each [encounter.response, ...encounter.alternatives].sort() as response (response)}
          <button onclick={() => confront(response)}>{response}</button>
        {/each}
      {/if}
    {:else}
      {#each creatures as monster (monster.id)}
        <button onclick={() => approach(monster)}>Approcher · {monster.name}</button>
      {/each}
    {/if}
  </details>
{:else if site === '57'}
  <details>
    <summary>Poker avec le roi du casino · carte 043</summary>
    <button
      onclick={() => {
        hand = dealHands()
        compared = false
      }}>Demander une donne</button
    >
    {#if hand}
      <p>Ta main · {hand[0].map(({ rank, suit }) => `${rank}${suit}`).join(' · ')}</p>
      {#if compared}
        <p>Main du roi · {hand[1].map(({ rank, suit }) => `${rank}${suit}`).join(' · ')}</p>
      {:else}
        <button onclick={compare}>Abattre les cartes</button>
      {/if}
    {/if}
  </details>
{:else if ['17', '19', '54', '65'].includes(site)}
  <button onclick={() => report(catchFish(book, Date.now(), site))}>Pêcher un poisson vivant</button
  >
{:else if site === '39' || site === '52'}
  {#if book.field.stock.gold || book.field.stock.silver || book.field.stock.pearl}
    <details>
      <summary>Vendre les ressources recueillies</summary>
      <button onclick={() => report(sellResource(book, 'gold'))}>500 g d’or</button>
      <button onclick={() => report(sellResource(book, 'silver'))}>1 kg d’argent</button>
      <button onclick={() => report(sellResource(book, 'pearl'))}>Une perle</button>
    </details>
  {/if}
{/if}
