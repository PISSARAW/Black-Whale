<script lang="ts">
  import type { Book } from '../book'
  import {
    buyRankB,
    buySupply,
    customerMinimum,
    purchaseCount,
    regularCards,
    regularPrice,
    supplies,
  } from './trade'

  let { book, site, report }: { book: Book; site: string; report: (message: string) => void } =
    $props()
  let selected = $state('')
  let purchases = $derived(purchaseCount(book, site))
</script>

<details>
  <summary>Boutique d’échange</summary>
  {#each supplies as { id, label, price } (id)}
    <button onclick={() => report(buySupply(book, site, id))}>{label} · {price} J</button>
  {/each}
  {#if purchases < customerMinimum}
    <p>{purchases}/{customerMinimum} achats dans ce comptoir.</p>
  {:else}
    <label>
      Cartes imposées de rang B
      <select bind:value={selected}>
        <option value="">Choisir une carte</option>
        {#each regularCards as { id, name } (id)}
          <option value={id}>{id} · {name}</option>
        {/each}
      </select>
    </label>
    <button
      disabled={!selected}
      onclick={() => report(buyRankB(book, site, { id: selected, now: Date.now() }))}
    >
      Acheter · {regularPrice.toLocaleString('fr-FR')} J
    </button>
  {/if}
</details>
