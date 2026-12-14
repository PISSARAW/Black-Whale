<script lang="ts">
  import type { Book } from './book'
  import { titleOf } from './catalogue'
  import {
    eligibleRewards,
    hasCleared,
    isRewardGalleryItem,
    openReward,
    toggleReward,
  } from './rewardCase'

  let { book, report }: { book: Book; report: (message: string) => void } = $props()
  let gallery = $derived([
    ...new Set(
      book.carry.filter(({ id, uses }) => uses && isRewardGalleryItem(id)).map(({ id }) => id),
    ),
  ])
</script>

{#if book.outside && book.carry.length}
  <section class="card-activity" aria-label="Coffret hors de l’île">
    <h3>Coffret des trois cartes</h3>
    <div class="reward-items">
      {#each book.carry as item (item.key)}
        <div class="reward-item">
          <p>
            {item.id} · {titleOf(item.id)}
            {#if !item.used && !item.uses}
              <button onclick={() => report(openReward(book, item.key))}>
                {item.id === '1039'
                  ? 'Lancer Accompagnement sur Nigg'
                  : item.original
                    ? 'Toucher avec le collier'
                    : 'Gain'}
              </button>
            {/if}
          </p>
          {#if item.uses && (isRewardGalleryItem(item.id) || item.id === '081')}
            {#await import('./RewardDisplay.svelte') then display}
              <display.default id={item.id} {gallery} />
            {/await}
          {/if}
        </div>
      {/each}
    </div>
  </section>
{:else if !book.outside}
  <h3>Coffret des trois cartes</h3>
  {#if hasCleared(book)}
    <p>Choisis trois cartes imposées. Elena validera le coffret au port.</p>
    <p>{book.exportKeys.length}/3 sélectionnées.</p>
    <div class="reward-picker">
      {#each eligibleRewards(book) as item (item.key)}
        <label
          ><input
            type="checkbox"
            checked={book.exportKeys.includes(item.key)}
            disabled={book.exportKeys.length >= 3 && !book.exportKeys.includes(item.key)}
            onchange={() => toggleReward(book, item.key)}
          />
          {item.id} · {titleOf(item.id)}</label
        >
      {/each}
    </div>
  {:else}
    <p>
      Le coffret s’ouvre quand les 100 cartes authentiques sont rangées dans leurs poches imposées.
    </p>
  {/if}
{/if}

<style>
  .reward-items {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.85rem;
  }
  .reward-item {
    min-width: 0;
  }
  .reward-picker {
    display: grid;
    max-height: 11rem;
    overflow: auto;
    gap: 0.3rem;
    padding: 0.3rem;
  }
</style>
