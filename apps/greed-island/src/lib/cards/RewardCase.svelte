<script lang="ts">
  import type { Book } from './book'
  import { titleOf } from './catalogue'
  import { eligibleRewards, openReward, toggleReward } from './rewardCase'

  let { book, report }: { book: Book; report: (message: string) => void } = $props()
</script>

{#if book.outside && book.carry.length}
  <section class="card-activity" aria-label="Coffret hors de l’île">
    <h3>Coffret des trois cartes</h3>
    {#each book.carry as item (item.key)}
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
      {#if item.uses && ['081', '084'].includes(item.id)}
        {#await import('./RewardDisplay.svelte') then display}<display.default
            id={item.id}
          />{/await}
      {/if}
    {/each}
  </section>
{:else if !book.outside}
  <h3>Coffret des trois cartes</h3>
  {#if book.flags.includes('souverain')}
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
    <p>Le coffret s’ouvre après la remise de la Bénédiction du souverain.</p>
  {/if}
{/if}

<style>
  .reward-picker {
    display: grid;
    max-height: 11rem;
    overflow: auto;
    gap: 0.3rem;
    padding: 0.3rem;
  }
</style>
